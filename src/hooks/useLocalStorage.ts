"use client";

import { useEffect, useState } from "react";

/**
 * Persists a piece of state to localStorage under `key`. State starts at
 * `defaultValue` (matching what `output: 'export'` prerenders on the
 * server, where there is no localStorage) and only picks up the stored
 * value after mount, avoiding a hydration mismatch — the same pattern
 * used for the generated password/passphrase itself.
 */
export function useLocalStorage<T>(
  key: string,
  defaultValue: T,
  deserialize: (raw: unknown) => T = (raw) => raw as T
) {
  const [value, setValue] = useState<T>(defaultValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional client-only load from localStorage; state must start at defaultValue (matching prerendered HTML) and pick up the stored value after mount to avoid a hydration mismatch.
        setValue(deserialize(JSON.parse(raw)));
      }
    } catch {
      // Malformed or inaccessible storage — keep the default.
    }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage unavailable or full — nothing more we can do.
    }
  }, [key, value, hydrated]);

  return [value, setValue, hydrated] as const;
}
