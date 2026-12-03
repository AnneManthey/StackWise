/** Current version of the deck file format. Bump it on breaking changes. */
export const DECK_FORMAT_VERSION = 2

/** Current version of the deck index format (decks/index.json). */
export const INDEX_FORMAT_VERSION = 2

/** Sections of a deck, ordered from the first to learn to the last. */
export const SECTIONS = ['basics', 'level1', 'level2', 'level3'] as const

/**
 * Part of a deck. Basics give an overview, levels 1 to 3 build on each other.
 * A deck only contains the sections it needs.
 */
export type Section = (typeof SECTIONS)[number]

/**
 * A question that can be shown as flashcard, multiple choice
 * or typed answer, depending on which fields are filled.
 */
export interface Card {
  /** Stable id, used to store learning progress. Never change it. */
  id: string
  question: string
  /** Short answer, used for flashcards and as the correct choice. */
  answer: string
  /** Background on why the answer is correct. */
  explanation: string
  /** Wrong answers for multiple choice. */
  choices: string[]
  /** Accepted inputs for typed answers. Empty if not a typed question. */
  typedAnswers: string[]
  /** Ids of related terms in the same deck. */
  terms: string[]
  section: Section
}

/** A glossary entry, shown as flashcard: term on the front, definition on the back. */
export interface Term {
  id: string
  term: string
  definition: string
  section: Section
}

/** A topic with its cards and terms, loaded from one JSON file. */
export interface Deck {
  version: number
  id: string
  title: string
  description: string
  /** Language of the content as BCP 47 code, e.g. "de" or "en". */
  language: string
  /** Date of the last content review (YYYY-MM-DD). */
  reviewedAt?: string
  cards: Card[]
  terms: Term[]
}

/** Short info about a deck, listed in decks/index.json. */
export interface DeckSummary {
  id: string
  title: string
  description: string
  /** Path to the deck file, relative to the decks folder. */
  file: string
  /** Id of the category the deck belongs to, as listed in the index. */
  category: string
}

/** A group of decks on the start page, e.g. "My stack". */
export interface DeckCategory {
  id: string
  title: string
}

/** Content of decks/index.json. */
export interface DeckIndex {
  version: number
  /** The groups of the start page, in display order. */
  categories: DeckCategory[]
  decks: DeckSummary[]
}
