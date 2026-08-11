import { randomInt, secureShuffle } from "@/lib/crypto";
import type { PasswordOptions } from "@/types";

const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.<>?/~";
const AMBIGUOUS = new Set(["0", "O", "1", "l", "I"]);

/** Shared with lib/strength.ts so it can recognize which classes a checked password uses. */
export const CHARSETS = {
  lowercase: LOWERCASE,
  uppercase: UPPERCASE,
  numbers: NUMBERS,
  symbols: SYMBOLS,
} as const;

export class PasswordGenerationError extends Error {}

function stripAmbiguous(chars: string, excludeAmbiguous: boolean): string[] {
  const list = [...chars];
  return excludeAmbiguous ? list.filter((c) => !AMBIGUOUS.has(c)) : list;
}

/** The active character-set groups for the given toggles, ambiguous chars already excluded. */
export function getCharsetGroups(
  options: Pick<
    PasswordOptions,
    "lowercase" | "uppercase" | "numbers" | "symbols" | "excludeAmbiguous"
  >
): string[][] {
  const groups: string[][] = [];
  if (options.lowercase) groups.push(stripAmbiguous(LOWERCASE, options.excludeAmbiguous));
  if (options.uppercase) groups.push(stripAmbiguous(UPPERCASE, options.excludeAmbiguous));
  if (options.numbers) groups.push(stripAmbiguous(NUMBERS, options.excludeAmbiguous));
  if (options.symbols) groups.push(stripAmbiguous(SYMBOLS, options.excludeAmbiguous));
  return groups.filter((group) => group.length > 0);
}

function removeOne(pool: string[], value: string): string[] {
  const index = pool.indexOf(value);
  if (index === -1) return pool;
  const copy = pool.slice();
  copy.splice(index, 1);
  return copy;
}

export function generatePassword(options: PasswordOptions): string {
  const groups = getCharsetGroups(options);
  if (groups.length === 0) {
    throw new PasswordGenerationError(
      "Turn on at least one character type to generate a password."
    );
  }

  const fullPool = groups.flat();

  if (options.requireEachSelected && options.length < groups.length) {
    throw new PasswordGenerationError(
      `Length must be at least ${groups.length} to include one of each selected character type.`
    );
  }
  if (options.noRepeatCharacters && options.length > fullPool.length) {
    throw new PasswordGenerationError(
      `Can't generate a ${options.length}-character password without repeats — only ${fullPool.length} characters are available.`
    );
  }

  const chars: string[] = [];
  let availablePool = fullPool.slice();

  if (options.requireEachSelected) {
    for (const group of groups) {
      const pick = group[randomInt(group.length)];
      chars.push(pick);
      if (options.noRepeatCharacters) {
        availablePool = removeOne(availablePool, pick);
      }
    }
  }

  while (chars.length < options.length) {
    const pick = availablePool[randomInt(availablePool.length)];
    chars.push(pick);
    if (options.noRepeatCharacters) {
      availablePool = removeOne(availablePool, pick);
    }
  }

  return secureShuffle(chars).join("");
}
