"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";
import {
  useTimetable,
  useUpsertTimetableEntry,
  useDeleteTimetableEntry,
  useDeleteTimetableSubject,
} from "@/lib/queries";
import { AppBar } from "@/components/AppBar";
import { BottomNav } from "@/components/BottomNav";
import type { TimetableEntry } from "@/lib/supabase";

const WEEKDAYS: ("Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun")[] = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

export function TimetableScreen() {
  const { data: entries, isLoading } = useTimetable();
  const upsert = useUpsertTimetableEntry();
  const deleteEntry = useDeleteTimetableEntry();
  const deleteSubject = useDeleteTimetableSubject();

  // Local working state: subjects (rows), and per-cell label
  const [subjects, setSubjects] = useState<string[]>([]);
  const [draftLabels, setDraftLabels] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [now, setNow] = useState<Date>(new Date());

  // Initialize from server data
  useEffect(() => {
    if (!entries) return;
    const subjSet = new Set<string>();
    entries.forEach((e) => subjSet.add(e.subject));
    const newSubjs = Array.from(subjSet);
    setSubjects((prev) => {
      // Merge: keep existing order, add new ones at end
      const merged = [...prev];
      newSubjs.forEach((s) => {
        if (!merged.includes(s)) merged.push(s);
      });
      return merged;
    });
    const labels: Record<string, string> = {};
    entries.forEach((e) => {
      labels[`${e.subject}|${e.period}|${e.weekday}`] = e.label ?? "";
    });
    setDraftLabels((prev) => ({ ...labels, ...prev }));
  }, [entries]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  function cellKey(subject: string, period: number, weekday: string) {
    return `${subject}|${period}|${weekday}`;
  }

  function updateLabel(subject: string, period: number, weekday: string, value: string) {
    setDraftLabels((p) => ({ ...p, [cellKey(subject, period, weekday)]: value }));
    setDirty(true);
  }

  async function saveAll() {
    // For each subject × period × weekday that has a label, upsert
    const ops: Promise<unknown>[] = [];
    for (const subj of subjects) {
      for (let p = 1; p <= 9; p++) {
        for (const wd of WEEKDAYS) {
          const k = cellKey(subj, p, wd);
          const label = (draftLabels[k] ?? "").trim();
          if (label) {
            ops.push(
              upsert.mutateAsync({
                subject: subj,
                period: p,
                weekday: wd,
                label,
                color: "mint",
              })
            );
          } else {
            // If label is empty but an entry exists in DB, delete it
            const existing = entries?.find(
              (e) => e.subject === subj && e.period === p && e.weekday === wd
            );
            if (existing) {
              ops.push(
                deleteEntry.mutateAsync({ subject: subj, period: p, weekday: wd })
              );
            }
          }
        }
      }
    }
    await Promise.all(ops);
    setDirty(false);
  }

  function addSubject() {
    const name = newSubject.trim();
    if (!name || subjects.includes(name)) return;
    setSubjects((p) => [...p, name]);
    setNewSubject("");
    setShowAddSubject(false);
  }

  async function removeSubject(subject: string) {
    if (!confirm(`Delete subject "${subject}" and all its entries?`)) return;
    setSubjects((p) => p.filter((s) => s !== subject));
    setDraftLabels((p) => {
      const next = { ...p };
      Object.keys(next).forEach((k) => {
        if (k.startsWith(`${subject}|`)) delete next[k];
      });
      return next;
    });
    await deleteSubject.mutateAsync(subject);
  }

  const today = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const currentTime = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  const todayWeekday = WEEKDAYS[(now.getDay() + 6) % 7]; // Mon=0, Sun=6

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <AppBar title="Time Table" />
      <main className="pt-20 pb-28 px-[var(--spacing-margin-page)] max-w-7xl mx-auto space-y-6">
        {/* Date / time + weekday header */}
        <section className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 text-[var(--color-on-surface-variant)] font-[family-name:var(--font-work-sans)] text-[14px] leading-5">
              <span className="material-symbols-outlined text-[18px]">schedule</span>
              <span>{currentTime}</span>
            </div>
            <h2 className="font-[family-name:var(--font-manrope)] text-[22px] leading-7 font-semibold text-[var(--color-on-surface)] mt-1">
              {today}
            </h2>
          </div>
          <div className="bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)] px-4 py-2 rounded-full font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider uppercase">
            Today: {todayWeekday}
          </div>
        </section>

        {/* Timetable grid */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-[family-name:var(--font-manrope)] text-[22px] leading-7 font-bold text-[var(--color-on-surface)]">
              Weekly Time Table
            </h2>
            {dirty && (
              <span className="text-[var(--color-primary)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider">
                Unsaved changes
              </span>
            )}
          </div>

          {isLoading ? (
            <p className="text-center text-[var(--color-on-surface-variant)] py-8">Loading...</p>
          ) : subjects.length === 0 ? (
            <div className="text-center py-12 bg-[var(--color-surface-container-lowest)] rounded-xl border border-[var(--color-outline-variant)]">
              <span className="material-symbols-outlined text-5xl text-[var(--color-outline-variant)]">
                calendar_today
              </span>
              <p className="mt-4 font-[family-name:var(--font-work-sans)] text-[14px] text-[var(--color-on-surface-variant)]">
                No subjects yet. Add your first subject to start.
              </p>
            </div>
          ) : (
            <div className="glass-card rounded-xl shadow-sm overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="bg-[var(--color-surface-container-high)] border-b border-[var(--color-outline-variant)]">
                    <th className="p-3 font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold text-[var(--color-primary)] sticky left-0 bg-[var(--color-surface-container-high)] z-10">
                      Subject
                    </th>
                    {WEEKDAYS.map((wd) => (
                      <th
                        key={wd}
                        className={`p-3 font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-center ${
                          wd === todayWeekday
                            ? "text-[var(--color-primary)] bg-[var(--color-secondary-container)]/30"
                            : "text-[var(--color-on-surface-variant)]"
                        }`}
                      >
                        {wd}
                      </th>
                    ))}
                    <th className="p-3 w-12"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-outline-variant)]">
                  {subjects.map((subj) => (
                    <tr key={subj} className="hover:bg-[var(--color-surface-container)] group">
                      <td className="p-3 font-[family-name:var(--font-work-sans)] text-[16px] leading-6 font-semibold sticky left-0 bg-white group-hover:bg-[var(--color-surface-container)] z-10 border-r border-[var(--color-outline-variant)]">
                        {subj}
                      </td>
                      {WEEKDAYS.map((wd) => (
                        <td key={wd} className="p-1 align-top">
                          {/* Show periods I-IX vertically */}
                          <div className="flex flex-col gap-1">
                            {ROMAN.map((_, idx) => {
                              const period = idx + 1;
                              const k = cellKey(subj, period, wd);
                              const val = draftLabels[k] ?? "";
                              return (
                                <div key={period} className="flex items-center gap-1">
                                  <span className="font-[family-name:var(--font-work-sans)] text-[10px] text-[var(--color-outline)] w-5 text-right">
                                    {ROMAN[idx]}
                                  </span>
                                  <input
                                    value={val}
                                    onChange={(e) => updateLabel(subj, period, wd, e.target.value)}
                                    placeholder="—"
                                    className={`w-full px-2 py-1 rounded-md font-[family-name:var(--font-work-sans)] text-[11px] leading-4 outline-none transition-colors border ${
                                      val
                                        ? "bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)] border-[var(--color-secondary)]"
                                        : "bg-[var(--color-surface-container-low)] border-dashed border-[var(--color-outline)] text-[var(--color-on-surface)]"
                                    }`}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </td>
                      ))}
                      <td className="p-1 align-top">
                        <button
                          onClick={() => removeSubject(subj)}
                          className="p-1 text-[var(--color-error)] hover:bg-[var(--color-error-container)] rounded-full"
                          aria-label="Delete subject"
                        >
                          <span className="material-symbols-outlined text-base">delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3 pt-4">
            {showAddSubject ? (
              <div className="flex items-center gap-2 bg-[var(--color-surface-container-lowest)] border border-[var(--color-outline-variant)] rounded-lg p-1">
                <input
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="Subject name (e.g. Mathematics)"
                  className="px-3 py-1.5 outline-none font-[family-name:var(--font-work-sans)] text-[14px] bg-transparent"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addSubject();
                    if (e.key === "Escape") setShowAddSubject(false);
                  }}
                />
                <button
                  onClick={addSubject}
                  className="px-3 py-1.5 rounded-md bg-[var(--color-primary)] text-[var(--color-on-primary)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider"
                >
                  Add
                </button>
                <button
                  onClick={() => setShowAddSubject(false)}
                  className="px-3 py-1.5 rounded-md text-[var(--color-on-surface-variant)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAddSubject(true)}
                className="flex items-center gap-2 px-5 py-2 bg-[var(--color-surface-container-highest)] text-[var(--color-primary)] rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:bg-[var(--color-secondary-container)] transition-all active:scale-95 shadow-sm"
              >
                <span className="material-symbols-outlined text-base">add</span>
                Add new subject
              </button>
            )}
            <button
              onClick={saveAll}
              disabled={!dirty || upsert.isPending}
              className="flex items-center gap-2 px-5 py-2 bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:bg-[var(--color-surface-tint)] transition-all active:scale-95 shadow-sm disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-base">save</span>
              Save Changes
            </button>
          </div>
        </section>
      </main>
      <BottomNav />
    </div>
  );
}
