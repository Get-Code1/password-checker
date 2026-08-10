export default function PasswordDisplay() {
  return (
    <section
      aria-label="Generated password"
      className="rounded-2xl border border-border bg-panel p-4 sm:p-6 shadow-sm"
    >
      <output
        aria-live="polite"
        className="block w-full break-all rounded-lg bg-background px-4 py-4 font-mono text-lg sm:text-2xl tracking-wide"
      >
        Turn on at least one character type to generate a password.
      </output>
      <div className="mt-4 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          disabled
          className="flex-1 rounded-lg bg-accent px-4 py-3 font-medium text-accent-foreground transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Copy
        </button>
        <button
          type="button"
          disabled
          className="flex-1 rounded-lg border border-border px-4 py-3 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Regenerate
        </button>
      </div>
    </section>
  );
}
