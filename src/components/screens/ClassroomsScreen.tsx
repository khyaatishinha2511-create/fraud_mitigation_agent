"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import {
  useClassrooms,
  useAddClassroom,
  useUpdateClassroom,
  useDeleteClassroom,
  useStudents,
  useAddStudent,
  useUpdateStudent,
  useDeleteStudent,
} from "@/lib/queries";
import { AppBar } from "@/components/AppBar";
import { BottomNav } from "@/components/BottomNav";
import type { Classroom, Student } from "@/lib/supabase";

export function ClassroomsScreen() {
  const navigate = useAppStore((s) => s.navigate);
  const { data: classrooms, isLoading } = useClassrooms();
  const addClass = useAddClassroom();
  const updateClass = useUpdateClassroom();
  const deleteClass = useDeleteClassroom();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Classroom | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [gradeLabel, setGradeLabel] = useState("");
  const [room, setRoom] = useState("");

  function openAdd() {
    setEditTarget(null);
    setName("");
    setGradeLabel("");
    setRoom("");
    setShowAddModal(true);
  }

  function openEdit(c: Classroom) {
    setEditTarget(c);
    setName(c.name);
    setGradeLabel(c.grade_label ?? "");
    setRoom(c.room ?? "");
    setShowAddModal(true);
  }

  async function handleSave() {
    if (!name.trim()) return;
    if (editTarget) {
      await updateClass.mutateAsync({
        id: editTarget.id,
        name: name.trim(),
        grade_label: gradeLabel.trim() || null,
        room: room.trim() || null,
      });
    } else {
      await addClass.mutateAsync({
        name: name.trim(),
        grade_label: gradeLabel.trim() || null,
        room: room.trim() || null,
      });
    }
    setShowAddModal(false);
  }

  async function handleDelete(c: Classroom) {
    if (!confirm(`Delete classroom "${c.name}"? This also removes its students and homework.`)) return;
    await deleteClass.mutateAsync(c.id);
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-background)]">
        <AppBar title="Classrooms" />
        <main className="pt-20 px-[var(--spacing-margin-page)] text-center text-[var(--color-on-surface-variant)]">
          Loading...
        </main>
      </div>
    );
  }

  const isEmpty = !classrooms || classrooms.length === 0;

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <AppBar title="Classrooms" />
      <main className="pt-20 pb-28 px-[var(--spacing-margin-page)] max-w-5xl mx-auto">
        {isEmpty ? (
          // Empty state
          <section className="flex flex-col items-center justify-center min-h-[530px] text-center space-y-6">
            <div className="w-24 h-24 bg-[var(--color-secondary-container)] rounded-full flex items-center justify-center">
              <span
                className="material-symbols-outlined text-[var(--color-primary)] text-5xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                school
              </span>
            </div>
            <div className="space-y-2">
              <h2 className="font-[family-name:var(--font-manrope)] text-[28px] leading-9 font-bold text-[var(--color-on-surface)]">
                Your classroom is empty
              </h2>
              <p className="font-[family-name:var(--font-work-sans)] text-[14px] leading-5 text-[var(--color-on-surface-variant)] max-w-xs">
                Start organizing your students by creating your first digital classroom.
              </p>
            </div>
            <button
              onClick={openAdd}
              className="bg-[var(--color-primary)] text-[var(--color-on-primary)] px-8 py-3 rounded-xl font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold flex items-center gap-2 active:scale-95 transition-transform shadow-lg shadow-[var(--color-primary)]/20"
            >
              <span className="material-symbols-outlined">add</span>
              Add Class
            </button>
          </section>
        ) : (
          // Class list
          <section>
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-[family-name:var(--font-manrope)] text-[28px] leading-9 font-bold text-[var(--color-on-surface)]">
                Active Classes
              </h2>
              <button
                onClick={openAdd}
                className="bg-[var(--color-primary)] text-[var(--color-on-primary)] px-4 py-2 rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider flex items-center gap-1 active:scale-95"
              >
                <span className="material-symbols-outlined text-base">add</span>
                ADD
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {classrooms.map((c) => (
                <div
                  key={c.id}
                  className="bg-[var(--color-surface-container-lowest)] border border-[#D1FAE5] rounded-xl p-5 flex flex-col justify-between h-40 bento-shadow transition-all hover:-translate-y-0.5"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      {c.grade_label && (
                        <p className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider uppercase mb-1 text-[var(--color-primary)]">
                          {c.grade_label}
                        </p>
                      )}
                      <h3 className="font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold text-[var(--color-on-surface)]">
                        {c.name}
                      </h3>
                      {c.room && (
                        <p className="font-[family-name:var(--font-work-sans)] text-[12px] text-[var(--color-on-surface-variant)] mt-0.5">
                          {c.room}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(c)}
                        className="p-2 text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-high)] rounded-full transition-colors"
                        aria-label="Edit"
                      >
                        <span className="material-symbols-outlined">edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(c)}
                        className="p-2 text-[var(--color-error)] hover:bg-[var(--color-error-container)] rounded-full transition-colors"
                        aria-label="Delete"
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <StudentCount classroomId={c.id} />
                    <button
                      onClick={() => navigate("class-detail", { classroomId: c.id, classroomName: c.name })}
                      className="bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)] px-4 py-2 rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:bg-[var(--color-on-secondary-container)] hover:text-[var(--color-secondary-container)] transition-all active:scale-95"
                    >
                      Open
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Add/Edit Class Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-[100] bg-[var(--color-on-surface)]/40 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddModal(false);
          }}
        >
          <div className="bg-[var(--color-surface-container-lowest)] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-[var(--color-outline-variant)] flex justify-between items-center">
              <h3 className="font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold">
                {editTarget ? "Edit Class" : "Add New Class"}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-full hover:bg-[var(--color-surface-container-high)]"
                aria-label="Close"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="relative h-24 bg-[var(--color-primary)] overflow-hidden">
              <div className="absolute inset-0 flex items-center px-6">
                <span className="text-white font-[family-name:var(--font-manrope)] text-[22px] leading-7 font-semibold">
                  Classroom
                </span>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-on-surface-variant)] px-1">
                  Class Name (e.g. "3 B")
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 rounded-lg border border-[var(--color-outline-variant)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] outline-none font-[family-name:var(--font-work-sans)] text-[14px] bg-[var(--color-surface)]"
                  placeholder="Enter class name and section"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-on-surface-variant)] px-1">
                    Grade Label (optional)
                  </label>
                  <input
                    value={gradeLabel}
                    onChange={(e) => setGradeLabel(e.target.value)}
                    className="w-full p-3 rounded-lg border border-[var(--color-outline-variant)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] outline-none font-[family-name:var(--font-work-sans)] text-[14px] bg-[var(--color-surface)]"
                    placeholder="e.g. Grade 10"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-on-surface-variant)] px-1">
                    Room (optional)
                  </label>
                  <input
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    className="w-full p-3 rounded-lg border border-[var(--color-outline-variant)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] outline-none font-[family-name:var(--font-work-sans)] text-[14px] bg-[var(--color-surface)]"
                    placeholder="e.g. Room 302"
                  />
                </div>
              </div>
            </div>
            <div className="p-6 pt-0 flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-3 rounded-xl border border-[var(--color-primary)] text-[var(--color-primary)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:bg-[var(--color-primary-container)] hover:text-[var(--color-on-primary-container)] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!name.trim() || addClass.isPending || updateClass.isPending}
                className="flex-1 py-3 rounded-xl bg-[var(--color-primary)] text-[var(--color-on-primary)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider shadow-lg shadow-[var(--color-primary)]/20 active:scale-95 transition-transform disabled:opacity-50"
              >
                {editTarget ? "Save Changes" : "Save Class"}
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}

