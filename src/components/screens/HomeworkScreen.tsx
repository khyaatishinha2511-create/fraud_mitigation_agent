"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { useClassrooms, useStudents, useHomeworkForClass, useUpsertHomework } from "@/lib/queries";
import { AppBar } from "@/components/AppBar";
import { BottomNav } from "@/components/BottomNav";
import type { Student, Homework } from "@/lib/supabase";

export function HomeworkScreen() {
  const navigate = useAppStore((s) => s.navigate);
  const { data: classrooms, isLoading } = useClassrooms();
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = (classrooms ?? []).filter((c) => {
    if (!search.trim()) return true;
    return c.name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-[var(--color-tertiary-bg)]">
      <AppBar title="Homework" />
      <main className="pt-20 pb-28 px-[var(--spacing-margin-page)] max-w-2xl mx-auto">
        {/* Search */}
        <section className="mb-6">
          <div className="relative w-full h-12 bg-[var(--color-surface-container-lowest)] rounded-lg border border-[var(--color-outline-variant)] flex items-center px-4 shadow-sm">
            <span className="material-symbols-outlined text-[var(--color-outline)] mr-3">search</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none focus:ring-0 w-full font-[family-name:var(--font-work-sans)] text-[14px] text-[var(--color-on-surface)] placeholder:text-[var(--color-outline-variant)] outline-none"
              placeholder="Search your classes..."
            />
            <span className="material-symbols-outlined text-[var(--color-primary)] cursor-pointer hover:bg-[var(--color-secondary-container)] p-1 rounded transition-colors">
              filter_list
            </span>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold text-[var(--color-primary)] mb-2">
            Current Classes
          </h2>

          {isLoading ? (
            <p className="text-center text-[var(--color-on-surface-variant)] py-8">Loading...</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 bg-[var(--color-surface-container-lowest)] rounded-xl border border-[var(--color-outline-variant)]">
              <span className="material-symbols-outlined text-5xl text-[var(--color-outline-variant)]">
                assignment
              </span>
              <p className="mt-4 font-[family-name:var(--font-work-sans)] text-[14px] text-[var(--color-on-surface-variant)]">
                No classes yet. Create one in the Classrooms tab.
              </p>
              <button
                onClick={() => navigate("classrooms")}
                className="mt-4 bg-[var(--color-primary)] text-[var(--color-on-primary)] px-4 py-2 rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider active:scale-95"
              >
                Go to Classrooms
              </button>
            </div>
          ) : (
            filtered.map((c) => {
              const isOpen = openId === c.id;
              return (
                <div key={c.id} className="rounded-xl border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-lowest)]">
                  <button
                    onClick={() => setOpenId(isOpen ? null : c.id)}
                    className="w-full p-4 flex items-center justify-between shadow-sm active:bg-[var(--color-secondary-container)]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-[var(--color-secondary-container)] flex items-center justify-center text-[var(--color-primary)]">
                        <span className="material-symbols-outlined">assignment</span>
                      </div>
                      <div className="text-left">
                        <h3 className="font-[family-name:var(--font-work-sans)] text-[16px] leading-6 font-semibold text-[var(--color-on-surface)]">
                          {c.name}
                        </h3>
                        <p className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-on-surface-variant)]">
                          Tap to view students
                        </p>
                      </div>
                    </div>
                    <span
                      className="material-symbols-outlined text-[var(--color-outline)] transition-transform duration-300"
                      style={{ transform: isOpen ? "rotate(180deg)" : "none" }}
                    >
                      expand_more
                    </span>
                  </button>
                  {isOpen && (
                    <ClassHomeworkBlock classroomId={c.id} classroomName={c.name} />
                  )}
                </div>
              );
            })
          )}
        </section>
      </main>
      <BottomNav />
    </div>
  );
}

