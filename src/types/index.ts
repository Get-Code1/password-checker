export type GeneratorMode = "password" | "passphrase" | "check";

export interface PasswordOptions {
  length: number;
  lowercase: boolean;
  uppercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  requireEachSelected: boolean;
  noRepeatCharacters: boolean;
}

export const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 16,
  lowercase: true,
  uppercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
  requireEachSelected: true,
  noRepeatCharacters: false,
};

export type Capitalization = "none" | "capitalize" | "upper";

export interface PassphraseOptions {
  wordCount: number;
  separator: string;
  capitalization: Capitalization;
  trailingNumber: boolean;
}

export const DEFAULT_PASSPHRASE_OPTIONS: PassphraseOptions = {
  wordCount: 5,
  separator: "-",
  capitalization: "capitalize",
  trailingNumber: false,
};
