"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";
import { useProfile, useUpsertProfile } from "@/lib/queries";
import { AppBar } from "@/components/AppBar";
import { BottomNav } from "@/components/BottomNav";

export function ProfileScreen() {
  const { resetPin } = useAppStore();
  const { data: profile, isLoading } = useProfile();
  const upsert = useUpsertProfile();

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [school, setSchool] = useState("");

  useEffect(() => {
    if (profile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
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

        {/* Reset PIN */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={resetPin}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--color-surface-container-highest)] text-[var(--color-primary)] rounded-lg font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:bg-[var(--color-secondary-container)] active:scale-95"
          >
            <span className="material-symbols-outlined text-base">key_off</span>
            Reset PIN
          </button>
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
