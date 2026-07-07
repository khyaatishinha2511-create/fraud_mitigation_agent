"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import {
  useClassrooms,
  useLessonPlans,
  useAddLessonPlan,
  useUpdateLessonPlan,
  useDeleteLessonPlan,
} from "@/lib/queries";
import { AppBar } from "@/components/AppBar";
import { BottomNav } from "@/components/BottomNav";
import type { LessonPlan } from "@/lib/supabase";

export function LessonPlansScreen() {
  const navigate = useAppStore((s) => s.navigate);
  const { data: classrooms, isLoading } = useClassrooms();
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = (classrooms ?? []).filter((c) =>
    !search.trim() ? true : c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <AppBar title="Lesson Plans" />
      <main className="pt-20 pb-28 px-[var(--spacing-margin-page)] max-w-2xl mx-auto">
        {/* Search */}
        <section className="mb-6">
          <div className="relative flex items-center bg-[var(--color-surface-container-lowest)] rounded-lg border border-[var(--color-outline-variant)] px-4 h-12 shadow-sm focus-within:ring-2 focus-within:ring-[var(--color-primary)]/20 transition-all">
            <span className="material-symbols-outlined text-[var(--color-outline)] mr-2">search</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none focus:ring-0 w-full font-[family-name:var(--font-work-sans)] text-[14px] text-[var(--color-on-surface)] outline-none"
              placeholder="Search your classes..."
            />
            <button className="material-symbols-outlined text-[var(--color-primary)] ml-2 hover:bg-[var(--color-secondary-container)] p-1 rounded-full transition-colors">
              tune
            </button>
          </div>
        </section>

        <div className="flex items-center justify-between mb-4">
          <h2 className="font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold text-[var(--color-on-surface)]">
            Lesson Plans
          </h2>
          <span className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-outline)] uppercase">
            By class
          </span>
        </div>

        {isLoading ? (
          <p className="text-center text-[var(--color-on-surface-variant)] py-8">Loading...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 bg-[var(--color-surface-container-lowest)] rounded-xl border border-[var(--color-outline-variant)]">
            <span className="material-symbols-outlined text-5xl text-[var(--color-outline-variant)]">
              menu_book
            </span>
            <p className="mt-4 font-[family-name:var(--font-work-sans)] text-[14px] text-[var(--color-on-surface-variant)]">
              No classes yet. Add a class to start planning lessons.
            </p>
            <button
              onClick={() => navigate("classrooms")}
              className="mt-4 bg-[var(--color-primary)] text-[var(--color-on-primary)] px-4 py-2 rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider active:scale-95"
            >
              Go to Classrooms
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((c) => {
              const isOpen = openId === c.id;
              return (
                <div
                  key={c.id}
                  className={`bg-[var(--color-surface-container-lowest)] rounded-xl border ${
                    isOpen ? "border-[var(--color-secondary-container)]" : "border-[var(--color-outline-variant)]/30"
                  } p-4 transition-all hover:shadow-md cursor-pointer`}
                  onClick={() => setOpenId(isOpen ? null : c.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-[var(--color-secondary-container)] flex items-center justify-center text-[var(--color-primary)]">
                        <span className="material-symbols-outlined">menu_book</span>
                      </div>
                      <div>
                        <h3 className="font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold text-[var(--color-on-surface)]">
                          {c.name}
                        </h3>
                        {c.grade_label && (
                          <p className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-outline)]">
                            {c.grade_label}
                          </p>
                        )}
                      </div>
                    </div>
                    <span
                      className="material-symbols-outlined text-[var(--color-primary)] transition-transform duration-300"
                      style={{ transform: isOpen ? "rotate(180deg)" : "none" }}
                    >
                      expand_more
                    </span>
                  </div>
                  {isOpen && (
                    <LessonPlanBlock classroomId={c.id} classroomName={c.name} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
}

function LessonPlanBlock({
  classroomId,
  classroomName,
}: {
  classroomId: string;
  classroomName: string;
}) {
  const { data: plans } = useLessonPlans(classroomId);
  const addPlan = useAddLessonPlan();
  const updatePlan = useUpdateLessonPlan();
  const deletePlan = useDeleteLessonPlan();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState("");

  function startNew() {
    setEditingId("new");
    setDraftTitle("");
    setDraftContent("");
  }

  function startEdit(p: LessonPlan) {
    setEditingId(p.id);
    setDraftTitle(p.title ?? "");
    setDraftContent(p.content ?? "");
  }

  async function savePlan() {
    if (editingId === "new") {
      await addPlan.mutateAsync({
        classroom_id: classroomId,
        title: draftTitle.trim() || null,
        content: draftContent.trim() || null,
      });
    } else if (editingId) {
      await updatePlan.mutateAsync({
        id: editingId,
        classroom_id: classroomId,
        title: draftTitle.trim() || null,
        content: draftContent.trim() || null,
      });
    }
    setEditingId(null);
  }

  async function removePlan(p: LessonPlan) {
    if (!confirm("Delete this lesson plan?")) return;
    await deletePlan.mutateAsync({ id: p.id, classroom_id: classroomId });
  }

  return (
    <div className="mt-4 pt-4 border-t border-[var(--color-outline-variant)]/30">
      {editingId ? (
        // Editor
        <div className="bg-[#fef9c3] rounded-lg p-4 shadow-md border border-black/5 ruled-paper">
          <input
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            placeholder="Lesson title (e.g. Chapter 5 — Fractions)"
            className="w-full bg-transparent border-b border-black/20 pb-1 mb-2 font-[family-name:var(--font-manrope)] text-[16px] leading-6 font-semibold text-neutral-800 outline-none"
            autoFocus
          />
          <textarea
            value={draftContent}
            onChange={(e) => setDraftContent(e.target.value)}
            placeholder="Write learning objectives, activities, materials..."
            rows={6}
            className="w-full bg-transparent border-none focus:ring-0 p-0 text-[14px] italic text-neutral-800 outline-none resize-none leading-7"
          />
          <div className="flex justify-end gap-2 mt-3 pt-2 border-t border-black/10">
            <button
              onClick={() => setEditingId(null)}
              className="px-3 py-1 rounded-md text-neutral-700 font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:bg-black/5"
            >
              Cancel
            </button>
            <button
              onClick={savePlan}
              disabled={addPlan.isPending || updatePlan.isPending}
              className="flex items-center gap-1 px-3 py-1 rounded-md bg-[var(--color-primary)] text-[var(--color-on-primary)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider active:scale-95 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[16px]">save</span>
              Save
            </button>
          </div>
        </div>
      ) : (
        <>
          {(!plans || plans.length === 0) ? (
            <p className="text-center text-[var(--color-on-surface-variant)] font-[family-name:var(--font-work-sans)] text-[14px] py-4">
              No lesson plans yet for {classroomName}.
            </p>
          ) : (
            <div className="flex flex-col gap-3 mb-3">
              {plans.map((p) => (
                <div
                  key={p.id}
                  className="bg-[#fef9c3] rounded-lg p-4 shadow-md border border-black/5 ruled-paper"
                >
                  <div className="flex justify-between items-start mb-2 border-b border-black/10 pb-1">
                    <div>
                      <p className="font-[family-name:var(--font-manrope)] text-[16px] leading-6 font-semibold text-neutral-800">
                        {p.title ?? "Untitled"}
                      </p>
                      <p className="text-[10px] uppercase font-bold text-black/50">
                        {new Date(p.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => startEdit(p)}
                        className="p-1 text-neutral-700 hover:bg-black/5 rounded-full"
                        aria-label="Edit"
                      >
                        <span className="material-symbols-outlined text-base">edit</span>
                      </button>
                      <button
                        onClick={() => removePlan(p)}
                        className="p-1 text-[var(--color-error)] hover:bg-black/5 rounded-full"
                        aria-label="Delete"
                      >
                        <span className="material-symbols-outlined text-base">delete</span>
                      </button>
                    </div>
                  </div>
                  {p.content && (
                    <p className="text-[14px] italic text-neutral-800 whitespace-pre-wrap leading-7">
                      {p.content}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
          <button
            onClick={startNew}
            className="w-full py-2.5 bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider flex items-center justify-center gap-2 active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-base">add</span>
            Add Lesson Plan
          </button>
        </>
      )}
    </div>
  );
}
