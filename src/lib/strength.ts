import { CHARSETS, getCharsetGroups } from "@/lib/generatePassword";
import { isKeyboardAdjacent } from "@/lib/keyboardAdjacency";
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

// Rough pool size to attribute to any character outside the four known
// classes (spaces, accented letters, emoji, other Unicode). Not precise —
// just enough to avoid wildly underestimating a password that uses them.
const OTHER_CHAR_POOL_ESTIMATE = 100;

/** Longest run starting at `start` where each step is the same +1/0/-1 code-point delta ("0000", "abcd", "4321"). */
function arithmeticRunLength(chars: string[], start: number): number {
  if (start + 1 >= chars.length) return 1;
  const step = chars[start + 1].codePointAt(0)! - chars[start].codePointAt(0)!;
  if (step !== 0 && Math.abs(step) !== 1) return 1;
  let length = 1;
  while (
    start + length < chars.length &&
    chars[start + length].codePointAt(0)! - chars[start + length - 1].codePointAt(0)! === step
  ) {
    length++;
  }
  return length;
}

/** Longest run starting at `start` where each consecutive pair sits on physically adjacent keys ("qwerty", "asdfgh"). */
function keyboardRunLength(chars: string[], start: number): number {
  let length = 1;
  while (
    start + length < chars.length &&
    isKeyboardAdjacent(chars[start + length - 1], chars[start + length])
  ) {
    length++;
  }
  return length;
}

/**
 * Discounts predictable runs before they get counted at full weight:
 * repeated characters ("0000"), arithmetic sequences ("abcd", "4321"),
 * and keyboard walks ("qwerty", "1qaz2wsx" — not sequential in
 * code-point terms, only physically adjacent, so `arithmeticRunLength`
 * alone misses these). A run of 3+ (by either rule) collapses to a flat
 * credit of 2 "characters" worth of entropy — enough to reflect "pick
 * the pattern and a start point," since the rest of the run follows for
 * free.
 */
function collapseRuns(chars: string[]): number {
  const RUN_CREDIT = 2;
  let effective = 0;
  let i = 0;
  while (i < chars.length) {
    const runLength = Math.max(arithmeticRunLength(chars, i), keyboardRunLength(chars, i));
    effective += runLength >= 3 ? RUN_CREDIT : runLength;
    i += runLength;
  }
  return effective;
}

/**
 * If the whole string is one short unit repeated (`"abcabcabc"`,
 * `"0000...0"`), knowing the unit makes the rest free — score by the
 * unit's length plus a small credit for the repeat count, instead of the
 * full length. Returns null when the string isn't purely periodic.
 */
function periodicLength(value: string, chars: string[]): number | null {
  for (let period = 1; period <= Math.floor(chars.length / 2); period++) {
    if (chars.length % period !== 0) continue;
    const unit = chars.slice(0, period).join("");
    if (unit.repeat(chars.length / period) === value) {
      return period + Math.log2(chars.length / period);
    }
  }
  return null;
}

/** Effective character count after discounting the predictable-pattern cases above. */
function effectiveLength(value: string, chars: string[]): number {
  return periodicLength(value, chars) ?? collapseRuns(chars);
}

/**
 * Entropy estimate for a user-supplied password. Pool size comes from
 * which character classes the string uses (same union-of-pools method as
 * `passwordEntropyBits`, inferred from the string itself since there are
 * no generator settings to read); length is discounted for the
 * predictable patterns `effectiveLength` catches (repeats, arithmetic
 * runs, keyboard walks, whole-string repetition). Still a rough estimate
 * — it can't tell "correct horse battery staple" from four random words,
 * and doesn't know a string is a specific commonly-breached password
 * (see `lib/commonPasswords.ts` for that, checked separately in the UI),
 * so the UI must caveat it rather than present it as a full audit.
 */
export function estimateEntropyFromString(value: string): number {
  if (!value) return 0;

  const chars = Array.from(value);
  let poolSize = 0;
  if (chars.some((c) => CHARSETS.lowercase.includes(c))) poolSize += CHARSETS.lowercase.length;
  if (chars.some((c) => CHARSETS.uppercase.includes(c))) poolSize += CHARSETS.uppercase.length;
  if (chars.some((c) => CHARSETS.numbers.includes(c))) poolSize += CHARSETS.numbers.length;
  if (chars.some((c) => CHARSETS.symbols.includes(c))) poolSize += CHARSETS.symbols.length;
  if (
    chars.some(
      (c) =>
        !CHARSETS.lowercase.includes(c) &&
        !CHARSETS.uppercase.includes(c) &&
        !CHARSETS.numbers.includes(c) &&
        !CHARSETS.symbols.includes(c)
    )
  ) {
    poolSize += OTHER_CHAR_POOL_ESTIMATE;
  }

  if (poolSize === 0) return 0;
  return effectiveLength(value, chars) * Math.log2(poolSize);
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
