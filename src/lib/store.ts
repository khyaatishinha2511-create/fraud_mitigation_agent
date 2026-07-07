"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type View =
  | "pin-setup"
  | "pin-unlock"
  | "home"
  | "classrooms"
  | "class-detail"
  | "homework"
  | "homework-class"
  | "lesson-plans"
  | "lesson-plan-class"
  | "notes"
  | "note-editor"
  | "timetable"
  | "profile";

type AppState = {
  // PIN state
  pinHash: string | null;     // SHA-256 hash, base64
  pinSalt: string | null;     // random per-device salt
  unlocked: boolean;

  // Navigation
  view: View;
  currentClassroomId: string | null;
  currentClassroomName: string | null;
  currentNoteId: string | null;

  // Actions
  setPin: (hash: string, salt: string) => void;
  unlock: () => void;
  lock: () => void;
  navigate: (view: View, opts?: { classroomId?: string; classroomName?: string; noteId?: string }) => void;
  resetPin: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      pinHash: null,
      pinSalt: null,
      unlocked: false,
      view: "pin-setup",
      currentClassroomId: null,
      currentClassroomName: null,
      currentNoteId: null,

      setPin: (hash, salt) =>
        set({ pinHash: hash, pinSalt: salt, unlocked: true, view: "home" }),

      unlock: () => set({ unlocked: true, view: "home" }),
      lock: () => set({ unlocked: false, view: "pin-unlock" }),

      navigate: (view, opts) =>
        set({
          view,
          currentClassroomId: opts?.classroomId ?? null,
          currentClassroomName: opts?.classroomName ?? null,
          currentNoteId: opts?.noteId ?? null,
        }),

      resetPin: () =>
        set({
          pinHash: null,
          pinSalt: null,
          unlocked: false,
          view: "pin-setup",
          currentClassroomId: null,
          currentClassroomName: null,
        }),
    }),
    {
      name: "teacheasy-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        pinHash: s.pinHash,
        pinSalt: s.pinSalt,
        // Don't persist `unlocked` — require PIN entry on every app open
      }),
    }
  )
);

// ============ PIN hashing with Web Crypto ============
export async function hashPin(pin: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(`${salt}:${pin}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

export function makeSalt(): string {
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return Array.from(arr).map((b) => b.toString(16).padStart(2, "0")).join("");
}
