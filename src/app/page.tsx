"use client";

import HistoryPanel from "@/components/HistoryPanel";
import ModeToggle from "@/components/ModeToggle";
import PassphraseOptions from "@/components/PassphraseOptions";
import PasswordDisplay from "@/components/PasswordDisplay";
import PasswordOptions from "@/components/PasswordOptions";
import StrengthMeter from "@/components/StrengthMeter";
import { usePasswordGenerator } from "@/hooks/usePasswordGenerator";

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

        <PasswordDisplay value={value} error={error} onRegenerate={regenerate} />

        <section
          aria-label="Strength meter"
          className="rounded-2xl border border-border bg-panel p-4 sm:p-6 shadow-sm"
        >
          <StrengthMeter
            bits={strength.bits}
            label={strength.label}
            crackTime={strength.crackTime}
            disabled={!!error}
          />
        </section>

        <section
          aria-label="Generator options"
          className="flex flex-col gap-5 rounded-2xl border border-border bg-panel p-4 sm:p-6 shadow-sm"
        >
          <ModeToggle mode={mode} onChange={setMode} />
          {mode === "password" ? (
            <PasswordOptions options={passwordOptions} onChange={setPasswordOptions} />
          ) : (
            <PassphraseOptions options={passphraseOptions} onChange={setPassphraseOptions} />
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
