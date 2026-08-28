"use client";

import { useState } from "react";

interface CheckPasswordProps {
  value: string;
  onChange: (value: string) => void;
}

export default function CheckPassword({ value, onChange }: CheckPasswordProps) {
  const [show, setShow] = useState(false);

  return (
    <section
      aria-label="Check a password"
      className="rounded-2xl border border-border bg-panel p-4 sm:p-6 shadow-sm"
    >
      <label htmlFor="check-password" className="text-sm font-medium">
        Check a password
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="check-password"
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Type or paste a password to check its strength"
          className="min-w-0 flex-1 rounded-lg border border-border bg-background px-4 py-3 font-mono text-base"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-pressed={show}
          className="shrink-0 rounded-lg border border-border px-4 py-3 text-sm font-medium transition-colors hover:bg-background"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      <p className="mt-3 text-xs text-foreground/60">
        Checked locally in your browser — never sent anywhere, and never
        saved, even if history is on.
      </p>
    </section>
  );
}