function StudentCount({ classroomId }: { classroomId: string }) {
  const { data: students } = useStudents(classroomId);
  const count = students?.length ?? 0;
  return (
    <span className="font-[family-name:var(--font-work-sans)] text-[14px] leading-5 text-[var(--color-on-surface-variant)]">
      {count} {count === 1 ? "Student" : "Students"}
    </span>
  );
}

// ============ Class Detail (Students inside a class) ============
export function ClassDetailScreen() {
  const { currentClassroomId, currentClassroomName, navigate } = useAppStore();
  const { data: students, isLoading } = useStudents(currentClassroomId);
  const addStudent = useAddStudent();
  const updateStudent = useUpdateStudent();
  const deleteStudent = useDeleteStudent();

  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState("");
  const [editTarget, setEditTarget] = useState<Student | null>(null);

  // form
  const [sName, setSName] = useState("");
  const [sRoll, setSRoll] = useState("");
  const [sContact, setSContact] = useState("");

  if (!currentClassroomId) {
    return (
      <div className="min-h-screen bg-[var(--color-background)]">
        <AppBar title="Classroom" />
        <main className="pt-20 px-[var(--spacing-margin-page)] text-center text-[var(--color-on-surface-variant)]">
          No class selected.
        </main>
      </div>
    );
  }

  function openAddStudent() {
    setEditTarget(null);
    setSName("");
    setSRoll("");
    setSContact("");
    setShowAddModal(true);
  }

  function openEditStudent(s: Student) {
    setEditTarget(s);
    setSName(s.name);
    setSRoll(s.roll_no ?? "");
    setSContact(s.contact ?? "");
    setShowAddModal(true);
  }

  async function saveStudent() {
    if (!sName.trim() || !currentClassroomId) return;
    if (editTarget) {
      await updateStudent.mutateAsync({
        id: editTarget.id,
        classroom_id: currentClassroomId,
        name: sName.trim(),
        roll_no: sRoll.trim() || null,
        contact: sContact.trim() || null,
      });
    } else {
      await addStudent.mutateAsync({
        classroom_id: currentClassroomId,
        name: sName.trim(),
        roll_no: sRoll.trim() || null,
        contact: sContact.trim() || null,
      });
    }
    setShowAddModal(false);
  }

  async function removeStudent(s: Student) {
    if (!confirm(`Delete student "${s.name}"?`)) return;
    await deleteStudent.mutateAsync({ id: s.id, classroom_id: s.classroom_id });
  }

  const filtered = (students ?? []).filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      (s.roll_no ?? "").toLowerCase().includes(q)
    );
  });

  const isEmpty = !isLoading && (!students || students.length === 0);

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <AppBar title={currentClassroomName ?? "Classroom"} />
      <main className="pt-20 pb-28 px-[var(--spacing-margin-page)] max-w-5xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <button onClick={() => navigate("classrooms")} className="p-1" aria-label="Back">
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          <h2 className="font-[family-name:var(--font-manrope)] text-[28px] leading-9 font-bold">
            {currentClassroomName}
          </h2>
        </div>

        {/* Search bar */}
        <div className="relative mb-8">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-outline)]">
            search
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-12 py-4 bg-[var(--color-surface-container-lowest)] border border-[#D1FAE5] rounded-lg focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent font-[family-name:var(--font-work-sans)] text-[14px] outline-none"
            placeholder="Search students by name or roll no..."
          />
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-primary)]"
            aria-label="Filter"
          >
            <span className="material-symbols-outlined">tune</span>
          </button>
        </div>

        {isLoading ? (
          <div className="text-center text-[var(--color-on-surface-variant)] py-12">Loading students...</div>
        ) : isEmpty ? (
          <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-[var(--color-outline-variant)] rounded-2xl bg-[var(--color-surface-container-low)]/30">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
              <span className="material-symbols-outlined text-[var(--color-primary)] text-3xl">
                person_add
              </span>
            </div>
            <h3 className="font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold mb-2">
              No students added yet
            </h3>
            <p className="font-[family-name:var(--font-work-sans)] text-[14px] leading-5 text-[var(--color-on-surface-variant)] mb-6">
              Start building your class roster.
            </p>
            <button
              onClick={openAddStudent}
              className="bg-[var(--color-primary)] text-[var(--color-on-primary)] px-6 py-3 rounded-xl font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider flex items-center gap-2 active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined">add</span>
              Add Student
            </button>
          </div>
        ) : (
          <>
            {/* Add student button */}
            <div className="flex justify-end mb-4">
              <button
                onClick={openAddStudent}
                className="bg-[var(--color-primary)] text-[var(--color-on-primary)] px-6 py-2.5 rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider flex items-center gap-2 active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-base">person_add</span>
                Add Student
              </button>
            </div>

            {/* Student list with Remarks + Fees status */}
            <div className="space-y-4">
              {filtered.map((s) => (
                <StudentRow
                  key={s.id}
                  student={s}
                  onEdit={() => openEditStudent(s)}
                  onDelete={() => removeStudent(s)}
                />
              ))}
              {filtered.length === 0 && (
                <p className="text-center text-[var(--color-on-surface-variant)] py-8">
                  No students match "{search}"
                </p>
              )}
            </div>
          </>
        )}
      </main>

      {/* Add/Edit Student Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-[100] bg-[var(--color-on-surface)]/40 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddModal(false);
          }}
        >
          <div className="bg-[var(--color-surface-container-lowest)] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-[var(--color-outline-variant)] flex justify-between items-center">
              <h3 className="font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold">
                {editTarget ? "Edit Student" : "Add New Student"}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-full hover:bg-[var(--color-surface-container-high)]"
                aria-label="Close"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="relative h-20 bg-[var(--color-primary)] overflow-hidden">
              <div className="absolute inset-0 flex items-center px-6">
                <span className="text-white font-[family-name:var(--font-manrope)] text-[22px] leading-7 font-semibold">
                  Student Profile
                </span>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-on-surface-variant)] px-1">
                  Student Name
                </label>
                <input
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="w-full p-3 rounded-lg border border-[var(--color-outline-variant)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] outline-none font-[family-name:var(--font-work-sans)] text-[14px] bg-[var(--color-surface)]"
                  placeholder="Enter full name"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-on-surface-variant)] px-1">
                    Roll No. (optional)
                  </label>
                  <input
                    value={sRoll}
                    onChange={(e) => setSRoll(e.target.value)}
                    className="w-full p-3 rounded-lg border border-[var(--color-outline-variant)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] outline-none font-[family-name:var(--font-work-sans)] text-[14px] bg-[var(--color-surface)]"
                    placeholder="e.g. 101"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-on-surface-variant)] px-1">
                    Class/Section
                  </label>
                  <input
                    value={currentClassroomName ?? ""}
                    disabled
                    className="w-full p-3 rounded-lg border border-[var(--color-outline-variant)] outline-none font-[family-name:var(--font-work-sans)] text-[14px] bg-[var(--color-surface-container-low)] opacity-70"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-on-surface-variant)] px-1">
                  Contact Details
                </label>
                <input
                  value={sContact}
                  onChange={(e) => setSContact(e.target.value)}
                  className="w-full p-3 rounded-lg border border-[var(--color-outline-variant)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] outline-none font-[family-name:var(--font-work-sans)] text-[14px] bg-[var(--color-surface)]"
                  placeholder="Parent/Guardian phone number"
                  type="tel"
                />
              </div>
            </div>
            <div className="p-6 pt-0 flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-3 rounded-xl border border-[var(--color-primary)] text-[var(--color-primary)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:bg-[var(--color-primary-container)] hover:text-[var(--color-on-primary-container)] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveStudent}
                disabled={!sName.trim() || addStudent.isPending || updateStudent.isPending}
                className="flex-1 py-3 rounded-xl bg-[var(--color-primary)] text-[var(--color-on-primary)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider shadow-lg shadow-[var(--color-primary)]/20 active:scale-95 transition-transform disabled:opacity-50"
              >
                {editTarget ? "Save Changes" : "Save Student"}
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}

function StudentRow({
  student,
  onEdit,
  onDelete,
}: {
  student: Student;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const updateStudent = useUpdateStudent();
  const [remarks, setRemarks] = useState(student.remarks ?? "");
  const [fees, setFees] = useState(student.fees_status);
  const [dirty, setDirty] = useState(false);

  // Sync local state when student changes from server
  // (only when not dirty)
  if (!dirty) {
    if (remarks !== (student.remarks ?? "")) setRemarks(student.remarks ?? "");
    if (fees !== student.fees_status) setFees(student.fees_status);
  }

  function markDirty() {
    setDirty(true);
  }

  async function saveRemarks() {
    await updateStudent.mutateAsync({
      id: student.id,
      classroom_id: student.classroom_id,
      remarks,
      fees_status: fees,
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
    <div className="bg-[var(--color-surface-container-lowest)] border border-[#D1FAE5] rounded-xl p-4 shadow-sm flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[var(--color-surface-variant)] flex items-center justify-center text-[var(--color-primary)] font-bold text-xs">
            {initials}
          </div>
          <div>
            <h3 className="font-[family-name:var(--font-work-sans)] text-[16px] leading-6 font-medium">
              {student.name}
            </h3>
            {student.roll_no && (
              <span className="font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider text-[var(--color-on-surface-variant)]">
                Roll No. {student.roll_no}
              </span>
            )}
            {student.contact && (
              <span className="font-[family-name:var(--font-work-sans)] text-[12px] text-[var(--color-on-surface-variant)] block">
                {student.contact}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={onEdit}
            className="p-2 text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-high)] rounded-full transition-colors"
            aria-label="Edit"
          >
            <span className="material-symbols-outlined text-base">edit</span>
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-[var(--color-error)] hover:bg-[var(--color-error-container)] rounded-full transition-colors"
            aria-label="Delete"
          >
            <span className="material-symbols-outlined text-base">delete</span>
          </button>
        </div>
      </div>

      {/* Remarks + Fees status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
        {/* Remarks */}
        <div>
          <label className="font-[family-name:var(--font-work-sans)] text-[11px] font-medium tracking-wider text-[var(--color-on-surface-variant)] uppercase">
            Remarks
          </label>
          <textarea
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value);
              markDirty();
            }}
            rows={2}
            className="mt-1 w-full p-2 bg-[var(--color-surface)] border border-[var(--color-outline-variant)] rounded-lg focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] outline-none font-[family-name:var(--font-work-sans)] text-[14px] resize-none"
            placeholder="Add remarks..."
          />
        </div>

        {/* Fees status segmented control */}
        <div>
          <label className="font-[family-name:var(--font-work-sans)] text-[11px] font-medium tracking-wider text-[var(--color-on-surface-variant)] uppercase">
            Fees Status
          </label>
          <div className="mt-1 flex bg-[var(--color-surface-container-low)] rounded-lg p-1 border border-[var(--color-outline-variant)]">
            {(["Pending", "Submitted", "Late"] as const).map((opt) => {
              const active = fees === opt;
              return (
                <button
                  key={opt}
                  onClick={() => {
                    setFees(opt);
                    markDirty();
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
      </div>

      {dirty && (
        <div className="flex justify-end gap-2">
          <button
            onClick={() => {
              setRemarks(student.remarks ?? "");
              setFees(student.fees_status);
              setDirty(false);
            }}
            className="px-3 py-1 rounded-md text-[var(--color-on-surface-variant)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:bg-[var(--color-surface-container-high)] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={saveRemarks}
            disabled={updateStudent.isPending}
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
