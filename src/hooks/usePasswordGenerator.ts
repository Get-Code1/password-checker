"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { generatePassword, PasswordGenerationError } from "@/lib/generatePassword";
import { generatePassphrase } from "@/lib/generatePassphrase";
import {
  DEFAULT_PASSPHRASE_OPTIONS,
  DEFAULT_PASSWORD_OPTIONS,
  type GeneratorMode,
  type PassphraseOptions,
  type PasswordOptions,
} from "@/types";

export function usePasswordGenerator() {
  const [mode, setMode] = useState<GeneratorMode>("password");
  const [passwordOptions, setPasswordOptions] = useState<PasswordOptions>(DEFAULT_PASSWORD_OPTIONS);
  const [passphraseOptions, setPassphraseOptions] = useState<PassphraseOptions>(
    DEFAULT_PASSPHRASE_OPTIONS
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
    if (!mounted) return { value: "", error: null as string | null };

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
    if (mode === "passphrase") {
      setPassphraseOptions((prev) => ({ ...prev }));
    } else {
      setPasswordOptions((prev) => ({ ...prev }));
    }
  }, [mode]);

  return {
    mode,
    setMode,
    passwordOptions,
    setPasswordOptions,
    passphraseOptions,
    setPassphraseOptions,
    value,
    error,
    regenerate,
  };
}
