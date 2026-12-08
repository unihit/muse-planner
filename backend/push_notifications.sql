-- Muse Elastic Planner: Web Push 백그라운드 알림 스키마 및 자동 발송(pg_cron) 마이그레이션
-- 기존 테이블을 변경하지 않는 순수 추가(additive) · 멱등(idempotent) 마이그레이션입니다.

create extension if not exists pgcrypto;
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- 1. 기기별 Web Push 구독 정보
create table if not exists public.planner_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  device_label text not null default '웹 브라우저',
  user_agent text null,
  enabled boolean not null default true,
  last_success_at timestamptz null,
  last_error text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint planner_push_subscriptions_endpoint_https_check check (endpoint ~ '^https://'),
  constraint planner_push_subscriptions_p256dh_len_check check (length(btrim(p256dh)) >= 20),
  constraint planner_push_subscriptions_auth_len_check check (length(btrim(auth)) >= 10),
  constraint planner_push_subscriptions_label_not_empty_check check (btrim(device_label) <> '')
);

create index if not exists planner_push_subscriptions_user_enabled_idx
  on public.planner_push_subscriptions (user_id, enabled)
  where enabled = true;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'planner_push_subscriptions_touch_updated_at'
  ) then
    create trigger planner_push_subscriptions_touch_updated_at
      before update on public.planner_push_subscriptions
      for each row execute function public.touch_updated_at();
  end if;
end $$;

alter table public.planner_push_subscriptions enable row level security;

revoke all on table public.planner_push_subscriptions from anon;
grant select, insert, update, delete on table public.planner_push_subscriptions to authenticated, service_role;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'planner_push_subscriptions'
      and policyname = 'Users manage own planner_push_subscriptions'
  ) then
    create policy "Users manage own planner_push_subscriptions"
      on public.planner_push_subscriptions
      for all
      to authenticated
      using (user_id = auth.uid())
      with check (user_id = auth.uid());
  end if;
end $$;

-- 2. 계정 단위 푸시 알림 규칙
create table if not exists public.planner_push_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default true,
  target_scope text not null default 'all',
  offsets_min smallint[] not null default '{0,10}',
  reminder_offsets_min smallint[] not null default '{0}',
  quiet_enabled boolean not null default false,
  quiet_start text not null default '23:00',
  quiet_end text not null default '07:00',
  quiet_bypass_important boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint planner_push_settings_scope_check check (
    target_scope in ('reminder_only', 'important_and_reminder', 'all')
  ),
  constraint planner_push_settings_offsets_check check (
    offsets_min <@ array[0, 5, 10, 15, 30, 60]::smallint[]
  ),
  constraint planner_push_settings_rem_offsets_check check (
    reminder_offsets_min <@ array[0, 5, 10, 15, 30, 60]::smallint[]
  ),
  constraint planner_push_settings_quiet_start_check check (
    quiet_start ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
  ),
  constraint planner_push_settings_quiet_end_check check (
    quiet_end ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
  )
);

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'planner_push_settings_touch_updated_at'
  ) then
    create trigger planner_push_settings_touch_updated_at
      before update on public.planner_push_settings
      for each row execute function public.touch_updated_at();
  end if;
end $$;

alter table public.planner_push_settings enable row level security;

revoke all on table public.planner_push_settings from anon;
grant select, insert, update, delete on table public.planner_push_settings to authenticated, service_role;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'planner_push_settings'
      and policyname = 'Users manage own planner_push_settings'
  ) then
    create policy "Users manage own planner_push_settings"
      on public.planner_push_settings
      for all
      to authenticated
      using (user_id = auth.uid())
      with check (user_id = auth.uid());
  end if;
end $$;

-- 3. 푸시 발송 중복 방지 이력 (일정 시작 시각 수정 시에는 새 start_at으로 재발송 허용)
create table if not exists public.planner_push_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  schedule_id uuid not null references public.schedules(id) on delete cascade,
  scheduled_start_at timestamptz not null,
  offset_min smallint not null,
  sent_at timestamptz not null default now(),
  delivered_count integer not null default 0,
  failed_count integer not null default 0,
  constraint planner_push_logs_unique unique (user_id, schedule_id, scheduled_start_at, offset_min)
);

create index if not exists planner_push_logs_sent_at_idx
  on public.planner_push_logs (sent_at desc);

alter table public.planner_push_logs enable row level security;

revoke all on table public.planner_push_logs from anon;
grant select on table public.planner_push_logs to authenticated;
grant all on table public.planner_push_logs to service_role;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'planner_push_logs'
      and policyname = 'Users view own planner_push_logs'
  ) then
    create policy "Users view own planner_push_logs"
      on public.planner_push_logs
      for select
      to authenticated
      using (user_id = auth.uid());
  end if;
end $$;

