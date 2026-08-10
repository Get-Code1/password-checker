import { getCharsetGroups } from "@/lib/generatePassword";
import { WORDS } from "@/lib/wordlist";
import type { PassphraseOptions, PasswordOptions } from "@/types";

/**
 * Stated assumption shown in the UI: a fast offline attack against a
 * leaked, weakly-hashed credential. Real attacks vary by orders of
 * magnitude depending on the hash function — this is a deliberately
 * simple, labelled estimate, not a guarantee.
 */
export const GUESSES_PER_SECOND = 1e10;

export type StrengthLabel = "Very weak" | "Weak" | "Fair" | "Strong" | "Very strong";

const LABEL_BANDS: Array<{ maxBits: number; label: StrengthLabel }> = [
  { maxBits: 28, label: "Very weak" },
  { maxBits: 36, label: "Weak" },
  { maxBits: 60, label: "Fair" },
  { maxBits: 80, label: "Strong" },
  { maxBits: Infinity, label: "Very strong" },
];

export function labelForBits(bits: number): StrengthLabel {
  return LABEL_BANDS.find((band) => bits < band.maxBits)!.label;
}

/**
 * Entropy of the password-generation process for the given settings. With
 * "no repeated characters" this is permutation entropy (Σ log2(pool - i)),
 * since sampling without replacement shrinks the space as characters are
 * used — plain length * log2(pool) would overstate it.
 */
export function passwordEntropyBits(options: PasswordOptions): number {
  const pool = getCharsetGroups(options).flat().length;
  if (pool === 0) return 0;

  if (options.noRepeatCharacters) {
    let bits = 0;
    for (let i = 0; i < options.length && i < pool; i++) {
      bits += Math.log2(pool - i);
    }
    return bits;
  }

  return options.length * Math.log2(pool);
}

/**
 * Entropy of the passphrase-generation process. Separator choice and
 * capitalization are structural, not attacker-facing randomness, so they
 * aren't counted.
 */
export function passphraseEntropyBits(options: PassphraseOptions): number {
  let bits = options.wordCount * Math.log2(WORDS.length);
  if (options.trailingNumber) bits += Math.log2(100);
  return bits;
}

function pluralize(value: number, unit: string): string {
  const rounded = value < 10 ? Math.round(value * 10) / 10 : Math.round(value);
  return `${rounded.toLocaleString()} ${unit}${rounded === 1 ? "" : "s"}`;
}

export function humanizeCrackTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds > 1e15) {
    return "longer than the age of the universe";
  }
  if (seconds < 1) return "instantly";

  const MINUTE = 60;
  const HOUR = 3600;
  const DAY = 86400;
  const YEAR = 365.25 * DAY;

  if (seconds < MINUTE) return pluralize(seconds, "second");
  if (seconds < HOUR) return pluralize(seconds / MINUTE, "minute");
  if (seconds < DAY) return pluralize(seconds / HOUR, "hour");
  if (seconds < YEAR) return pluralize(seconds / DAY, "day");

  const years = seconds / YEAR;
  if (years < 1e3) return pluralize(years, "year");

  const scales: Array<[number, string]> = [
    [1e12, "trillion years"],
    [1e9, "billion years"],
    [1e6, "million years"],
    [1e3, "thousand years"],
  ];
  const [scale, unit] = scales.find(([s]) => years >= s)!;
  const value = (years / scale).toLocaleString(undefined, { maximumFractionDigits: 1 });
  return `${value} ${unit}`;
}

export interface Strength {
  bits: number;
  label: StrengthLabel;
  crackTime: string;
}

export function computeStrength(bits: number): Strength {
  const clampedBits = Math.max(0, bits);
  const combinations = Math.pow(2, clampedBits);
  // Average-case guesses to find the right answer is half the space.
  const seconds = combinations / (2 * GUESSES_PER_SECOND);
  return {
    bits: clampedBits,
    label: labelForBits(clampedBits),
    crackTime: humanizeCrackTime(seconds),
  };
}
