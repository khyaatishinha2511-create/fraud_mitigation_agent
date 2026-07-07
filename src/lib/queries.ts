"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase, type Classroom, type Student, type Homework, type LessonPlan, type Note, type TimetableEntry, type Profile } from "./supabase";

// ============ Profile ============
export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profile").select("*").limit(1).maybeSingle();
      if (error) throw error;
      return (data as Profile | null) ?? null;
    },
  });
}

export function useUpsertProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: { full_name?: string; mobile?: string; school?: string; id?: string }) => {
      if (p.id) {
        const { data, error } = await supabase.from("profile").update(p).eq("id", p.id).select().single();
        if (error) throw error;
        return data;
      }
      const { data, error } = await supabase.from("profile").insert(p).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

// ============ Classrooms ============
export function useClassrooms() {
  return useQuery({
    queryKey: ["classrooms"],
    queryFn: async () => {
      const { data, error } = await supabase.from("classrooms").select("*").order("sort_order", { ascending: true });
      if (error) throw error;
      return (data as Classroom[]) ?? [];
    },
  });
}

export function useAddClassroom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name: string; grade_label?: string; room?: string }) => {
      const { data, error } = await supabase.from("classrooms").insert(input).select().single();
      if (error) throw error;
      return data as Classroom;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classrooms"] }),
  });
}

export function useUpdateClassroom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; name?: string; grade_label?: string; room?: string }) => {
      const { id, ...rest } = input;
      const { data, error } = await supabase.from("classrooms").update(rest).eq("id", id).select().single();
      if (error) throw error;
      return data as Classroom;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classrooms"] }),
  });
}

export function useDeleteClassroom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("classrooms").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["classrooms"] });
      qc.invalidateQueries({ queryKey: ["students"] });
      qc.invalidateQueries({ queryKey: ["homework"] });
      qc.invalidateQueries({ queryKey: ["lesson-plans"] });
    },
  });
}

// ============ Students ============
export function useStudents(classroomId: string | null) {
  return useQuery({
    queryKey: ["students", classroomId],
    enabled: !!classroomId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("classroom_id", classroomId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data as Student[]) ?? [];
    },
  });
}

export function useAddStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      classroom_id: string;
      name: string;
      roll_no?: string;
      contact?: string;
    }) => {
      const { data, error } = await supabase.from("students").insert(input).select().single();
      if (error) throw error;
      return data as Student;
    },
    onSuccess: (s) => qc.invalidateQueries({ queryKey: ["students", s.classroom_id] }),
  });
}

export function useUpdateStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      id: string;
      classroom_id: string;
      name?: string;
      roll_no?: string;
      contact?: string;
      remarks?: string;
      fees_status?: "Pending" | "Submitted" | "Late";
    }) => {
      const { id, classroom_id, ...rest } = input;
      const { data, error } = await supabase.from("students").update(rest).eq("id", id).select().single();
      if (error) throw error;
      return data as Student;
    },
    onSuccess: (s) => qc.invalidateQueries({ queryKey: ["students", s.classroom_id] }),
  });
}

export function useDeleteStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; classroom_id: string }) => {
      const { error } = await supabase.from("students").delete().eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ["students", v.classroom_id] }),
  });
}

// ============ Homework ============
// Today's homework for all students of a classroom
export function useHomeworkForClass(classroomId: string | null) {
  return useQuery({
    queryKey: ["homework", classroomId],
    enabled: !!classroomId,
    queryFn: async () => {
      const today = new Date().toISOString().slice(0, 10);
      const { data, error } = await supabase
        .from("homework")
        .select("*")
        .eq("classroom_id", classroomId)
        .eq("date", today);
      if (error) throw error;
      return (data as Homework[]) ?? [];
    },
  });
}

