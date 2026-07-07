"use client";

import { useEffect, useRef, useState } from "react";
import { useAppStore } from "@/lib/store";
import {
  useNotes,
  useAddNote,
  useUpdateNote,
  useDeleteNote,
} from "@/lib/queries";
import { AppBar } from "@/components/AppBar";
import { BottomNav } from "@/components/BottomNav";
import type { Note } from "@/lib/supabase";

export function NotesScreen() {
  const navigate = useAppStore((s) => s.navigate);
  const { data: notes, isLoading } = useNotes();
  const addNote = useAddNote();

  async function createNote() {
    const n = await addNote.mutateAsync({ title: "", content: "" });
    navigate("note-editor", { noteId: n.id });
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <AppBar title="Your Notes" />
      <main className="pt-20 pb-28 px-[var(--spacing-margin-page)] max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-[family-name:var(--font-manrope)] text-[22px] leading-7 font-semibold text-[var(--color-primary)]">
              Your Notes
            </h2>
            <p className="font-[family-name:var(--font-work-sans)] text-[14px] leading-5 text-[var(--color-on-surface-variant)]">
              Quick thoughts, reminders, and ideas. Newest first.
            </p>
          </div>
          <button
            onClick={createNote}
            className="bg-[var(--color-primary)] text-[var(--color-on-primary)] px-4 py-2 rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider flex items-center gap-1 active:scale-95"
          >
            <span className="material-symbols-outlined text-base">add</span>
            New Note
          </button>
        </div>

        {isLoading ? (
          <p className="text-center text-[var(--color-on-surface-variant)] py-8">Loading...</p>
        ) : !notes || notes.length === 0 ? (
          <div className="text-center py-16 bg-[var(--color-surface-container-lowest)] rounded-xl border border-[var(--color-outline-variant)]">
            <span className="material-symbols-outlined text-5xl text-[var(--color-outline-variant)]">
              note_alt
            </span>
            <p className="mt-4 font-[family-name:var(--font-work-sans)] text-[14px] text-[var(--color-on-surface-variant)]">
              No notes yet. Tap "New Note" to start writing.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {notes.map((n) => (
              <NoteCard key={n.id} note={n} />
            ))}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
}

function NoteCard({ note }: { note: Note }) {
  const navigate = useAppStore((s) => s.navigate);
  const deleteNote = useDeleteNote();

  async function handleDelete() {
    if (!confirm("Delete this note?")) return;
    await deleteNote.mutateAsync(note.id);
  }

  const date = new Date(note.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const preview = (note.content ?? "").slice(0, 120);

  return (
    <div
      className="bg-[var(--color-surface-container-lowest)] border border-[var(--color-outline-variant)] rounded-xl p-4 shadow-sm cursor-pointer hover:shadow-md transition-all"
      onClick={() => navigate("note-editor", { noteId: note.id })}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-[family-name:var(--font-manrope)] text-[16px] leading-6 font-semibold text-[var(--color-on-surface)] line-clamp-1">
          {note.title || "Untitled"}
        </h3>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDelete();
          }}
          className="p-1 text-[var(--color-error)] hover:bg-[var(--color-error-container)] rounded-full"
          aria-label="Delete"
        >
          <span className="material-symbols-outlined text-base">delete</span>
        </button>
      </div>
      <p className="font-[family-name:var(--font-work-sans)] text-[13px] leading-5 text-[var(--color-on-surface-variant)] line-clamp-3">
        {preview || "Empty note"}
      </p>
      <p className="mt-3 font-[family-name:var(--font-work-sans)] text-[11px] font-medium tracking-wider text-[var(--color-outline)] uppercase">
        {date}
      </p>
    </div>
  );
}

// ============ Note Editor (ruled paper with toolbar) ============
export function NoteEditorScreen() {
  const { currentNoteId, navigate } = useAppStore();
  const { data: notes } = useNotes();
  const updateNote = useUpdateNote();

  const note = notes?.find((n) => n.id === currentNoteId) ?? null;

  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [dirty, setDirty] = useState(false);

  // Reset when switching notes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTitle(note?.title ?? "");
    setContent(note?.content ?? "");
    setDirty(false);
  }, [currentNoteId]);

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Autosave (debounced 1.5s)
  useEffect(() => {
    if (!dirty || !currentNoteId) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      await updateNote.mutateAsync({
        id: currentNoteId,
        title: title || null,
        content: content || null,
      });
      setDirty(false);
    }, 1500);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [title, content, dirty, currentNoteId]);

  if (!currentNoteId || !note) {
    return (
      <div className="min-h-screen bg-[var(--color-background)]">
        <AppBar title="Note" />
        <main className="pt-20 px-[var(--spacing-margin-page)] text-center text-[var(--color-on-surface-variant)]">
          No note selected.
        </main>
      </div>
    );
  }

  function applyFormat(tag: "b" | "i" | "u" | "ul" | "ol") {
    // Simple markdown-style insertion
    const ta = document.getElementById("note-textarea") as HTMLTextAreaElement | null;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const sel = content.slice(start, end) || "text";
    let wrap = "";
    let suffix = "";
    if (tag === "b") wrap = "**";
    else if (tag === "i") wrap = "_";
    else if (tag === "u") wrap = "<u>";
    else if (tag === "ul") {
      wrap = "\n- ";
      suffix = "";
    } else if (tag === "ol") {
      wrap = "\n1. ";
    }
    if (tag === "u") {
      const newText = content.slice(0, start) + "<u>" + sel + "</u>" + content.slice(end);
      setContent(newText);
    } else if (tag === "ul" || tag === "ol") {
      const newText = content.slice(0, start) + wrap + sel + content.slice(end);
      setContent(newText);
    } else {
      const newText = content.slice(0, start) + wrap + sel + wrap + content.slice(end);
      setContent(newText);
    }
    setDirty(true);
  }

  const formattedDate = new Date(note.created_at).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen bg-[var(--color-background)] flex flex-col pt-16 pb-20">
      <AppBar title="Note" />

      <main className="flex-grow px-[var(--spacing-margin-page)] py-4 flex flex-col gap-4 max-w-3xl mx-auto w-full">
        {/* Title + meta */}
        <div className="flex-shrink-0">
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setDirty(true);
            }}
            className="w-full bg-transparent border-none font-[family-name:var(--font-manrope)] text-[22px] leading-7 font-semibold text-[var(--color-on-surface)] placeholder:text-[var(--color-outline)] focus:ring-0 p-0 mb-2 outline-none"
            placeholder="Note Title"
          />
          <div className="flex items-center text-[var(--color-outline)] font-[family-name:var(--font-work-sans)] text-[14px] leading-5">
            <span className="material-symbols-outlined text-[16px] mr-1">folder</span>
            <span>General Notes</span>
            <span className="mx-2">•</span>
            <span>{formattedDate}</span>
            {dirty && (
              <span className="ml-2 text-[var(--color-primary)] text-[12px]">Saving...</span>
            )}
            {!dirty && (
              <span className="ml-2 text-[var(--color-outline)] text-[12px]">Saved</span>
            )}
          </div>
        </div>

        {/* Toolbar */}
        <div className="bg-white border border-[var(--color-outline-variant)] rounded-t-xl p-2 flex items-center space-x-1 overflow-x-auto flex-shrink-0 shadow-sm">
          <button onClick={() => applyFormat("b")} className="p-2 rounded hover:bg-[var(--color-surface-container)] text-[var(--color-on-surface-variant)] transition-colors" aria-label="Bold">
            <span className="material-symbols-outlined">format_bold</span>
          </button>
          <button onClick={() => applyFormat("i")} className="p-2 rounded hover:bg-[var(--color-surface-container)] text-[var(--color-on-surface-variant)] transition-colors" aria-label="Italic">
            <span className="material-symbols-outlined">format_italic</span>
          </button>
          <button onClick={() => applyFormat("u")} className="p-2 rounded hover:bg-[var(--color-surface-container)] text-[var(--color-on-surface-variant)] transition-colors" aria-label="Underline">
            <span className="material-symbols-outlined">format_underlined</span>
          </button>
          <div className="w-px h-6 bg-[var(--color-outline-variant)] mx-2" />
          <button onClick={() => applyFormat("ul")} className="p-2 rounded hover:bg-[var(--color-surface-container)] text-[var(--color-on-surface-variant)] transition-colors" aria-label="Bullet list">
            <span className="material-symbols-outlined">format_list_bulleted</span>
          </button>
          <button onClick={() => applyFormat("ol")} className="p-2 rounded hover:bg-[var(--color-surface-container)] text-[var(--color-on-surface-variant)] transition-colors" aria-label="Numbered list">
            <span className="material-symbols-outlined">format_list_numbered</span>
          </button>
        </div>

        {/* Ruled paper editor */}
        <div className="bg-white border-x border-b border-[var(--color-outline-variant)] rounded-b-xl flex-grow overflow-hidden relative shadow-sm min-h-[60vh]">
          <textarea
            id="note-textarea"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setDirty(true);
            }}
            className="w-full h-full resize-none bg-transparent border-none focus:ring-0 p-4 font-[family-name:var(--font-work-sans)] text-[16px] text-[var(--color-on-surface)] leading-8 ruled-paper absolute inset-0 z-10 outline-none"
            placeholder="Start typing your notes here..."
          />
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => navigate("notes")}
            className="bg-[var(--color-primary)] text-[var(--color-on-primary)] px-6 py-2 rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider active:scale-95"
          >
            Back to Notes
          </button>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
