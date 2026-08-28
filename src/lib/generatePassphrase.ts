import { randomInt } from "@/lib/crypto";
import { WORDS } from "@/lib/wordlist";
import type { Capitalization, PassphraseOptions } from "@/types";

function applyCapitalization(word: string, mode: Capitalization): string {
  switch (mode) {
    case "capitalize":
      return word.charAt(0).toUpperCase() + word.slice(1);
    case "upper":
      return word.toUpperCase();
    default:
      return word;
  }
}

export function generatePassphrase(options: PassphraseOptions): string {
  const words = Array.from({ length: options.wordCount }, () =>
    applyCapitalization(WORDS[randomInt(WORDS.length)], options.capitalization)
  );

  if (options.trailingNumber) {
    words.push(String(randomInt(100)).padStart(2, "0"));
  }

  return words.join(options.separator);
}
