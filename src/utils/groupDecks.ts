import type { DeckCategory, DeckIndex, DeckSummary } from '@/types/deck'

/** A category with the decks that belong to it. */
export interface DeckGroup {
  category: DeckCategory
  decks: DeckSummary[]
}

/**
 * Sorts the decks into their categories for the start page.
 * Categories keep the order of the index, empty ones are left out.
 */
export function groupDecks(index: DeckIndex): DeckGroup[] {
  return index.categories
    .map((category) => ({
      category,
      decks: index.decks.filter((deck) => deck.category === category.id),
    }))
    .filter((group) => group.decks.length > 0)
}
