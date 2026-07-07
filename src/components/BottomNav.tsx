"use client";

import { useAppStore, type View } from "@/lib/store";

type NavItem = {
  view: View;
  label: string;
  icon: string;
  iconFilled?: string;
};

const NAV_ITEMS: NavItem[] = [
  { view: "home", label: "Dashboard", icon: "dashboard" },
  { view: "classrooms", label: "Classes", icon: "school" },
  { view: "homework", label: "Homework", icon: "assignment" },
  { view: "timetable", label: "Schedule", icon: "calendar_today" },
];

export function BottomNav() {
  const view = useAppStore((s) => s.view);
  const navigate = useAppStore((s) => s.navigate);

  // Compute active view (e.g. class-detail should highlight Classes)
  const activeView: View = (() => {
    if (view === "class-detail" || view === "homework-class" || view === "lesson-plan-class" || view === "lesson-plans" || view === "notes" || view === "note-editor") {
      // Map sub-views to a relevant top-level nav
      if (view === "class-detail" || view === "lesson-plans" || view === "lesson-plan-class" || view === "notes" || view === "note-editor") return "classrooms";
      if (view === "homework-class") return "homework";
    }
    return view;
  })();

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 bg-[var(--color-surface)] shadow-[0_-2px_10px_rgba(0,0,0,0.05)] rounded-t-xl">
      {NAV_ITEMS.map((item) => {
        const active = activeView === item.view;
        return (
          <button
            key={item.view}
            onClick={() => navigate(item.view)}
            className={`flex flex-col items-center justify-center transition-all px-4 py-1 rounded-full ${
              active
                ? "bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)]"
                : "text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-high)]"
            }`}
          >
            <span
              className="material-symbols-outlined"
              style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              {item.icon}
            </span>
            <span className="font-[family-name:var(--font-work-sans)] text-[12px] leading-4 font-medium tracking-wider mt-0.5">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
