"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";
import { useProfile, useUpsertProfile } from "@/lib/queries";
import { AppBar } from "@/components/AppBar";
import { BottomNav } from "@/components/BottomNav";

export function ProfileScreen() {
  const { resetPin, lock } = useAppStore();
  const { data: profile, isLoading } = useProfile();
  const upsert = useUpsertProfile();

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [school, setSchool] = useState("");

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name ?? "");
      setMobile(profile.mobile ?? "");
      setSchool(profile.school ?? "");
    }
  }, [profile]);

  async function save() {
    await upsert.mutateAsync({
      id: profile?.id,
      full_name: fullName.trim() || null,
      mobile: mobile.trim() || null,
      school: school.trim() || null,
    });
  }

  async function deleteProfile() {
    if (!profile) return;
    if (!confirm("Delete your profile? This cannot be undone.")) return;
    // Just clear local fields and remove the row
    const { supabase } = await import("@/lib/supabase");
    await supabase.from("profile").delete().eq("id", profile.id);
    setFullName("");
    setMobile("");
    setSchool("");
    // Refetch
    window.location.reload();
  }

  return (
    <div className="min-h-screen bg-[var(--color-tertiary-bg)]">
      <AppBar title="Profile" />
      <main className="pt-20 pb-28 px-[var(--spacing-margin-page)] max-w-3xl mx-auto w-full">
        <div className="mb-6">
          <h1 className="font-[family-name:var(--font-manrope)] text-[28px] leading-9 font-bold text-[var(--color-on-surface)]">
            Complete Your Profile
          </h1>
          <p className="font-[family-name:var(--font-work-sans)] text-[14px] leading-5 text-[var(--color-on-surface-variant)] mt-2">
            Please provide your details to personalize your experience.
          </p>
        </div>

        <div className="bg-[var(--color-surface)]/80 backdrop-blur-md rounded-xl p-6 border border-[var(--color-outline-variant)] shadow-sm relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-[var(--color-secondary-container)] rounded-full opacity-50 blur-2xl pointer-events-none" />
          {isLoading ? (
            <p className="text-center py-8 text-[var(--color-on-surface-variant)]">Loading...</p>
          ) : (
            <div className="space-y-4 relative z-10">
              {/* Full Name */}
              <FloatingInput
                id="fullName"
                label="Full Name"
                value={fullName}
                onChange={setFullName}
              />
              {/* Mobile */}
              <FloatingInput
                id="mobileNo"
                label="Mobile No."
                value={mobile}
                onChange={setMobile}
                type="tel"
              />
              {/* School */}
              <FloatingInput
                id="schoolName"
                label="School Name"
                value={school}
                onChange={setSchool}
              />
              <div className="pt-2">
                <button
                  onClick={save}
                  disabled={upsert.isPending}
                  className="w-full bg-[var(--color-primary)] text-[var(--color-on-primary)] font-[family-name:var(--font-manrope)] text-[18px] leading-6 font-semibold py-3 rounded-lg hover:bg-[var(--color-on-primary-fixed-variant)] transition-colors active:scale-[0.98] duration-150 shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                    save
                  </span>
                  Save Profile
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Danger zone */}
        <div className="mt-6 bg-[var(--color-error-container)]/30 border border-[var(--color-error)]/30 rounded-xl p-4">
          <h3 className="font-[family-name:var(--font-manrope)] text-[16px] font-semibold text-[var(--color-error)] mb-2">
            Danger Zone
          </h3>
          <p className="font-[family-name:var(--font-work-sans)] text-[13px] text-[var(--color-on-surface-variant)] mb-3">
            Reset PIN or sign out of TeachEasy on this device.
          </p>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={lock}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--color-surface-container-highest)] text-[var(--color-primary)] rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:bg-[var(--color-secondary-container)] active:scale-95"
            >
              <span className="material-symbols-outlined text-base">lock</span>
              Lock App
            </button>
            <button
              onClick={resetPin}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--color-error-container)] text-[var(--color-on-error-container)] rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider active:scale-95"
            >
              <span className="material-symbols-outlined text-base">key_off</span>
              Reset PIN
            </button>
            {profile && (
              <button
                onClick={deleteProfile}
                className="flex items-center gap-2 px-4 py-2 bg-[var(--color-error)] text-[var(--color-on-error)] rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider active:scale-95"
              >
                <span className="material-symbols-outlined text-base">delete</span>
                Delete Profile
              </button>
            )}
          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}

function FloatingInput({
  id,
  label,
  value,
  onChange,
  type = "text",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div className="relative group">
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder=" "
        className="peer w-full bg-transparent border-b-2 border-[var(--color-outline-variant)] focus:border-[var(--color-primary)] text-[var(--color-on-surface)] font-[family-name:var(--font-work-sans)] text-[16px] leading-6 pt-6 pb-2 focus:outline-none transition-colors"
      />
      <label
        htmlFor={id}
        className={`absolute left-0 font-[family-name:var(--font-work-sans)] transition-all pointer-events-none ${
          value
            ? "top-0 text-[12px] font-medium tracking-wider text-[var(--color-primary)]"
            : "top-4 text-[14px] text-[var(--color-on-surface-variant)]"
        } peer-focus:top-0 peer-focus:text-[12px] peer-focus:font-medium peer-focus:tracking-wider peer-focus:text-[var(--color-primary)] peer-focus:text-[14px]`}
        style={value ? {} : undefined}
      >
        {label}
      </label>
    </div>
  );
}
