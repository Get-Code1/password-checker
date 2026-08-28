"use client";

import type { PasswordOptions as PasswordOptionsState } from "@/types";

interface PasswordOptionsProps {
  options: PasswordOptionsState;
  onChange: (next: PasswordOptionsState) => void;
}

const CHARSETS: Array<{
  key: "lowercase" | "uppercase" | "numbers" | "symbols";
  label: string;
}> = [
  { key: "lowercase", label: "Lowercase (a–z)" },
  { key: "uppercase", label: "Uppercase (A–Z)" },
  { key: "numbers", label: "Numbers (0–9)" },
  { key: "symbols", label: "Symbols (!@#$…)" },
];

export default function PasswordOptions({ options, onChange }: PasswordOptionsProps) {
  const set = <K extends keyof PasswordOptionsState>(
    key: K,
    value: PasswordOptionsState[K]
  ) => {
    onChange({ ...options, [key]: value });
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="flex items-center justify-between text-sm font-medium">
          <label htmlFor="password-length">Length</label>
          <span aria-hidden="true">{options.length}</span>
        </div>
        <input
          id="password-length"
          type="range"
          min={4}
          max={64}
          value={options.length}
          onChange={(e) => set("length", Number(e.target.value))}
          className="mt-2 w-full accent-accent"
        />
      </div>

      <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <legend className="sr-only">Character types</legend>
        {CHARSETS.map(({ key, label }) => (
          <label key={key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={options[key]}
              onChange={(e) => set(key, e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            {label}
          </label>
        ))}
      </fieldset>

      <div className="flex flex-col gap-3 border-t border-border pt-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={options.excludeAmbiguous}
            onChange={(e) => set("excludeAmbiguous", e.target.checked)}
            className="h-4 w-4 accent-accent"
          />
          Exclude ambiguous characters (0/O, 1/l/I)
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={options.requireEachSelected}
            onChange={(e) => set("requireEachSelected", e.target.checked)}
            className="h-4 w-4 accent-accent"
          />
          Require at least one of each selected type
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={options.noRepeatCharacters}
            onChange={(e) => set("noRepeatCharacters", e.target.checked)}
            className="h-4 w-4 accent-accent"
          />
          No repeated characters
        </label>
      </div>
    </div>
  );
}
