"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { generatePassword, PasswordGenerationError } from "@/lib/generatePassword";
import { generatePassphrase } from "@/lib/generatePassphrase";
import {
  DEFAULT_SETTINGS,
  HISTORY_ENABLED_KEY,
  HISTORY_KEY,
  HISTORY_LIMIT,
  SETTINGS_KEY,
  parseHistory,
  parseHistoryEnabled,
  parseStoredSettings,
  type HistoryEntry,
  type StoredSettings,
} from "@/lib/storage";
import { computeStrength, passphraseEntropyBits, passwordEntropyBits } from "@/lib/strength";
import type { GeneratorMode, PassphraseOptions, PasswordOptions } from "@/types";

export function usePasswordGenerator() {
  const [settings, setSettings] = useLocalStorage<StoredSettings>(
    SETTINGS_KEY,
    DEFAULT_SETTINGS,
    parseStoredSettings
  );
  const [historyEnabled, setHistoryEnabled] = useLocalStorage<boolean>(
    HISTORY_ENABLED_KEY,
    false,
    parseHistoryEnabled
  );
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>(HISTORY_KEY, [], parseHistory);

  const { mode, passwordOptions, passphraseOptions } = settings;

  const setMode = useCallback(
    (nextMode: GeneratorMode) => setSettings((prev) => ({ ...prev, mode: nextMode })),
    [setSettings]
  );
  const setPasswordOptions = useCallback(
    (next: PasswordOptions) => setSettings((prev) => ({ ...prev, passwordOptions: next })),
    [setSettings]
  );
  const setPassphraseOptions = useCallback(
    (next: PassphraseOptions) => setSettings((prev) => ({ ...prev, passphraseOptions: next })),
    [setSettings]
  );

  // `output: 'export'` prerenders this client component to static HTML at
  // build time. Generation is random by design, so the server-rendered
  // value would never match what the client generates on hydration — a
  // React hydration mismatch. Deferring the first real generation until
  // after mount keeps the prerendered HTML and the first client render
  // identical (both show the empty/placeholder state).
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional client-only mount flag, the standard fix for SSR/prerender hydration mismatches with non-deterministic output.
    setMounted(true);
  }, []);

  // Recomputes whenever the active mode's options object gets a new
  // reference — both on a real option change and on an explicit
  // `regenerate()` call (which spreads the options into a fresh object
  // purely to force a new random draw).
  const { value, error } = useMemo(() => {
    if (!mounted || mode === "check") return { value: "", error: null as string | null };

    if (mode === "passphrase") {
      return { value: generatePassphrase(passphraseOptions), error: null as string | null };
    }

    try {
      return { value: generatePassword(passwordOptions), error: null as string | null };
    } catch (err) {
      return {
        value: "",
        error:
          err instanceof PasswordGenerationError
            ? err.message
            : "Couldn't generate a password with these options.",
      };
    }
  }, [mode, passwordOptions, passphraseOptions, mounted]);

  const regenerate = useCallback(() => {
    setSettings((prev) => {
      if (prev.mode === "check") return prev;
      return {
        ...prev,
        ...(prev.mode === "passphrase"
          ? { passphraseOptions: { ...prev.passphraseOptions } }
          : { passwordOptions: { ...prev.passwordOptions } }),
      };
    });
  }, [setSettings]);

  // Entropy is a pure function of the settings (not the random draw
  // itself), so it's safe to compute during prerender too — no hydration
  // mismatch risk here, unlike `value` above. Not meaningful in "check"
  // mode (there are no generator settings to read) — the page computes a
  // separate string-based estimate for that mode instead.
  const strength = useMemo(() => {
    if (mode === "check") return computeStrength(0);
    const bits =
      mode === "passphrase"
        ? passphraseEntropyBits(passphraseOptions)
        : passwordEntropyBits(passwordOptions);
    return computeStrength(bits);
  }, [mode, passwordOptions, passphraseOptions]);

  // Opt-in: record each newly generated value into history. This is a
  // side effect (persisting to localStorage via setHistory), not a
  // derivable render value, so it belongs in an effect.
  useEffect(() => {
    if (!mounted || !historyEnabled || !value) return;
    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      value,
      createdAt: Date.now(),
      entropyBits: strength.bits,
    };
    setHistory((prev) => [entry, ...prev].slice(0, HISTORY_LIMIT));
  }, [mounted, historyEnabled, value, strength.bits, setHistory]);

  const clearHistory = useCallback(() => setHistory([]), [setHistory]);

  // Space regenerates from anywhere on the page, except while focus is on
  // a form control — there, Space already has its native job (toggling a
  // checkbox, activating a button, adjusting a slider) and shouldn't also
  // trigger a second, surprising regenerate.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space" || error || mode === "check") return;
      const target = document.activeElement;
      const isFormControl =
        target instanceof HTMLElement &&
        ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(target.tagName);
      if (isFormControl) return;
      event.preventDefault();
      regenerate();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [regenerate, error, mode]);

  return {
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
  };
}
