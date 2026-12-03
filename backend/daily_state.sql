-- 일간 위젯 상태(planner_daily_state) 테이블 마이그레이션
-- 오늘의 핵심 Top 3(MIT), 데일리 미니 습관 횟수, 뽀모도로 누적, 퀵 스크래치패드 메모를
-- Muse Edge Function(planner-api) 및 웹/모바일 플래너 간에 실시간 동기화합니다.

create table if not exists public.planner_daily_state (
  date date primary key,
  mit jsonb not null default '[]'::jsonb,
  habit_counts jsonb not null default '{}'::jsonb,
  pomodoro jsonb not null default '{}'::jsonb,
  memo text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint planner_daily_state_mit_array_check check (jsonb_typeof(mit) = 'array'),
  constraint planner_daily_state_habit_counts_object_check check (jsonb_typeof(habit_counts) = 'object'),
  constraint planner_daily_state_pomodoro_object_check check (jsonb_typeof(pomodoro) = 'object')
);

drop trigger if exists planner_daily_state_touch_updated_at on public.planner_daily_state;
create trigger planner_daily_state_touch_updated_at
  before update on public.planner_daily_state
  for each row execute function public.touch_updated_at();

alter table public.planner_daily_state enable row level security;

revoke all on table public.planner_daily_state from anon;
grant select, insert, update, delete on table public.planner_daily_state to authenticated, service_role;

drop policy if exists "Authenticated users can manage planner_daily_state" on public.planner_daily_state;
create policy "Authenticated users can manage planner_daily_state"
  on public.planner_daily_state
  for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

do $$
begin
  alter publication supabase_realtime add table public.planner_daily_state;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;

notify pgrst, 'reload schema';
