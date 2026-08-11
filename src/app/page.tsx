"use client";

import { useMemo, useState } from "react";
import CheckPassword from "@/components/CheckPassword";
import HistoryPanel from "@/components/HistoryPanel";
import ModeToggle from "@/components/ModeToggle";
import PassphraseOptions from "@/components/PassphraseOptions";
import PasswordDisplay from "@/components/PasswordDisplay";
import PasswordOptions from "@/components/PasswordOptions";
import StrengthMeter from "@/components/StrengthMeter";
import { usePasswordGenerator } from "@/hooks/usePasswordGenerator";
import { isCommonPassword } from "@/lib/commonPasswords";
import { computeStrength, estimateEntropyFromString } from "@/lib/strength";
import type { GeneratorMode } from "@/types";

export default function Home() {
  const {
    mode,
    setMode,
    passwordOptions,
    setPasswordOptions,
    passphraseOptions,
    setPassphraseOptions,
    value,
    error,
    strength,
    regenerate,
    historyEnabled,
    setHistoryEnabled,
    history,
    clearHistory,
  } = usePasswordGenerator();

  // Deliberately local, non-persisted state: a password someone pastes in
  // to check is very likely a real credential already in use, unlike a
  // freshly generated one — it must never reach localStorage or history.
  // Cleared explicitly on the way out of Check mode (below) rather than
  // relying on unmount, since this state lives in the parent and survives
  // CheckPassword remounting on its own.
  const [checkedValue, setCheckedValue] = useState("");
  const checkedIsCommon = useMemo(() => isCommonPassword(checkedValue), [checkedValue]);
  const checkedStrength = useMemo(() => {
    // A common-password hit overrides the math: charset variety and
    // length don't matter if it's a password attackers already have on
    // a list, so force the meter down instead of letting a "clever"
    // capitalization or trailing digit score it as strong.
    if (checkedIsCommon) return computeStrength(0);
    return computeStrength(estimateEntropyFromString(checkedValue));
  }, [checkedValue, checkedIsCommon]);

  const isCheckMode = mode === "check";

  const handleModeChange = (nextMode: GeneratorMode) => {
    if (mode === "check" && nextMode !== "check") setCheckedValue("");
    setMode(nextMode);
  };

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-8 sm:py-12">
      <main className="flex w-full max-w-2xl flex-col gap-6">
        <header className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Password Generator
          </h1>
          <p className="mt-1 text-sm text-foreground/70">
            Runs entirely in your browser. Nothing you generate here is ever
            sent anywhere.
          </p>
        </header>

        {isCheckMode ? (
          <CheckPassword value={checkedValue} onChange={setCheckedValue} />
        ) : (
          <PasswordDisplay value={value} error={error} onRegenerate={regenerate} />
        )}

        <section
          aria-label="Strength meter"
          className="rounded-2xl border border-border bg-panel p-4 sm:p-6 shadow-sm"
        >
          {isCheckMode ? (
            <StrengthMeter
              bits={checkedStrength.bits}
              label={checkedStrength.label}
              crackTime={checkedStrength.crackTime}
              disabled={!checkedValue}
              disabledMessage="Type or paste a password above to see its strength."
              warning={
                checkedIsCommon
                  ? "This is one of the most commonly used passwords — attackers try lists like this first, no matter what the bits say."
                  : undefined
              }
              caveat="Estimated from character variety, length, and simple repeated/sequential/keyboard-walk patterns — it doesn't check for dictionary words or the full range of commonly breached passwords."
            />
          ) : (
            <StrengthMeter
              bits={strength.bits}
              label={strength.label}
              crackTime={strength.crackTime}
              disabled={!!error}
            />
          )}
        </section>

        <section
          aria-label="Generator options"
          className="flex flex-col gap-5 rounded-2xl border border-border bg-panel p-4 sm:p-6 shadow-sm"
        >
          <ModeToggle mode={mode} onChange={handleModeChange} />
          {mode === "password" && (
            <PasswordOptions options={passwordOptions} onChange={setPasswordOptions} />
          )}
          {mode === "passphrase" && (
            <PassphraseOptions options={passphraseOptions} onChange={setPassphraseOptions} />
          )}
          {isCheckMode && (
            <p className="text-sm text-foreground/70">
              No options here — just paste or type a password above.
            </p>
          )}
        </section>

        <section
          aria-label="History"
          className="rounded-2xl border border-border bg-panel p-4 sm:p-6 shadow-sm"
        >
          <HistoryPanel
            enabled={historyEnabled}
            onToggle={setHistoryEnabled}
            history={history}
            onClear={clearHistory}
          />
        </section>
      </main>
    </div>
  );
}
