"use client";

import type { Capitalization, PassphraseOptions as PassphraseOptionsState } from "@/types";

interface PassphraseOptionsProps {
  options: PassphraseOptionsState;
  onChange: (next: PassphraseOptionsState) => void;
}

const SEPARATORS: Array<{ value: string; label: string }> = [
  { value: "-", label: "Hyphen (-)" },
  { value: " ", label: "Space" },
  { value: "_", label: "Underscore (_)" },
  { value: ".", label: "Period (.)" },
  { value: "", label: "None" },
];

const CAPITALIZATIONS: Array<{ value: Capitalization; label: string }> = [
  { value: "none", label: "none (lowercase)" },
  { value: "capitalize", label: "Capitalize Each Word" },
  { value: "upper", label: "UPPERCASE" },
];

export default function PassphraseOptions({ options, onChange }: PassphraseOptionsProps) {
  const set = <K extends keyof PassphraseOptionsState>(
    key: K,
    value: PassphraseOptionsState[K]
  ) => {
    onChange({ ...options, [key]: value });
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="flex items-center justify-between text-sm font-medium">
          <label htmlFor="word-count">Number of words</label>
          <span aria-hidden="true">{options.wordCount}</span>
        </div>
        <input
          id="word-count"
          type="range"
          min={3}
          max={10}
          value={options.wordCount}
          onChange={(e) => set("wordCount", Number(e.target.value))}
          className="mt-2 w-full accent-accent"
        />
      </div>

      <div>
        <label htmlFor="separator" className="text-sm font-medium">
          Separator
        </label>
        <select
          id="separator"
          value={options.separator}
          onChange={(e) => set("separator", e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
        >
          {SEPARATORS.map((s) => (
            <option key={s.label} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="text-sm font-medium">Capitalization</legend>
        <div className="mt-2 flex flex-col gap-2 text-sm">
          {CAPITALIZATIONS.map((c) => (
            <label key={c.value} className="flex items-center gap-2">
              <input
                type="radio"
                name="capitalization"
                checked={options.capitalization === c.value}
                onChange={() => set("capitalization", c.value)}
                className="h-4 w-4 accent-accent"
              />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-2 border-t border-border pt-4 text-sm">
        <input
          type="checkbox"
          checked={options.trailingNumber}
          onChange={(e) => set("trailingNumber", e.target.checked)}
          className="h-4 w-4 accent-accent"
        />
        Add a trailing 2-digit number
      </label>
    </div>
  );
}