function ClassHomeworkBlock({
  classroomId,
  classroomName,
}: {
  classroomId: string;
  classroomName: string;
}) {
  const navigate = useAppStore((s) => s.navigate);
  const { data: students } = useStudents(classroomId);
  const { data: homework } = useHomeworkForClass(classroomId);

  if (!students || students.length === 0) {
    return (
      <div className="border-t border-[var(--color-outline-variant)] p-4 text-center">
        <p className="text-[var(--color-on-surface-variant)] font-[family-name:var(--font-work-sans)] text-[14px]">
          No students in this class yet.
        </p>
        <button
          onClick={() =>
            navigate("class-detail", { classroomId, classroomName })
          }
          className="mt-3 text-[var(--color-primary)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:underline"
        >
          Add students →
        </button>
      </div>
    );
  }

  // Map: studentId -> homework
  const hwMap = new Map<string, Homework>();
  (homework ?? []).forEach((h) => hwMap.set(h.student_id, h));

  return (
    <div className="border-t border-[var(--color-outline-variant)]">
      <div className="p-4 bg-[var(--color-surface-bright)] border-b border-[var(--color-outline-variant)] flex items-center justify-between">
        <p className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-on-surface-variant)] uppercase">
          {students.length} students
        </p>
        <button
          onClick={() =>
            navigate("homework-class", { classroomId, classroomName })
          }
          className="text-[var(--color-primary)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:underline"
        >
          Open detailed view →
        </button>
      </div>
      <div className="divide-y divide-[var(--color-outline-variant)]">
        {students.map((s) => (
          <HomeworkStudentRow key={s.id} student={s} homework={hwMap.get(s.id) ?? null} />
        ))}
      </div>
    </div>
  );
}

