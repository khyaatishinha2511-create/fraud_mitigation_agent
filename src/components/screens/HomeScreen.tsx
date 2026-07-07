"use client";

import { useAppStore, type View } from "@/lib/store";
import { useProfile } from "@/lib/queries";
import { AppBar } from "@/components/AppBar";
import { BottomNav } from "@/components/BottomNav";
import { useEffect, useState } from "react";

type QuickAction = {
  view: View;
  label: string;
  icon: string;
};

const ACTIONS: QuickAction[] = [
  { view: "classrooms", label: "Classrooms", icon: "school" },
  { view: "homework", label: "Homeworks", icon: "assignment" },
  { view: "lesson-plans", label: "Lesson Plans", icon: "menu_book" },
  { view: "notes", label: "Your Notes", icon: "note_alt" },
  { view: "timetable", label: "Time Table", icon: "calendar_today" },
  { view: "profile", label: "Create Profile", icon: "person_add" },
];

export function HomeScreen() {
  const navigate = useAppStore((s) => s.navigate);
  const { data: profile } = useProfile();
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDateStr(
      now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <AppBar showBack={false} />
      <main className="pt-20 pb-28 px-[var(--spacing-margin-page)] max-w-5xl mx-auto space-y-6">
        {/* Welcome banner */}
        <section className="relative overflow-hidden rounded-xl p-8 bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)] bento-shadow">
          <div className="absolute top-0 right-0 w-64 h-64 -mr-20 -mt-20 bg-[var(--color-primary)] opacity-20 rounded-full blur-3xl" />
          <div className="relative z-10">
            <p className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-widest uppercase opacity-80 mb-2">
              {dateStr}
            </p>
            <h2 className="font-[family-name:var(--font-manrope)] text-[28px] leading-9 font-bold mb-1">
              Welcome back, {profile?.full_name?.split(" ")[0] ?? "Teacher"}!
            </h2>
            <p className="font-[family-name:var(--font-work-sans)] text-[16px] leading-6 opacity-90 max-w-md">
              Your classroom is ready for another day of inspiring minds. Let's make it a great one.
            </p>
          </div>
          <div className="absolute bottom-4 right-8 hidden md:block">
            <span
              className="material-symbols-outlined text-[80px] opacity-20 text-white"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              auto_awesome
            </span>
          </div>
        </section>

        {/* Quick Actions grid */}
        <section className="space-y-4">
          <h3 className="font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold text-[var(--color-on-surface)]">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {ACTIONS.map((a) => (
              <button
                key={a.view}
                onClick={() => navigate(a.view)}
                className="group flex flex-col items-center justify-center p-6 bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)] rounded-xl bento-shadow hover:bg-[var(--color-secondary-fixed)] transition-all cursor-pointer active:scale-95"
              >
                <div className="w-14 h-14 rounded-full bg-[var(--color-primary)] flex items-center justify-center mb-4 text-white shadow-md">
                  <span
                    className="material-symbols-outlined text-3xl"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    {a.icon}
                  </span>
                </div>
                <span className="font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold text-center">
                  {a.label}
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
      <BottomNav />
    </div>
  );
}
