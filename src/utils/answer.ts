/** Characters around which spaces carry no meaning in CSS, HTML or the commands asked here. */
const LOOSE_SPACING = /\s*([:;,(){}<>=])\s*/g

/**
 * Normalizes typed input so small differences don't count as wrong:
 * case, surrounding and repeated spaces, single vs. double quotes, spaces
 * around punctuation such as `:` and `;`, a semicolon at the very end and a
 * leading `sudo`, which does not change what a command does for the question.
 */
export function normalizeAnswer(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/'/g, '"')
    .toLowerCase()
    .replace(LOOSE_SPACING, '$1')
    .replace(/;$/, '')
    .replace(/^sudo /, '')
}

/** Checks whether the input matches one of the accepted answers. */
export function isAcceptedAnswer(input: string, accepted: readonly string[]): boolean {
  const normalized = normalizeAnswer(input)
  return accepted.some((answer) => normalizeAnswer(answer) === normalized)
}
