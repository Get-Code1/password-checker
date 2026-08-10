"use client";

import type { GeneratorMode } from "@/types";

interface ModeToggleProps {
  mode: GeneratorMode;
  onChange: (mode: GeneratorMode) => void;
}

const MODES: GeneratorMode[] = ["password", "passphrase"];

export default function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div
      role="tablist"
      aria-label="Generator mode"
      className="inline-flex rounded-lg border border-border bg-background p-1"
    >
      {MODES.map((m) => (
        <button
          key={m}
          type="button"
          role="tab"
          aria-selected={mode === m}
          onClick={() => onChange(m)}
          className={`rounded-md px-4 py-2 text-sm font-medium capitalize transition-colors ${
            mode === m
              ? "bg-accent text-accent-foreground"
              : "text-foreground/70 hover:text-foreground"
          }`}
        >
          {m}
        </button>
      ))}
    </div>
  );
}
