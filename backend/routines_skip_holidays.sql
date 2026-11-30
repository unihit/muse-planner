-- 반복 루틴 공휴일 제외(skip_holidays) 및 대한민국 공휴일 테이블(planner_holidays) 마이그레이션
-- 이미 적용된 backend/routines.sql 원본은 수정하지 않고 증분 마이그레이션으로 작성합니다.

-- 1. 대한민국 공휴일 테이블 (source of truth)
create table if not exists public.planner_holidays (
  date date primary key,
  name text not null,
  source text not null default 'app-calculator',
  created_at timestamptz not null default now()
);

alter table public.planner_holidays enable row level security;

revoke all on table public.planner_holidays from anon;
grant select, insert, update, delete on table public.planner_holidays to authenticated, service_role;

drop policy if exists "Authenticated users can manage planner_holidays" on public.planner_holidays;
create policy "Authenticated users can manage planner_holidays"
  on public.planner_holidays
  for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

-- 2. routine_templates.skip_holidays 컬럼 추가
alter table public.routine_templates
  add column if not exists skip_holidays boolean not null default false;

-- 3. apply_routines_for_date RPC 업데이트 (skip_holidays 지원)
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
    select id, title, type, start_time, duration_min, memo, skip_holidays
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

    -- 작업 1: 동일 (date, title, start_at) 기존 행이 있으면 새로 만들지 않고 template_id 연결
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

    -- 작업 2: 오늘 날짜이고 이미 지난 시작 시각이면 오늘 행은 생성하지 않음 (include_past=true 예외)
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
      date, start_at, end_at, title, type, done, done_at, source, memo, template_id
    )
    values (
      target_date, v_start_at, v_end_at, tpl.title, tpl.type, false, null, 'app', tpl.memo, tpl.id
    );

    inserted_count := inserted_count + 1;
  end loop;

  return inserted_count;
end;
$$;

revoke all on function public.apply_routines_for_date(date, boolean) from public, anon;
grant execute on function public.apply_routines_for_date(date, boolean) to authenticated, service_role;

-- 4. 2026~2028년 대한민국 공휴일 시드 (js/app.js getKoreanHolidaysForYear 계산 결과)
insert into public.planner_holidays (date, name, source) values
  ('2026-01-01'::date, '신정', 'app-calculator'),
  ('2026-02-16'::date, '설날 연휴', 'app-calculator'),
  ('2026-02-17'::date, '설날', 'app-calculator'),
  ('2026-02-18'::date, '설날 연휴', 'app-calculator'),
  ('2026-03-01'::date, '삼일절', 'app-calculator'),
  ('2026-03-02'::date, '대체공휴일', 'app-calculator'),
  ('2026-05-05'::date, '어린이날', 'app-calculator'),
  ('2026-05-24'::date, '부처님오신날', 'app-calculator'),
  ('2026-05-25'::date, '대체공휴일', 'app-calculator'),
  ('2026-06-06'::date, '현충일', 'app-calculator'),
  ('2026-08-15'::date, '광복절', 'app-calculator'),
  ('2026-08-17'::date, '대체공휴일', 'app-calculator'),
  ('2026-09-24'::date, '추석 연휴', 'app-calculator'),
  ('2026-09-25'::date, '추석', 'app-calculator'),
  ('2026-09-26'::date, '추석 연휴', 'app-calculator'),
  ('2026-10-03'::date, '개천절', 'app-calculator'),
  ('2026-10-05'::date, '대체공휴일', 'app-calculator'),
  ('2026-10-09'::date, '한글날', 'app-calculator'),
  ('2026-12-25'::date, '성탄절', 'app-calculator'),
  ('2027-01-01'::date, '신정', 'app-calculator'),
  ('2027-02-06'::date, '설날 연휴', 'app-calculator'),
  ('2027-02-07'::date, '설날', 'app-calculator'),
  ('2027-02-08'::date, '설날 연휴', 'app-calculator'),
  ('2027-02-09'::date, '대체공휴일', 'app-calculator'),
  ('2027-03-01'::date, '삼일절', 'app-calculator'),
  ('2027-05-05'::date, '어린이날', 'app-calculator'),
  ('2027-05-13'::date, '부처님오신날', 'app-calculator'),
  ('2027-06-06'::date, '현충일', 'app-calculator'),
  ('2027-08-15'::date, '광복절', 'app-calculator'),
  ('2027-08-16'::date, '대체공휴일', 'app-calculator'),
  ('2027-09-14'::date, '추석 연휴', 'app-calculator'),
  ('2027-09-15'::date, '추석', 'app-calculator'),
  ('2027-09-16'::date, '추석 연휴', 'app-calculator'),
  ('2027-10-03'::date, '개천절', 'app-calculator'),
  ('2027-10-04'::date, '대체공휴일', 'app-calculator'),
  ('2027-10-09'::date, '한글날', 'app-calculator'),
  ('2027-10-11'::date, '대체공휴일', 'app-calculator'),
  ('2027-12-25'::date, '성탄절', 'app-calculator'),
  ('2027-12-27'::date, '대체공휴일', 'app-calculator'),
  ('2028-01-01'::date, '신정', 'app-calculator'),
  ('2028-01-25'::date, '설날 연휴', 'app-calculator'),
  ('2028-01-26'::date, '설날', 'app-calculator'),
  ('2028-01-27'::date, '설날 연휴', 'app-calculator'),
  ('2028-03-01'::date, '삼일절', 'app-calculator'),
  ('2028-05-02'::date, '부처님오신날', 'app-calculator'),
  ('2028-05-05'::date, '어린이날', 'app-calculator'),
  ('2028-06-06'::date, '현충일', 'app-calculator'),
  ('2028-08-15'::date, '광복절', 'app-calculator'),
  ('2028-10-02'::date, '추석 연휴', 'app-calculator'),
  ('2028-10-03'::date, '개천절 · 추석', 'app-calculator'),
  ('2028-10-04'::date, '추석 연휴', 'app-calculator'),
  ('2028-10-09'::date, '한글날', 'app-calculator'),
  ('2028-12-25'::date, '성탄절', 'app-calculator')
on conflict (date) do nothing;

-- 5. 기존 업무 관련 루틴 템플릿 백필 (일회성 정리 전에 먼저 실행)
update public.routine_templates
set skip_holidays = true
where id in (
  '5eb03199-fbd6-4121-a891-11e7ef1108c1', -- 출근준비
  'bbb9ee01-55ca-4fd6-83cd-2d496640c3b0', -- 업무(오전)
  '2e4c0f08-af14-4cd2-8689-6948b467da9c'  -- 업무(오후)
);

-- 6. 배포 시 일회성 정리: 오늘(KST) 이후 공휴일에 이미 생성된 skip_holidays=true 루틴 일정 및 적용 기록 삭제
delete from public.schedules s
using public.routine_templates rt, public.planner_holidays ph
where s.template_id = rt.id
  and s.date = ph.date
  and s.date >= (now() at time zone 'Asia/Seoul')::date
  and rt.skip_holidays = true;

delete from public.routine_applications ra
using public.routine_templates rt, public.planner_holidays ph
where ra.template_id = rt.id
  and ra.date = ph.date
  and ra.date >= (now() at time zone 'Asia/Seoul')::date
  and rt.skip_holidays = true;

notify pgrst, 'reload schema';
