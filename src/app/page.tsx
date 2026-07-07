"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { SchemaSetupGate } from "@/components/SchemaSetupGate";
import { PinScreen } from "@/components/screens/PinScreen";
import { HomeScreen } from "@/components/screens/HomeScreen";
import { ClassroomsScreen, ClassDetailScreen } from "@/components/screens/ClassroomsScreen";
import { HomeworkScreen, HomeworkClassScreen } from "@/components/screens/HomeworkScreen";
import { LessonPlansScreen } from "@/components/screens/LessonPlansScreen";
import { NotesScreen, NoteEditorScreen } from "@/components/screens/NotesScreen";
import { TimetableScreen } from "@/components/screens/TimetableScreen";
import { ProfileScreen } from "@/components/screens/ProfileScreen";

function AppInner() {
  const view = useAppStore((s) => s.view);
  const unlocked = useAppStore((s) => s.unlocked);
  const pinHash = useAppStore((s) => s.pinHash);

  // Re-route to pin-setup if no PIN exists yet (e.g. fresh load)
  // re-route to pin-unlock if PIN exists but not unlocked
  const effectiveView =
    !pinHash ? "pin-setup" : !unlocked ? "pin-unlock" : view;

  if (effectiveView === "pin-setup" || effectiveView === "pin-unlock") {
    return <PinScreen />;
  }

  switch (effectiveView) {
    case "home":
      return <HomeScreen />;
    case "classrooms":
      return <ClassroomsScreen />;
    case "class-detail":
      return <ClassDetailScreen />;
    case "homework":
      return <HomeworkScreen />;
    case "homework-class":
      return <HomeworkClassScreen />;
    case "lesson-plans":
      return <LessonPlansScreen />;
    case "notes":
      return <NotesScreen />;
    case "note-editor":
      return <NoteEditorScreen />;
    case "timetable":
      return <TimetableScreen />;
    case "profile":
      return <ProfileScreen />;
    default:
      return <HomeScreen />;
  }
}

export default function Page() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  // Prevent hydration mismatch: only render after mount on client
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-tertiary-bg)]">
        <div className="w-12 h-12 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SchemaSetupGate>
        <AppInner />
      </SchemaSetupGate>
    </QueryClientProvider>
  );
}