export function useUpsertHomework() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      student_id: string;
      classroom_id: string;
      homework_status: "Pending" | "Submitted" | "Late";
      remarks?: string;
      date?: string;
    }) => {
      const today = input.date ?? new Date().toISOString().slice(0, 10);
      // Try update first
      const { data: existing } = await supabase
        .from("homework")
        .select("id")
        .eq("student_id", input.student_id)
        .eq("date", today)
        .maybeSingle();

      if (existing) {
        const { data, error } = await supabase
          .from("homework")
          .update({ homework_status: input.homework_status, remarks: input.remarks })
          .eq("id", existing.id)
          .select()
          .single();
        if (error) throw error;
        return data as Homework;
      }
      const { data, error } = await supabase
        .from("homework")
        .insert({ ...input, date: today })
        .select()
        .single();
      if (error) throw error;
      return data as Homework;
    },
    onSuccess: (h) => qc.invalidateQueries({ queryKey: ["homework", h.classroom_id] }),
  });
}

// ============ Lesson Plans ============
export function useLessonPlans(classroomId: string | null) {
  return useQuery({
    queryKey: ["lesson-plans", classroomId],
    enabled: !!classroomId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lesson_plans")
        .select("*")
        .eq("classroom_id", classroomId)
        .order("created_at", { ascending: false }); // newest on top
      if (error) throw error;
      return (data as LessonPlan[]) ?? [];
    },
  });
}

export function useAddLessonPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { classroom_id: string; title?: string; content?: string }) => {
      const { data, error } = await supabase.from("lesson_plans").insert(input).select().single();
      if (error) throw error;
      return data as LessonPlan;
    },
    onSuccess: (l) => qc.invalidateQueries({ queryKey: ["lesson-plans", l.classroom_id] }),
  });
}

export function useUpdateLessonPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; classroom_id: string; title?: string; content?: string }) => {
      const { id, classroom_id, ...rest } = input;
      const { data, error } = await supabase.from("lesson_plans").update(rest).eq("id", id).select().single();
      if (error) throw error;
      return data as LessonPlan;
    },
    onSuccess: (l) => qc.invalidateQueries({ queryKey: ["lesson-plans", l.classroom_id] }),
  });
}

export function useDeleteLessonPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; classroom_id: string }) => {
      const { error } = await supabase.from("lesson_plans").delete().eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ["lesson-plans", v.classroom_id] }),
  });
}

// ============ Notes ============
export function useNotes() {
  return useQuery({
    queryKey: ["notes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("notes").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return (data as Note[]) ?? [];
    },
  });
}

export function useAddNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { title?: string; content?: string }) => {
      const { data, error } = await supabase.from("notes").insert(input).select().single();
      if (error) throw error;
      return data as Note;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notes"] }),
  });
}

export function useUpdateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; title?: string; content?: string }) => {
      const { id, ...rest } = input;
      const { data, error } = await supabase.from("notes").update(rest).eq("id", id).select().single();
      if (error) throw error;
      return data as Note;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notes"] }),
  });
}

export function useDeleteNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notes"] }),
  });
}

// ============ Timetable ============
export function useTimetable() {
  return useQuery({
    queryKey: ["timetable"],
    queryFn: async () => {
      const { data, error } = await supabase.from("timetable_entries").select("*");
      if (error) throw error;
      return (data as TimetableEntry[]) ?? [];
    },
  });
}

export function useUpsertTimetableEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      subject: string;
      period: number;
      weekday: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
      label?: string;
      color?: "mint" | "teal" | "empty";
    }) => {
      // Try update
      const { data: existing } = await supabase
        .from("timetable_entries")
        .select("id")
        .eq("subject", input.subject)
        .eq("period", input.period)
        .eq("weekday", input.weekday)
        .maybeSingle();

      if (existing) {
        const { data, error } = await supabase
          .from("timetable_entries")
          .update({ label: input.label, color: input.color })
          .eq("id", existing.id)
          .select()
          .single();
        if (error) throw error;
        return data as TimetableEntry;
      }
      const { data, error } = await supabase.from("timetable_entries").insert(input).select().single();
      if (error) throw error;
      return data as TimetableEntry;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["timetable"] }),
  });
}

export function useDeleteTimetableEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { subject: string; period: number; weekday: string }) => {
      const { error } = await supabase
        .from("timetable_entries")
        .delete()
        .eq("subject", input.subject)
        .eq("period", input.period)
        .eq("weekday", input.weekday);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["timetable"] }),
  });
}

export function useDeleteTimetableSubject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (subject: string) => {
      const { error } = await supabase.from("timetable_entries").delete().eq("subject", subject);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["timetable"] }),
  });
}
