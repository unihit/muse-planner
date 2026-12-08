-- Muse Elastic Planner: Web Push 2단계 (개별 일정/루틴 알림, 데일리 브리핑, 뽀모도로 백그라운드 푸시)
-- 순수 증분(additive) · 멱등(idempotent) 마이그레이션입니다.

-- 1. 일정(schedules) 및 반복 루틴(routine_templates)별 개별 알림 시점
-- NULL = 전역 푸시 규칙 따름, '{}' = 이 항목만 알림 끄기, '{0,30,60}' = 지정 분 전 알림
alter table public.schedules
  add column if not exists notify_offsets smallint[] null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'schedules_notify_offsets_check'
  ) then
    alter table public.schedules
      add constraint schedules_notify_offsets_check check (
        notify_offsets is null or notify_offsets <@ array[0, 5, 10, 15, 30, 60]::smallint[]
      );
  end if;
end $$;

alter table public.routine_templates
  add column if not exists notify_offsets smallint[] null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'routine_templates_notify_offsets_check'
  ) then
    alter table public.routine_templates
      add constraint routine_templates_notify_offsets_check check (
        notify_offsets is null or notify_offsets <@ array[0, 5, 10, 15, 30, 60]::smallint[]
      );
  end if;
end $$;

-- 반복 루틴 실체화 RPC가 routine_templates.notify_offsets 를 schedules 에 승계하도록 갱신
create or replace function public.apply_routines_for_date(
  target_date date,
  include_past boolean default false
)
returns integer
language plpgsql
security invoker
as $$
declare
  target_dow smallint;
  v_today_kst date;
  v_is_holiday boolean := false;
  inserted_count integer := 0;
  tpl record;
  v_start_at timestamptz;
  v_end_at timestamptz;
  v_existing_id uuid;
  v_existing_tpl_id uuid;
begin
  if auth.uid() is null
     and current_user <> 'service_role'
     and coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'Authentication required';
  end if;

  target_dow := extract(dow from target_date)::smallint;
  v_today_kst := (now() at time zone 'Asia/Seoul')::date;
  v_is_holiday := exists (
    select 1
    from public.planner_holidays ph
    where ph.date = target_date
  );

  for tpl in
    select id, title, type, start_time, duration_min, memo, skip_holidays, notify_offsets
    from public.routine_templates
    where enabled = true
      and target_dow = any(weekdays)
    order by start_time asc nulls last, created_at asc
  loop
    if coalesce(tpl.skip_holidays, false) and v_is_holiday then
      continue;
    end if;

    if tpl.start_time is not null then
      v_start_at := ((target_date::text || ' ' || tpl.start_time || ':00+09:00'))::timestamptz;
      if tpl.duration_min > 0 then
        v_end_at := v_start_at + make_interval(mins => tpl.duration_min);
      else
        v_end_at := null;
      end if;
    else
      v_start_at := null;
      v_end_at := null;
    end if;

    v_existing_id := null;
    v_existing_tpl_id := null;
    select s.id, s.template_id
      into v_existing_id, v_existing_tpl_id
    from public.schedules s
    where s.date = target_date
      and btrim(s.title) = btrim(tpl.title)
      and (
        (s.start_at is null and v_start_at is null)
        or s.start_at = v_start_at
      )
    order by
      (s.template_id = tpl.id) desc,
      (s.template_id is not null) desc,
      s.created_at asc
    limit 1;

    if v_existing_id is not null then
      if v_existing_tpl_id is null then
        update public.schedules
        set template_id = tpl.id
        where id = v_existing_id;
        inserted_count := inserted_count + 1;
      end if;

      insert into public.routine_applications (date, template_id)
      values (target_date, tpl.id)
      on conflict (date, template_id) do nothing;

      continue;
    end if;

    if exists (
      select 1
      from public.routine_applications ra
      where ra.date = target_date
        and ra.template_id = tpl.id
    ) then
      continue;
    end if;

    if not coalesce(include_past, false)
       and target_date = v_today_kst
       and v_start_at is not null
       and v_start_at < now() then
      continue;
    end if;

    insert into public.routine_applications (date, template_id)
    values (target_date, tpl.id)
    on conflict (date, template_id) do nothing;

    insert into public.schedules (
      date, start_at, end_at, title, type, done, done_at, source, memo, template_id, notify_offsets
    )
    values (
      target_date, v_start_at, v_end_at, tpl.title, tpl.type, false, null, 'app', tpl.memo, tpl.id, tpl.notify_offsets
    );

    inserted_count := inserted_count + 1;
  end loop;

  return inserted_count;
