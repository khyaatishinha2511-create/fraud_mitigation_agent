"use client";

import { useAppStore } from "@/lib/store";

export function AppBar({ title, showBack = true }: { title?: string; showBack?: boolean }) {
  const navigate = useAppStore((s) => s.navigate);
  const view = useAppStore((s) => s.view);

  return (
    <header className="fixed top-0 w-full z-50 bg-[var(--color-surface)] border-b border-[var(--color-outline-variant)] flex justify-between items-center px-[var(--spacing-margin-page)] h-16">
      <div className="flex items-center gap-3">
        {showBack && view !== "home" ? (
          <button
            onClick={() => navigate("home")}
            className="text-[var(--color-primary)] hover:bg-[var(--color-secondary-container)] active:scale-95 duration-150 transition-colors p-2 rounded-full"
            aria-label="Back"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
        ) : (
          <div className="w-9" />
        )}
        <h1 className="font-[family-name:var(--font-manrope)] text-[22px] leading-7 font-semibold text-[var(--color-primary)] tracking-tight">
          {title ?? "TeachEasy"}
        </h1>
      </div>
      <button
        onClick={() => navigate("profile")}
        className="text-[var(--color-primary)] hover:bg-[var(--color-secondary-container)] active:scale-95 duration-150 transition-colors p-2 rounded-full"
        aria-label="Profile"
      >
        <span className="material-symbols-outlined">account_circle</span>
      </button>
    </header>
  );
}
