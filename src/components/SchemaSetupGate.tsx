"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function SchemaSetupGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<"checking" | "ok" | "missing">("checking");

  useEffect(() => {
    async function check() {
      try {
        // Use a plain GET (with maybeSingle) so we can detect "table missing" reliably.
        // .select('id').limit(1) returns an empty array if the table exists but has no rows,
        // and returns an error (PGRST205) if the table itself doesn't exist.
        const { data, error } = await supabase
          .from("classrooms")
          .select("id")
          .limit(1);
        if (error) {
          setStatus("missing");
          return;
        }
        // data may be null or [] — both are fine
        void data;
        setStatus("ok");
      } catch {
        setStatus("missing");
      }
    }
    check();
  }, []);

  if (status === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-tertiary-bg)]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-[family-name:var(--font-work-sans)] text-[14px] text-[var(--color-on-surface-variant)]">
            Connecting to Supabase...
          </p>
        </div>
      </div>
    );
  }

  if (status === "missing") {
    return <SetupScreen />;
  }

  return <>{children}</>;
}

const SQL_SCHEMA = `-- TeachEasy MVP — Supabase schema
-- Run this in: Supabase Dashboard → SQL Editor → New query → Paste → Run

-- 1. Teacher profile
create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  full_name text,
  mobile text,
  school text,
  created_at timestamptz default now()
);

-- 2. Classrooms — source of truth shared by Homework / Lesson Plan / Time Table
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

-- 5. Lesson plans
create table if not exists public.lesson_plans (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid references public.classrooms(id) on delete cascade,
  title text,
  content text,
  created_at timestamptz default now()
);

-- 6. Notes
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  title text,
  content text,
  created_at timestamptz default now()
);

-- 7. Time table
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

-- Row Level Security — MVP single-teacher, allow anon
alter table public.profile enable row level security;
alter table public.classrooms enable row level security;
alter table public.students enable row level security;
alter table public.homework enable row level security;
alter table public.lesson_plans enable row level security;
alter table public.notes enable row level security;
alter table public.timetable_entries enable row level security;

create policy "anon_all_profile" on public.profile for all to anon using (true) with check (true);
create policy "anon_all_classrooms" on public.classrooms for all to anon using (true) with check (true);
create policy "anon_all_students" on public.students for all to anon using (true) with check (true);
create policy "anon_all_homework" on public.homework for all to anon using (true) with check (true);
create policy "anon_all_lesson_plans" on public.lesson_plans for all to anon using (true) with check (true);
create policy "anon_all_notes" on public.notes for all to anon using (true) with check (true);
create policy "anon_all_timetable" on public.timetable_entries for all to anon using (true) with check (true);`;

function SetupScreen() {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function refresh() {
    window.location.reload();
  }

  return (
    <div className="min-h-screen bg-[var(--color-tertiary-bg)] flex items-center justify-center p-5">
      <div className="bg-[var(--color-surface-container-lowest)] max-w-2xl w-full rounded-2xl shadow-xl p-6 md:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-[var(--color-secondary-container)] rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-[var(--color-primary)]">database</span>
          </div>
          <div>
            <h1 className="font-[family-name:var(--font-manrope)] text-[22px] leading-7 font-bold text-[var(--color-primary)]">
              One-time database setup
            </h1>
            <p className="font-[family-name:var(--font-work-sans)] text-[14px] leading-5 text-[var(--color-on-surface-variant)]">
              Your Supabase project needs its tables created.
            </p>
          </div>
        </div>

        <ol className="space-y-3 mb-6 font-[family-name:var(--font-work-sans)] text-[14px] leading-5 text-[var(--color-on-surface)]">
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--color-primary)] text-[var(--color-on-primary)] text-[12px] font-bold flex items-center justify-center">1</span>
            <span>
              Open your Supabase dashboard:{" "}
              <a
                href="https://supabase.com/dashboard/project/xqmiiecocpepxixocbej/sql/new"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--color-primary)] underline decoration-2 underline-offset-2 font-semibold"
              >
                Open SQL Editor →
              </a>
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--color-primary)] text-[var(--color-on-primary)] text-[12px] font-bold flex items-center justify-center">2</span>
            <span>Copy the SQL below and paste it into the editor.</span>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--color-primary)] text-[var(--color-on-primary)] text-[12px] font-bold flex items-center justify-center">3</span>
            <span>Click <strong>Run</strong>. Wait for "Success".</span>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--color-primary)] text-[var(--color-on-primary)] text-[12px] font-bold flex items-center justify-center">4</span>
            <span>Come back here and click <strong>I've run the SQL — reload</strong>.</span>
          </li>
        </ol>

        <div className="relative">
          <pre className="bg-[var(--color-on-surface)] text-[var(--color-inverse-on-surface)] p-4 rounded-lg text-[11px] leading-4 overflow-x-auto max-h-64 overflow-y-auto">
            <code>{SQL_SCHEMA}</code>
          </pre>
          <button
            onClick={copy}
            className="absolute top-2 right-2 bg-[var(--color-surface-container-lowest)] text-[var(--color-primary)] px-3 py-1.5 rounded-md font-[family-name:var(--font-work-sans)] text-[11px] font-medium tracking-wider shadow-sm active:scale-95"
          >
            {copied ? "Copied!" : "Copy SQL"}
          </button>
        </div>

        <button
          onClick={refresh}
          className="mt-6 w-full bg-[var(--color-primary)] text-[var(--color-on-primary)] py-3 rounded-xl font-[family-name:var(--font-manrope)] text-[16px] leading-6 font-semibold active:scale-95 transition-transform shadow-lg shadow-[var(--color-primary)]/20"
        >
          I've run the SQL — reload
        </button>
      </div>
    </div>
  );
}
