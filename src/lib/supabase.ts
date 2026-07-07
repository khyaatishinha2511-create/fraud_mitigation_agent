"use client";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

// ============ Types ============
export type Classroom = {
  id: string;
  name: string;          // "3 B" — exactly as teacher typed
  grade_label?: string | null;  // optional "Grade 10"
  room?: string | null;         // optional "Room 302"
  sort_order: number;
  created_at: string;
};

export type Student = {
  id: string;
  classroom_id: string;
  name: string;
  roll_no?: string | null;
  contact?: string | null;
  remarks?: string | null;
  fees_status: "Pending" | "Submitted" | "Late";
  created_at: string;
};

export type Homework = {
  id: string;
  student_id: string;
  classroom_id: string;
  homework_status: "Pending" | "Submitted" | "Late";
  remarks?: string | null;
  date: string;
  created_at: string;
};

export type LessonPlan = {
  id: string;
  classroom_id: string;
  title?: string | null;
  content?: string | null;
  created_at: string;
};

export type Note = {
  id: string;
  title?: string | null;
  content?: string | null;
  created_at: string;
};

export type TimetableEntry = {
  id: string;
  subject: string;
  period: number;       // 1..9
  weekday: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
  label?: string | null;        // editable text shown inside cell
  color: "mint" | "teal" | "empty";
  created_at: string;
};

export type Profile = {
  id: string;
  full_name?: string | null;
  mobile?: string | null;
  school?: string | null;
  created_at: string;
};