end;
$$;

revoke all on function public.apply_routines_for_date(date, boolean) from public, anon;
grant execute on function public.apply_routines_for_date(date, boolean) to authenticated, service_role;

-- 2. 계정 푸시 규칙 확장 (아침 브리핑 · 저녁 미완료 리마인더 · 뽀모도로 푸시)
alter table public.planner_push_settings
  add column if not exists morning_briefing_enabled boolean not null default false,
  add column if not exists morning_briefing_time text not null default '08:30',
  add column if not exists morning_briefing_skip_offdays boolean not null default false,
  add column if not exists evening_summary_enabled boolean not null default false,
  add column if not exists evening_summary_time text not null default '21:00',
  add column if not exists pomodoro_push_enabled boolean not null default true;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'planner_push_settings_morning_time_check'
  ) then
    alter table public.planner_push_settings
      add constraint planner_push_settings_morning_time_check check (
        morning_briefing_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
      );
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'planner_push_settings_evening_time_check'
  ) then
    alter table public.planner_push_settings
      add constraint planner_push_settings_evening_time_check check (
        evening_summary_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
      );
  end if;
end $$;

-- 3. 데일리 브리핑/요약 중복 발송 방지 이력
create table if not exists public.planner_push_digest_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  digest_type text not null,
  sent_at timestamptz not null default now(),
  delivered_count integer not null default 0,
  failed_count integer not null default 0,
  constraint planner_push_digest_logs_type_check check (digest_type in ('morning', 'evening')),
  constraint planner_push_digest_logs_unique unique (user_id, date, digest_type)
);

create index if not exists planner_push_digest_logs_sent_at_idx
  on public.planner_push_digest_logs (sent_at desc);

alter table public.planner_push_digest_logs enable row level security;

revoke all on table public.planner_push_digest_logs from anon;
grant select on table public.planner_push_digest_logs to authenticated;
grant all on table public.planner_push_digest_logs to service_role;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'planner_push_digest_logs'
      and policyname = 'Users view own planner_push_digest_logs'
  ) then
    create policy "Users view own planner_push_digest_logs"
      on public.planner_push_digest_logs
      for select
      to authenticated
      using (user_id = auth.uid());
  end if;
end $$;

-- 4. 뽀모도로 백그라운드 종료 푸시 예약 테이블
create table if not exists public.planner_push_pomodoro (
  user_id uuid primary key references auth.users(id) on delete cascade,
  mode text not null default 'focus',
  duration_min integer not null default 25,
  target_schedule_id text null,
  target_title text null,
  ends_at timestamptz not null,
  sent_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint planner_push_pomodoro_mode_check check (mode in ('focus', 'break')),
  constraint planner_push_pomodoro_duration_check check (duration_min >= 1 and duration_min <= 180)
);

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'planner_push_pomodoro_touch_updated_at'
  ) then
    create trigger planner_push_pomodoro_touch_updated_at
      before update on public.planner_push_pomodoro
      for each row execute function public.touch_updated_at();
  end if;
end $$;

alter table public.planner_push_pomodoro enable row level security;

revoke all on table public.planner_push_pomodoro from anon;
grant select, insert, update, delete on table public.planner_push_pomodoro to authenticated, service_role;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'planner_push_pomodoro'
      and policyname = 'Users manage own planner_push_pomodoro'
  ) then
    create policy "Users manage own planner_push_pomodoro"
      on public.planner_push_pomodoro
      for all
      to authenticated
      using (user_id = auth.uid())
      with check (user_id = auth.uid());
  end if;
end $$;

