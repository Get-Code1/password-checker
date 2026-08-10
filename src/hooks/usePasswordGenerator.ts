"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { generatePassword, PasswordGenerationError } from "@/lib/generatePassword";
import { DEFAULT_PASSWORD_OPTIONS, type PasswordOptions } from "@/types";

export function usePasswordGenerator() {
  const [options, setOptions] = useState<PasswordOptions>(DEFAULT_PASSWORD_OPTIONS);

  // `output: 'export'` prerenders this client component to static HTML at
  // build time. Generation is random by design, so the server-rendered
  // password would never match what the client generates on hydration —
  // a React hydration mismatch. Deferring the first real generation until
  // after mount keeps the prerendered HTML and the first client render
  // identical (both show the empty/placeholder state).
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional client-only mount flag, the standard fix for SSR/prerender hydration mismatches with non-deterministic output.
    setMounted(true);
  }, []);

  // Recomputes whenever `options` gets a new reference — both on a real
  // option change and on an explicit `regenerate()` call (which spreads
  // `options` into a fresh object purely to force a new random draw).
  const { value, error } = useMemo(() => {
    if (!mounted) return { value: "", error: null as string | null };
    try {
      return { value: generatePassword(options), error: null as string | null };
    } catch (err) {
      return {
        value: "",
        error:
          err instanceof PasswordGenerationError
            ? err.message
            : "Couldn't generate a password with these options.",
      };
    }
  }, [options, mounted]);

  const regenerate = useCallback(() => {
    setOptions((prev) => ({ ...prev }));
  }, []);

  return { options, setOptions, value, error, regenerate };
}
