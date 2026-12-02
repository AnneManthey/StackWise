import type { DeckIndex, DeckSummary } from '@/types/deck'
import { LEARN_MODES, type LearnMode } from '@/types/progress'

/** What the learner chose on the start page. */
export interface LearnSelection {
  decks: DeckSummary[]
  mode: LearnMode
}

/** Turns the choice into route query parameters, so a reload keeps it. */
export function buildLearnQuery(deckIds: string[], mode: LearnMode): Record<string, string> {
  return { decks: deckIds.join(','), mode }
}

/**
 * Reads the choice from route query parameters.
 * Unknown deck ids are ignored. Returns null if no deck or no valid mode is left.
 */
export function parseLearnQuery(
  query: Record<string, unknown>,
  index: DeckIndex,
): LearnSelection | null {
  const mode = LEARN_MODES.find((m) => m === query.mode)
  const wanted = typeof query.decks === 'string' ? query.decks.split(',') : []
  const decks = index.decks.filter((deck) => wanted.includes(deck.id))
  return mode && decks.length > 0 ? { decks, mode } : null
}
