"use client";

import { useCallback, useEffect, useState } from "react";
import { useAppStore, hashPin, makeSalt } from "@/lib/store";

export function PinScreen() {
  const { pinHash, pinSalt, setPin, unlock, navigate, resetPin } = useAppStore();
  const isSetup = !pinHash;
  const [pin, setPinLocal] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [stage, setStage] = useState<"enter" | "confirm">("enter");
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const maxLen = 4;

  const removePin = useCallback(() => {
    setPinLocal((p) => p.slice(0, -1));
  }, []);

  const handleComplete = useCallback(
    async (finalPin: string) => {
      if (isSetup) {
        if (stage === "enter") {
          setTimeout(() => {
            setConfirmPin(finalPin);
            setPinLocal("");
            setStage("confirm");
          }, 200);
          return;
        }
        if (finalPin === confirmPin) {
          const salt = makeSalt();
          const hash = await hashPin(finalPin, salt);
          setShowSuccess(true);
          setTimeout(() => setPin(hash, salt), 1200);
        } else {
          setError("PINs do not match. Try again.");
          setTimeout(() => {
            setPinLocal("");
            setConfirmPin("");
            setStage("enter");
          }, 1500);
        }
      } else {
        if (!pinSalt) {
          resetPin();
          return;
        }
        const hash = await hashPin(finalPin, pinSalt);
        if (hash === pinHash) {
          setShowSuccess(true);
          setTimeout(() => unlock(), 800);
        } else {
          setError("Incorrect PIN. Try again.");
          setTimeout(() => setPinLocal(""), 1500);
        }
      }
    },
    [isSetup, stage, confirmPin, pinSalt, pinHash, setPin, unlock, resetPin]
  );

  const addPin = useCallback(
    async (num: string) => {
      setPinLocal((prev) => {
        if (prev.length >= maxLen) return prev;
        const next = prev + num;
        if (next.length === maxLen) {
          void handleComplete(next);
        }
        return next;
      });
    },
    [handleComplete]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setError(null);
  }, [stage]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") addPin(e.key);
      else if (e.key === "Backspace") removePin();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [addPin, removePin]);

  const headerTitle = isSetup
    ? stage === "enter"
      ? "Create your 4-digit security PIN"
      : "Confirm your 4-digit PIN"
    : "Enter your PIN to unlock";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-tertiary-bg)]">
      <header className="pt-12 pb-8 px-[var(--spacing-margin-page)] text-center">
        <h1 className="font-[family-name:var(--font-manrope)] text-[28px] leading-9 font-bold text-[var(--color-primary)] tracking-tight">
          TeachEasy
        </h1>
        <p className="mt-2 font-[family-name:var(--font-work-sans)] text-[14px] leading-5 text-[var(--color-on-surface-variant)]">
          {headerTitle}
        </p>
        {error && (
          <p className="mt-2 font-[family-name:var(--font-work-sans)] text-[13px] text-[var(--color-error)] font-medium">
            {error}
          </p>
        )}
      </header>

      <main className="flex-grow flex flex-col items-center px-[var(--spacing-margin-page)] max-w-md mx-auto w-full">
        <div className="flex gap-6 mb-12">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-4 h-4 rounded-full border-2 transition-all duration-200"
              style={{
                borderColor: i < pin.length ? "transparent" : "var(--color-primary-fixed-dim)",
                backgroundColor: i < pin.length ? "var(--color-primary)" : "transparent",
                transform: i < pin.length ? "scale(1.1)" : "scale(1)",
              }}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 w-full mb-12">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
            <button
              key={n}
              onClick={() => addPin(n)}
              className="flex items-center justify-center aspect-square rounded-xl border border-[var(--color-secondary-container)] bg-[var(--color-surface-container-lowest)] text-[var(--color-primary)] font-[family-name:var(--font-manrope)] text-[24px] leading-8 hover:bg-[var(--color-secondary-container)] active:scale-95 transition-all duration-150"
            >
              {n}
            </button>
          ))}
          <button
            onClick={() => (isSetup ? resetPin() : navigate("pin-setup"))}
            className="flex items-center justify-center aspect-square rounded-xl text-[var(--color-primary)] hover:bg-[var(--color-secondary-container)] active:scale-95 transition-all duration-150"
            aria-label="Menu"
          >
            <span className="material-symbols-outlined text-3xl">{isSetup ? "close" : "help"}</span>
          </button>
          <button
            onClick={() => addPin("0")}
            className="flex items-center justify-center aspect-square rounded-xl border border-[var(--color-secondary-container)] bg-[var(--color-surface-container-lowest)] text-[var(--color-primary)] font-[family-name:var(--font-manrope)] text-[24px] leading-8 hover:bg-[var(--color-secondary-container)] active:scale-95 transition-all duration-150"
          >
            0
          </button>
          <button
            onClick={removePin}
            className="flex items-center justify-center aspect-square rounded-xl text-[var(--color-primary)] hover:bg-[var(--color-secondary-container)] active:scale-95 transition-all duration-150"
            aria-label="Backspace"
          >
            <span className="material-symbols-outlined text-3xl">backspace</span>
          </button>
        </div>

        <div className="mt-auto pb-8 text-center">
          <button
            onClick={resetPin}
            className="text-[var(--color-primary)] font-[family-name:var(--font-work-sans)] text-[12px] font-medium tracking-wider hover:underline decoration-2 underline-offset-4"
          >
            {isSetup ? "START OVER" : "FORGOT PIN? RESET"}
          </button>
        </div>
      </main>

      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-4 bg-[var(--color-on-surface)]/20 backdrop-blur-sm">
          <div className="bg-[var(--color-surface-container-lowest)] w-full max-w-sm rounded-t-xl p-8 shadow-xl">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-[var(--color-secondary-container)] rounded-full flex items-center justify-center mb-6">
                <span
                  className="material-symbols-outlined text-[var(--color-primary)] text-4xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  check_circle
                </span>
              </div>
              <h2 className="font-[family-name:var(--font-manrope)] text-[22px] leading-7 font-semibold text-[var(--color-primary)] mb-2">
                {isSetup ? "PIN Secured" : "Welcome back"}
              </h2>
              <p className="font-[family-name:var(--font-work-sans)] text-[14px] leading-5 text-[var(--color-on-surface-variant)] mb-8">
                {isSetup
                  ? "Your 4-digit security code has been set successfully for TeachEasy."
                  : "Unlocking your workspace..."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