-- 5. 빠른 사전 검사 함수 업데이트 (개별 일정 알림 + 아침/저녁 브리핑 + 뽀모도로 포함)
create or replace function public.planner_has_pending_push_work()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  with kst as (
    select
      ((now() at time zone 'Asia/Seoul')::date - 1) as yesterday_kst,
      (now() at time zone 'Asia/Seoul')::date as today_kst,
      ((now() at time zone 'Asia/Seoul')::date + 1) as tomorrow_kst,
      to_char(now() at time zone 'Asia/Seoul', 'HH24:MI') as now_hhmm,
      extract(dow from (now() at time zone 'Asia/Seoul')::date)::smallint as today_dow,
      exists (
        select 1
        from public.planner_holidays ph
        where ph.date = (now() at time zone 'Asia/Seoul')::date
      ) as is_today_holiday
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
      coalesce(ps.quiet_bypass_important, true) as quiet_bypass_important,
      coalesce(ps.morning_briefing_enabled, false) as morning_briefing_enabled,
      coalesce(ps.morning_briefing_time, '08:30') as morning_briefing_time,
      coalesce(ps.morning_briefing_skip_offdays, false) as morning_briefing_skip_offdays,
      coalesce(ps.evening_summary_enabled, false) as evening_summary_enabled,
      coalesce(ps.evening_summary_time, '21:00') as evening_summary_time,
      coalesce(ps.pomodoro_push_enabled, true) as pomodoro_push_enabled
    from public.planner_push_subscriptions sub
    left join public.planner_push_settings ps on ps.user_id = sub.user_id
    where sub.enabled = true
  )
  select
    -- (a) 일정/할 일/알림 시작 푸시
    exists (
      select 1
      from active_users u
      cross join kst
      join public.schedules s
        on s.date in (kst.yesterday_kst, kst.today_kst, kst.tomorrow_kst)
      cross join lateral unnest(
        coalesce(
          s.notify_offsets,
          case
            when s.type = 'reminder' then u.reminder_offsets_min
            else u.offsets_min
          end
        )
      ) as o(offset_min)
      where u.enabled = true
        and s.start_at is not null
        and s.done = false
        and coalesce(s.memo, '') !~ '^\[건너뜀\](?: [^\r\n]*)?(?:\r?\n|$)'
        and (
          s.notify_offsets is not null
          or u.target_scope = 'all'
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
    )
    or
    -- (b) 아침 브리핑 & 저녁 미완료 리마인더
    exists (
      select 1
      from active_users u
      cross join kst
      where u.enabled = true
        and (
          (
            u.morning_briefing_enabled = true
            and (
              not u.morning_briefing_skip_offdays
              or (kst.today_dow not in (0, 6) and not kst.is_today_holiday)
            )
            and (now() - ((kst.today_kst::text || ' ' || u.morning_briefing_time || ':00+09:00')::timestamptz))
              between interval '0 seconds' and interval '5 minutes'
            and not exists (
              select 1
              from public.planner_push_digest_logs dl
              where dl.user_id = u.user_id
                and dl.date = kst.today_kst
                and dl.digest_type = 'morning'
            )
          )
          or (
            u.evening_summary_enabled = true
            and (now() - ((kst.today_kst::text || ' ' || u.evening_summary_time || ':00+09:00')::timestamptz))
              between interval '0 seconds' and interval '5 minutes'
            and not exists (
              select 1
              from public.planner_push_digest_logs dl
              where dl.user_id = u.user_id
                and dl.date = kst.today_kst
                and dl.digest_type = 'evening'
            )
          )
        )
    )
    or
    -- (c) 뽀모도로 타이머 종료 푸시
    exists (
      select 1
      from active_users u
      join public.planner_push_pomodoro p on p.user_id = u.user_id
      where u.enabled = true
        and u.pomodoro_push_enabled = true
        and p.sent_at is null
        and now() >= p.ends_at
        and now() <= p.ends_at + interval '5 minutes'
    );
$$;

revoke all on function public.planner_has_pending_push_work() from public, anon, authenticated;
grant execute on function public.planner_has_pending_push_work() to service_role;

notify pgrst, 'reload schema';
