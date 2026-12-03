import type { Section } from '@/types/deck'
import type { LearnMode } from '@/types/progress'

/** Names of the learn modes as shown in the interface. */
export const MODE_LABELS: Record<LearnMode, string> = {
  flashcard: 'Karteikarten',
  multipleChoice: 'Multiple Choice',
  typed: 'Eingabe',
}

/** One line that says what each learn mode does. */
export const MODE_HELP: Record<LearnMode, string> = {
  flashcard: 'Karte umdrehen und selbst bewerten, ob du die Antwort wusstest.',
  multipleChoice: 'Die richtige Antwort aus mehreren Optionen wählen.',
  typed: 'Die Antwort selbst eintippen, zum Beispiel einen Befehl.',
}

/** Names of the deck sections as shown in the interface. */
export const SECTION_LABELS: Record<Section, string> = {
  basics: 'Basics',
  level1: 'Level 1',
  level2: 'Level 2',
  level3: 'Level 3',
}

const DATE_FORMAT = new Intl.DateTimeFormat('de-DE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

/** The day of an ISO date and time in plain words, e.g. 2. Dez. 2026. */
export function formatDate(iso: string): string {
  return DATE_FORMAT.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`))
}

/** "einmal", "2-mal", ... for counting completed runs. */
export function formatTimes(count: number): string {
  return count === 1 ? 'einmal' : `${count}-mal`
}
