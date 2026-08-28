"use client";

import type { GeneratorMode } from "@/types";

interface ModeToggleProps {
  mode: GeneratorMode;
  onChange: (mode: GeneratorMode) => void;
}

const MODES: Array<{ value: GeneratorMode; label: string }> = [
  { value: "password", label: "Password" },
  { value: "passphrase", label: "Passphrase" },
  { value: "check", label: "Check" },
];

export default function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div
      role="tablist"
      aria-label="Generator mode"
      className="inline-flex rounded-lg border border-border bg-background p-1"
    >
      {MODES.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          role="tab"
          aria-selected={mode === value}
          onClick={() => onChange(value)}
          className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            mode === value
              ? "bg-accent text-accent-foreground"
              : "text-foreground/70 hover:text-foreground"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
