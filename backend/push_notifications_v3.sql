-- Muse Elastic Planner: 버그 수정 및 성능 최적화 (v1.7.2)
-- 순수 증분(additive) · 멱등(idempotent) 마이그레이션입니다.

-- 1. apply_routines_for_date() 수정:
--    - include_past = false 일 때 과거 날짜(target_date < today KST) 소급 생성 방지
--    - routine_applications INSERT ON CONFLICT DO NOTHING 이후 IF NOT FOUND 체크로 TOCTOU 중복 생성 방지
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

  v_today_kst := (now() at time zone 'Asia/Seoul')::date;
  if not coalesce(include_past, false) and target_date < v_today_kst then
    return 0;
  end if;

  target_dow := extract(dow from target_date)::smallint;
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

    if not found then
      continue;
    end if;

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

-- 2. planner_has_pending_push_work() 최적화:
--    저녁 미완료 리마인더 분기에서 실제 미완료 일정이 존재할 때만 Edge Function 호출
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
            and exists (
              select 1
              from public.schedules s
              where s.date = kst.today_kst
                and s.type <> 'reminder'
                and s.done = false
                and coalesce(s.memo, '') !~ '^\[건너뜀\](?: [^\r\n]*)?(?:\r?\n|$)'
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

-- 3. 조회 및 ON DELETE CASCADE 성능 인덱스 추가
create index if not exists planner_push_logs_schedule_id_idx
  on public.planner_push_logs (schedule_id);

create index if not exists planner_push_pomodoro_pending_idx
  on public.planner_push_pomodoro (ends_at)
  where sent_at is null;

notify pgrst, 'reload schema';
