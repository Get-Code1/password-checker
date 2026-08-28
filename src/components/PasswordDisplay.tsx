"use client";

import { useEffect, useRef, useState } from "react";

interface PasswordDisplayProps {
  value: string;
  error: string | null;
  onRegenerate: () => void;
}

export default function PasswordDisplay({ value, error, onRegenerate }: PasswordDisplayProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const disabled = !value;

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access denied or unavailable — nothing more we can do.
    }
  };

  return (
    <section
      aria-label="Generated password"
      className="rounded-2xl border border-border bg-panel p-4 sm:p-6 shadow-sm"
    >
      <output
        aria-live="polite"
        className="block w-full break-all rounded-lg bg-background px-4 py-4 font-mono text-lg sm:text-2xl tracking-wide"
      >
        {error ?? (value || "Generating…")}
      </output>
      <div className="mt-4 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={handleCopy}
          disabled={disabled}
          className="flex-1 rounded-lg bg-accent px-4 py-3 font-medium text-accent-foreground transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
        <button
          type="button"
          onClick={onRegenerate}
          disabled={disabled}
          className="flex-1 rounded-lg border border-border px-4 py-3 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Regenerate
        </button>
      </div>
      {!disabled && (
        <p className="mt-3 text-center text-xs text-foreground/60 sm:text-left">
          Tip: press Space anywhere outside a form field to regenerate.
        </p>
      )}
    </section>
  );
}
