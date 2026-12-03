import { SECTIONS, type DeckIndex, type DeckSummary, type Section } from '@/types/deck'
import { LEARN_MODES, type LearnMode } from '@/types/progress'

/** What the learner chose on the start page. */
export interface LearnSelection {
  decks: DeckSummary[]
  mode: LearnMode
  sections: Section[]
}

/**
 * Turns the choice into route query parameters, so a reload keeps it.
 * "All sections" is the default and stays out of the address to keep it short.
 */
export function buildLearnQuery(
  deckIds: string[],
  mode: LearnMode,
  sections: readonly Section[] = SECTIONS,
): Record<string, string> {
  const query = { decks: deckIds.join(','), mode }
  return sections.length === SECTIONS.length ? query : { ...query, sections: sections.join(',') }
}

/** The sections named in the query in learning order, all of them if none is valid. */
function parseSections(value: unknown): Section[] {
  const wanted = typeof value === 'string' ? value.split(',') : []
  const sections = SECTIONS.filter((section) => wanted.includes(section))
  return sections.length > 0 ? sections : [...SECTIONS]
}

/**
 * Reads the choice from route query parameters.
 * Unknown deck ids and sections are ignored. Returns null if no deck or no valid mode is left.
 */
export function parseLearnQuery(
  query: Record<string, unknown>,
  index: DeckIndex,
): LearnSelection | null {
  const mode = LEARN_MODES.find((m) => m === query.mode)
  const wanted = typeof query.decks === 'string' ? query.decks.split(',') : []
  const decks = index.decks.filter((deck) => wanted.includes(deck.id))
  if (!mode || decks.length === 0) return null
  return { decks, mode, sections: parseSections(query.sections) }
}
