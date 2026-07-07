-- ============================================================
-- TeachEasy MVP — Supabase schema
-- Run this in: Supabase Dashboard → SQL Editor → New query
-- ============================================================

-- 1. Teacher profile (one row)
create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  full_name text,
  mobile text,
  school text,
  created_at timestamptz default now()
);

-- 2. Classrooms — source of truth, shared by Homework / Lesson Plan / Time Table
create table if not exists public.classrooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grade_label text,
  room text,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- 3. Students — linked to a classroom
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid references public.classrooms(id) on delete cascade,
  name text not null,
  roll_no text,
  contact text,
  remarks text default '',
  fees_status text default 'Pending' check (fees_status in ('Pending','Submitted','Late')),
  created_at timestamptz default now()
);

-- 4. Homework — per student per date
create table if not exists public.homework (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete cascade,
  classroom_id uuid references public.classrooms(id) on delete cascade,
  homework_status text default 'Pending' check (homework_status in ('Pending','Submitted','Late')),
  remarks text default '',
  date date default current_date,
  created_at timestamptz default now(),
  unique (student_id, date)
);

-- 5. Lesson plans — per classroom, date-stamped
create table if not exists public.lesson_plans (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid references public.classrooms(id) on delete cascade,
  title text,
  content text,
  created_at timestamptz default now()
);

-- 6. Notes — global, date-stamped
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  title text,
  content text,
  created_at timestamptz default now()
);

-- 7. Time table — Subjects (rows) × Periods (cols), persists until changed
create table if not exists public.timetable_entries (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  period int not null,
  weekday text not null check (weekday in ('Mon','Tue','Wed','Thu','Fri','Sat','Sun')),
  label text,
  color text default 'empty' check (color in ('mint','teal','empty')),
  created_at timestamptz default now(),
  unique (subject, period, weekday)
);

-- ============================================================
-- Row Level Security — MVP single-teacher, allow anon full access
-- ============================================================
alter table public.profile enable row level security;
alter table public.classrooms enable row level security;
alter table public.students enable row level security;
alter table public.homework enable row level security;
alter table public.lesson_plans enable row level security;
alter table public.notes enable row level security;
alter table public.timetable_entries enable row level security;

drop policy if exists "anon_all_profile" on public.profile;
create policy "anon_all_profile" on public.profile for all to anon using (true) with check (true);

drop policy if exists "anon_all_classrooms" on public.classrooms;
create policy "anon_all_classrooms" on public.classrooms for all to anon using (true) with check (true);

drop policy if exists "anon_all_students" on public.students;
create policy "anon_all_students" on public.students for all to anon using (true) with check (true);

drop policy if exists "anon_all_homework" on public.homework;
create policy "anon_all_homework" on public.homework for all to anon using (true) with check (true);

drop policy if exists "anon_all_lesson_plans" on public.lesson_plans;
create policy "anon_all_lesson_plans" on public.lesson_plans for all to anon using (true) with check (true);

drop policy if exists "anon_all_notes" on public.notes;
create policy "anon_all_notes" on public.notes for all to anon using (true) with check (true);

drop policy if exists "anon_all_timetable" on public.timetable_entries;
create policy "anon_all_timetable" on public.timetable_entries for all to anon using (true) with check (true);
