/**
 * Compact, hardcoded QWERTY adjacency table (row + column per key, no
 * physical-stagger modelling) used to detect keyboard walks like
 * "qwerty" or "1qaz2wsx" that arithmetic run-detection misses — those
 * characters aren't sequential in code-point terms, only physically
 * adjacent on the keyboard.
 */
const ROWS = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];

// Shifted symbol -> the unshifted character sharing its physical key, so
// "!@#$%" and "1234567890" register as the same walk.
const SHIFTED_KEY: Record<string, string> = {
  "~": "`",
  "!": "1",
  "@": "2",
  "#": "3",
  $: "4",
  "%": "5",
  "^": "6",
  "&": "7",
  "*": "8",
  "(": "9",
  ")": "0",
  _: "-",
  "+": "=",
  "{": "[",
  "}": "]",
  "|": "\\",
  ":": ";",
  '"': "'",
  "<": ",",
  ">": ".",
  "?": "/",
};

interface KeyPosition {
  row: number;
  col: number;
}

const KEY_POSITION = new Map<string, KeyPosition>();
ROWS.forEach((rowChars, row) => {
  [...rowChars].forEach((char, col) => KEY_POSITION.set(char, { row, col }));
});

function keyPosition(char: string): KeyPosition | undefined {
  const normalized = SHIFTED_KEY[char] ?? char.toLowerCase();
  return KEY_POSITION.get(normalized);
}

/** True if `a` and `b` sit on the same key, adjacent keys in a row, or the row above/below (including diagonals). */
export function isKeyboardAdjacent(a: string, b: string): boolean {
  const posA = keyPosition(a);
  const posB = keyPosition(b);
  if (!posA || !posB) return false;
  const rowDiff = Math.abs(posA.row - posB.row);
  const colDiff = Math.abs(posA.col - posB.col);
  return rowDiff <= 1 && colDiff <= 1 && !(rowDiff === 0 && colDiff === 0);
}