function HomeworkStudentRow({
  student,
  homework,
}: {
  student: Student;
  homework: Homework | null;
}) {
  const upsert = useUpsertHomework();
  const [status, setStatus] = useState<"Pending" | "Submitted" | "Late">(
    homework?.homework_status ?? "Pending"
  );
  const [remarks, setRemarks] = useState(homework?.remarks ?? "");
  const [dirty, setDirty] = useState(false);

  // Sync when homework prop changes (server-side update)
  if (!dirty) {
    const s: "Pending" | "Submitted" | "Late" = homework?.homework_status ?? "Pending";
    if (status !== s) setStatus(s);
    if (remarks !== (homework?.remarks ?? "")) setRemarks(homework?.remarks ?? "");
  }

  async function save() {
    await upsert.mutateAsync({
      student_id: student.id,
      classroom_id: student.classroom_id,
      homework_status: status,
      remarks,
    });
    setDirty(false);
  }

  const initials = student.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[var(--color-surface-variant)] flex items-center justify-center text-[var(--color-primary)] font-bold text-xs">
            {initials}
          </div>
          <div>
            <span className="font-[family-name:var(--font-work-sans)] text-[14px] leading-5 font-medium">
              {student.name}
            </span>
            {student.roll_no && (
              <span className="font-[family-name:var(--font-work-sans)] text-[12px] text-[var(--color-on-surface-variant)] ml-2">
                Roll #{student.roll_no}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Homework status segmented control */}
        <div>
          <label className="font-[family-name:var(--font-work-sans)] text-[11px] font-medium tracking-wider text-[var(--color-on-surface-variant)] uppercase">
            Homework
          </label>
          <div className="mt-1 flex bg-[var(--color-surface-container-low)] rounded-lg p-1 border border-[var(--color-outline-variant)]">
            {(["Pending", "Submitted", "Late"] as const).map((opt) => {
              const active = status === opt;
              return (
                <button
                  key={opt}
                  onClick={() => {
                    setStatus(opt);
                    setDirty(true);
                  }}
                  className={`flex-1 py-1 px-2 rounded-md font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider transition-colors text-center ${
                    active
                      ? "bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)] shadow-sm font-semibold"
                      : "text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-highest)]"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Remarks */}
        <div>
          <label className="font-[family-name:var(--font-work-sans)] text-[11px] font-medium tracking-wider text-[var(--color-on-surface-variant)] uppercase">
            Remarks
          </label>
          <textarea
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value);
              setDirty(true);
            }}
            rows={1}
            className="mt-1 w-full p-2 bg-[var(--color-surface)] border border-[var(--color-outline-variant)] rounded-lg focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] outline-none font-[family-name:var(--font-work-sans)] text-[14px] resize-none"
            placeholder="Add feedback..."
          />
        </div>
      </div>

      {dirty && (
        <div className="flex justify-end gap-2">
          <button
            onClick={() => {
              setStatus(homework?.homework_status ?? "Pending");
              setRemarks(homework?.remarks ?? "");
              setDirty(false);
            }}
            className="px-3 py-1 rounded-md text-[var(--color-on-surface-variant)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:bg-[var(--color-surface-container-high)]"
          >
            Cancel
          </button>
          <button
            onClick={save}
            disabled={upsert.isPending}
            className="flex items-center gap-1 px-3 py-1 rounded-md bg-[var(--color-primary)] text-[var(--color-on-primary)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:bg-[var(--color-surface-tint)] transition-colors active:scale-95 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]">save</span>
            Save
          </button>
        </div>
      )}
    </div>
  );
}

// ============ Detailed per-class homework view (screen 6) ============
export function HomeworkClassScreen() {
  const { currentClassroomId, currentClassroomName, navigate } = useAppStore();
  const { data: students, isLoading } = useStudents(currentClassroomId);
  const { data: homework } = useHomeworkForClass(currentClassroomId);
  const [search, setSearch] = useState("");

  if (!currentClassroomId) {
    return (
      <div className="min-h-screen bg-[var(--color-background)]">
        <AppBar title="Homework" />
        <main className="pt-20 px-[var(--spacing-margin-page)] text-center text-[var(--color-on-surface-variant)]">
          No class selected.
        </main>
      </div>
    );
  }

  const hwMap = new Map<string, Homework>();
  (homework ?? []).forEach((h) => hwMap.set(h.student_id, h));

  const filtered = (students ?? []).filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      (s.roll_no ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <AppBar title="Homework" />
      <main className="pt-20 pb-28 px-[var(--spacing-margin-page)] max-w-2xl mx-auto flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate("homework")} className="p-1" aria-label="Back">
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          <div>
            <h2 className="font-[family-name:var(--font-manrope)] text-[22px] leading-7 font-semibold text-[var(--color-primary)]">
              {currentClassroomName} Homework
            </h2>
            <p className="font-[family-name:var(--font-work-sans)] text-[14px] leading-5 text-[var(--color-on-surface-variant)]">
              Update status and add remarks for today's assignments.
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-outline)] pointer-events-none">
            search
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            type="text"
            placeholder="Search by name or roll number..."
            className="w-full bg-[var(--color-surface-container-lowest)] border border-[var(--color-outline-variant)] rounded-xl py-3 pl-10 pr-4 font-[family-name:var(--font-work-sans)] text-[14px] text-[var(--color-on-surface)] placeholder:text-[var(--color-outline)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] outline-none transition-all shadow-sm"
          />
        </div>

        {isLoading ? (
          <p className="text-center text-[var(--color-on-surface-variant)] py-8">Loading...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 bg-[var(--color-surface-container-lowest)] rounded-xl border border-[var(--color-outline-variant)]">
            <p className="text-[var(--color-on-surface-variant)]">
              No students found. Add students in the Classrooms tab.
            </p>
            <button
              onClick={() =>
                navigate("class-detail", {
                  classroomId: currentClassroomId,
                  classroomName: currentClassroomName ?? "",
                })
              }
              className="mt-4 bg-[var(--color-primary)] text-[var(--color-on-primary)] px-4 py-2 rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider active:scale-95"
            >
              Add Students
            </button>
          </div>
        ) : (
          <section className="flex flex-col gap-3">
            {filtered.map((s) => (
              <HomeworkStudentRow key={s.id} student={s} homework={hwMap.get(s.id) ?? null} />
            ))}
          </section>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
