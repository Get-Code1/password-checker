import {
  DEFAULT_PASSPHRASE_OPTIONS,
  DEFAULT_PASSWORD_OPTIONS,
  type GeneratorMode,
  type PassphraseOptions,
  type PasswordOptions,
} from "@/types";

export const SETTINGS_KEY = "pwgen:settings:v1";
export const HISTORY_ENABLED_KEY = "pwgen:historyEnabled:v1";
export const HISTORY_KEY = "pwgen:history:v1";

export const HISTORY_LIMIT = 10;

export interface StoredSettings {
  mode: GeneratorMode;
  passwordOptions: PasswordOptions;
  passphraseOptions: PassphraseOptions;
}

export const DEFAULT_SETTINGS: StoredSettings = {
  mode: "password",
  passwordOptions: DEFAULT_PASSWORD_OPTIONS,
  passphraseOptions: DEFAULT_PASSPHRASE_OPTIONS,
};

/** Merges parsed JSON with defaults field-by-field, tolerant of missing/extra keys. */
export function parseStoredSettings(raw: unknown): StoredSettings {
  if (typeof raw !== "object" || raw === null) return DEFAULT_SETTINGS;
  const r = raw as Partial<StoredSettings>;
  const mode: GeneratorMode =
    r.mode === "passphrase" || r.mode === "check" ? r.mode : "password";
  return {
    mode,
    passwordOptions: { ...DEFAULT_PASSWORD_OPTIONS, ...r.passwordOptions },
    passphraseOptions: { ...DEFAULT_PASSPHRASE_OPTIONS, ...r.passphraseOptions },
  };
}

export function parseHistoryEnabled(raw: unknown): boolean {
  return raw === true;
}

export interface HistoryEntry {
  id: string;
  value: string;
  createdAt: number;
  entropyBits: number;
}

function isHistoryEntry(entry: unknown): entry is HistoryEntry {
  if (typeof entry !== "object" || entry === null) return false;
  const e = entry as Partial<HistoryEntry>;
  return (
    typeof e.id === "string" &&
    typeof e.value === "string" &&
    typeof e.createdAt === "number" &&
    typeof e.entropyBits === "number"
  );
}

export function parseHistory(raw: unknown): HistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isHistoryEntry).slice(0, HISTORY_LIMIT);
}
