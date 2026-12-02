import type { Section } from '@/types/deck'
import type { LearnMode } from '@/types/progress'

/** Names of the learn modes as shown in the interface. */
export const MODE_LABELS: Record<LearnMode, string> = {
  flashcard: 'Flashcards',
  multipleChoice: 'Multiple choice',
  typed: 'Typed answer',
}

/** Names of the deck sections as shown in the interface. */
export const SECTION_LABELS: Record<Section, string> = {
  basics: 'Basics',
  level1: 'Level 1',
  level2: 'Level 2',
  level3: 'Level 3',
}

/** The date part of an ISO date and time, e.g. 2026-12-02. */
export function formatDate(iso: string): string {
  return iso.slice(0, 10)
}
