/**
 * Returns a cryptographically secure random integer in [0, maxExclusive)
 * using rejection sampling against crypto.getRandomValues, so the result
 * is uniform with no modulo bias.
 */
export function randomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new RangeError("maxExclusive must be a positive integer");
  }
  if (maxExclusive === 1) return 0;

  const range = 2 ** 32;
  const limit = range - (range % maxExclusive);

  const buffer = new Uint32Array(1);
  let value: number;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);

  return value % maxExclusive;
}

/** Fisher–Yates shuffle using randomInt, does not mutate the input. */
export function secureShuffle<T>(items: readonly T[]): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
