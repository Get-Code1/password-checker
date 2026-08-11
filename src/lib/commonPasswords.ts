/**
 * A hand-compiled list of widely-known common/breached passwords — the
 * kind that show up near the top of essentially every published "most
 * common passwords" report (RockYou-derived lists, annual worst-password
 * roundups, etc.). This is deliberately small and high-confidence rather
 * than a reproduction of any single ranked dataset: pure digit/keyboard
 * patterns ("123456", "qwerty") are already caught by the pattern
 * detection in `lib/strength.ts`, so this list exists to catch the words
 * and names that pattern detection can't — the actual gap called out in
 * the strength-meter caveat.
 *
 * Lowercase only; matching in `isCommonPassword` is case-insensitive and
 * also checks with trailing digits stripped (catches "password1",
 * "dragon123", etc.).
 */
export const COMMON_PASSWORDS: ReadonlySet<string> = new Set([
  // Classic top-of-every-list entries
  "password",
  "letmein",
  "dragon",
  "monkey",
  "football",
  "baseball",
  "basketball",
  "master",
  "shadow",
  "superman",
  "batman",
  "trustno1",
  "iloveyou",
  "princess",
  "sunshine",
  "ninja",
  "welcome",
  "starwars",
  "whatever",
  "freedom",
  "hello",
  "secret",

  // Common first names used as passwords
  "jennifer",
  "michael",
  "jordan",
  "hunter",
  "chelsea",
  "charlie",
  "robert",
  "thomas",
  "daniel",
  "george",
  "joshua",
  "andrew",
  "matthew",
  "amanda",
  "ashley",
  "jessica",
  "michelle",
  "nicole",
  "taylor",

  // Common words/hobbies
  "summer",
  "cheese",
  "ginger",
  "pepper",
  "tigger",
  "harley",
  "mustang",
  "yankees",
  "dallas",
  "austin",
  "hockey",
  "soccer",
  "access",
  "killer",
  "buster",
  "ranger",
  "thunder",
  "matrix",
  "computer",
  "monitor",

  // Generic/admin defaults
  "admin",
  "login",
  "guest",
  "changeme",
  "temp",
  "test",
  "demo",
  "sample",
  "default",
  "root",
  "user",

  // Word/name + trailing digits (also caught by the trailing-digit strip,
  // listed explicitly for the exact-match fast path)
  "password1",
  "password123",
  "qwerty123",
  "abc123",
  "welcome1",
  "dragon123",
  "monkey123",
  "sunshine1",
  "princess1",
  "letmein1",
  "iloveyou1",
]);

/**
 * True if `value` matches a known common password exactly (case-
 * insensitive) or after stripping trailing digits — catching the very
 * common "word + a few numbers" pattern (e.g. "dragon99").
 */
export function isCommonPassword(value: string): boolean {
  const lower = value.toLowerCase();
  if (COMMON_PASSWORDS.has(lower)) return true;

  const withoutTrailingDigits = lower.replace(/\d+$/, "");
  return withoutTrailingDigits.length >= 3 && COMMON_PASSWORDS.has(withoutTrailingDigits);
}