-- 4. 발송 대기 중인 푸시가 있을 때만 Edge Function을 호출하기 위한 빠른 사전 검사
create or replace function public.planner_has_pending_push_work()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  with kst as (
    select
      (now() at time zone 'Asia/Seoul')::date as today_kst,
      ((now() at time zone 'Asia/Seoul')::date + 1) as tomorrow_kst,
      to_char(now() at time zone 'Asia/Seoul', 'HH24:MI') as now_hhmm
  ),
  active_users as (
    select distinct
      sub.user_id,
      coalesce(ps.enabled, true) as enabled,
      coalesce(ps.target_scope, 'all') as target_scope,
      coalesce(ps.offsets_min, array[0, 10]::smallint[]) as offsets_min,
      coalesce(ps.reminder_offsets_min, array[0]::smallint[]) as reminder_offsets_min,
      coalesce(ps.quiet_enabled, false) as quiet_enabled,
      coalesce(ps.quiet_start, '23:00') as quiet_start,
      coalesce(ps.quiet_end, '07:00') as quiet_end,
      coalesce(ps.quiet_bypass_important, true) as quiet_bypass_important
    from public.planner_push_subscriptions sub
    left join public.planner_push_settings ps on ps.user_id = sub.user_id
    where sub.enabled = true
  )
  select exists (
    select 1
    from active_users u
    cross join kst
    join public.schedules s
      on s.date in (kst.today_kst, kst.tomorrow_kst)
    cross join lateral unnest(
      case
        when s.type = 'reminder' then u.reminder_offsets_min
        else u.offsets_min
      end
    ) as o(offset_min)
    where u.enabled = true
      and s.start_at is not null
      and s.done = false
      and coalesce(s.memo, '') !~ '^\[건너뜀\](?: [^\r\n]*)?(?:\r?\n|$)'
      and (
        u.target_scope = 'all'
        or (u.target_scope = 'reminder_only' and s.type = 'reminder')
        or (
          u.target_scope = 'important_and_reminder'
          and (s.type = 'reminder' or coalesce(s.important, false) = true)
        )
      )
      and (
        not u.quiet_enabled
        or not (
          (u.quiet_start < u.quiet_end and kst.now_hhmm >= u.quiet_start and kst.now_hhmm < u.quiet_end)
          or (u.quiet_start > u.quiet_end and (kst.now_hhmm >= u.quiet_start or kst.now_hhmm < u.quiet_end))
        )
        or (u.quiet_bypass_important and (coalesce(s.important, false) = true or s.type = 'reminder'))
      )
      and (now() - (s.start_at - make_interval(mins => o.offset_min)))
        between interval '-30 seconds' and interval '2 minutes'
      and not exists (
        select 1
        from public.planner_push_logs l
        where l.user_id = u.user_id
          and l.schedule_id = s.id
          and l.scheduled_start_at = s.start_at
          and l.offset_min = o.offset_min
      )
  );
$$;

revoke all on function public.planner_has_pending_push_work() from public, anon, authenticated;
grant execute on function public.planner_has_pending_push_work() to service_role;

-- 5. pg_cron -> push-dispatcher 호출 트리거 함수 (대상이 있을 때만 HTTP POST)
create or replace function public.planner_trigger_push_dispatch()
returns void
language plpgsql
security definer
set search_path = public, extensions, vault
as $$
declare
  v_url text;
  v_secret text;
begin
  if not public.planner_has_pending_push_work() then
    return;
  end if;

  select decrypted_secret into v_url
  from vault.decrypted_secrets
  where name = 'planner_supabase_url'
  limit 1;

  select decrypted_secret into v_secret
  from vault.decrypted_secrets
  where name = 'planner_push_cron_secret'
  limit 1;

  if coalesce(v_url, '') = '' or coalesce(v_secret, '') = '' then
    return;
  end if;

  perform net.http_post(
    url := rtrim(v_url, '/') || '/functions/v1/push-dispatcher',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || v_secret
    ),
    body := '{"action":"dispatch"}'::jsonb,
    timeout_milliseconds := 10000
  );
end;
$$;

revoke all on function public.planner_trigger_push_dispatch() from public, anon, authenticated;
grant execute on function public.planner_trigger_push_dispatch() to service_role;

-- 6. 매일 00:05 KST 반복 루틴 자동 실체화 트리거 (앱을 열지 않은 아침에도 루틴 푸시 발송)
create or replace function public.planner_trigger_daily_routines()
returns void
language plpgsql
security definer
set search_path = public, extensions, vault
as $$
declare
  v_url text;
  v_secret text;
begin
  select decrypted_secret into v_url
  from vault.decrypted_secrets
  where name = 'planner_supabase_url'
  limit 1;

  select decrypted_secret into v_secret
  from vault.decrypted_secrets
  where name = 'planner_push_cron_secret'
  limit 1;

  if coalesce(v_url, '') = '' or coalesce(v_secret, '') = '' then
    return;
  end if;

  perform net.http_post(
    url := rtrim(v_url, '/') || '/functions/v1/push-dispatcher',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || v_secret
    ),
    body := '{"action":"apply-routines"}'::jsonb,
    timeout_milliseconds := 10000
  );
end;
$$;

revoke all on function public.planner_trigger_daily_routines() from public, anon, authenticated;
grant execute on function public.planner_trigger_daily_routines() to service_role;

-- 7. pg_cron 스케줄 등록 (매 1분 푸시 확인 + 매일 00:05 KST = 15:05 UTC 루틴 실체화)
select cron.schedule(
  'planner-push-dispatch',
  '* * * * *',
  'select public.planner_trigger_push_dispatch();'
);

select cron.schedule(
  'planner-apply-daily-routines',
  '5 15 * * *',
  'select public.planner_trigger_daily_routines();'
);

notify pgrst, 'reload schema';
