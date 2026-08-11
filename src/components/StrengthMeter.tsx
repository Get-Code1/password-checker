import { GUESSES_PER_SECOND } from "@/lib/strength";
import type { StrengthLabel } from "@/lib/strength";

interface StrengthMeterProps {
  bits: number;
  label: StrengthLabel;
  crackTime: string;
  disabled: boolean;
  disabledMessage?: string;
  /** Extra caveat line shown under the crack-time estimate, e.g. to flag a rougher methodology. */
  caveat?: string;
  /** Prominent alert shown above the caveat, e.g. an exact hit on the common-password list — independent of what the bits say. */
  warning?: string;
}

const LABEL_COLOR: Record<StrengthLabel, string> = {
  "Very weak": "#dc2626",
  Weak: "#f97316",
  Fair: "#eab308",
  Strong: "#22c55e",
  "Very strong": "#16a34a",
};

// Bar fills fully at/above this many bits — chosen so a strong
// full-charset 16-character password (~100 bits) sits near the top.
const MAX_BITS_FOR_BAR = 120;

export default function StrengthMeter({
  bits,
  label,
  crackTime,
  disabled,
  disabledMessage = "Turn on at least one character type to see a strength estimate.",
  caveat,
  warning,
}: StrengthMeterProps) {
  if (disabled) {
    return (
      <p aria-live="polite" className="text-sm text-foreground/70">
        {disabledMessage}
      </p>
    );
  }

  const percent = Math.min(100, (bits / MAX_BITS_FOR_BAR) * 100);

  return (
    <div aria-live="polite">
      <div className="flex items-center justify-between text-sm font-medium">
        <span>{label}</span>
        <span className="text-foreground/70">{Math.round(bits)} bits</span>
      </div>
      <div
        role="progressbar"
        aria-label="Password strength"
        aria-valuenow={Math.round(bits)}
        aria-valuemin={0}
        aria-valuemax={MAX_BITS_FOR_BAR}
        aria-valuetext={`${label}, ${Math.round(bits)} bits`}
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-background"
      >
        <div
          className="h-full rounded-full transition-[width,background-color]"
          style={{ width: `${percent}%`, backgroundColor: LABEL_COLOR[label] }}
        />
      </div>
      <p className="mt-2 text-xs text-foreground/70">
        Estimated time to crack: {crackTime} (assuming{" "}
        {GUESSES_PER_SECOND.toLocaleString()} guesses/sec, offline attack — a
        stated assumption, not a guarantee)
      </p>
      {warning && (
        <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">{warning}</p>
      )}
      {caveat && <p className="mt-1 text-xs text-foreground/60">{caveat}</p>}
    </div>
  );
}
