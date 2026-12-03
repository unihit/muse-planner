-- Muse Planner: schedules.important 컬럼 추가 (중요 일정 강조)
-- 기존 DB에 증분 적용 가능하며 여러 번 실행해도 안전합니다.

alter table public.schedules
  add column if not exists important boolean not null default false;

create index if not exists idx_schedules_date_important
  on public.schedules (date)
  where important = true;

notify pgrst, 'reload schema';
