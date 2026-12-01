/**
 * Normalizes typed input so small differences don't count as wrong:
 * case, surrounding and repeated spaces, and single vs. double quotes.
 */
export function normalizeAnswer(input: string): string {
  return input.trim().replace(/\s+/g, ' ').replace(/'/g, '"').toLowerCase()
}

/** Checks whether the input matches one of the accepted answers. */
export function isAcceptedAnswer(input: string, accepted: readonly string[]): boolean {
  const normalized = normalizeAnswer(input)
  return accepted.some((answer) => normalizeAnswer(answer) === normalized)
}
