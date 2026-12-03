import { SECTIONS, type Card, type Deck, type Section, type Term } from '@/types/deck'
import {
  PROGRESS_FORMAT_VERSION,
  type LearnMode,
  type ProgressData,
  type UnitKey,
  type UnitProgress,
} from '@/types/progress'

/** Profile used until real profiles exist. */
export const DEFAULT_PROFILE_ID = 'default'

/** A unit of a run together with its cards. In flashcard mode glossary terms are cards too. */
export interface PlannedUnit {
  key: UnitKey
  cards: Card[]
}

/** Key under which the progress of a unit is stored. */
export function unitKey(key: UnitKey): string {
  return `${key.deckId}/${key.section}/${key.mode}`
}

/** Progress without any units, for a first start. */
export function emptyProgress(profileId = DEFAULT_PROFILE_ID): ProgressData {
  return { version: PROGRESS_FORMAT_VERSION, profileId, units: {} }
}

/** Typed mode only works for cards with accepted inputs. */
export function fitsMode(card: Card, mode: LearnMode): boolean {
  return mode !== 'typed' || card.typedAnswers.length > 0
}

/** Shows a glossary term as a flashcard: the term on the front, the definition on the back. */
export function termToCard(term: Term): Card {
  return {
    id: term.id,
    question: term.term,
    answer: term.definition,
    explanation: '',
    choices: [],
    typedAnswers: [],
    terms: [],
    section: term.section,
  }
}

/**
 * The items of one section in one mode: the fitting cards and, for flashcards
 * only, the terms. Terms have no choices and no typed answers, so they cannot
 * be asked in the other modes.
 */
function itemsOfSection(deck: Deck, section: Card['section'], mode: LearnMode): Card[] {
  const cards = deck.cards.filter((c) => c.section === section && fitsMode(c, mode))
  if (mode !== 'flashcard') return cards
  return [...cards, ...deck.terms.filter((t) => t.section === section).map(termToCard)]
}

/**
 * Splits the decks into units, one per deck and section, in learning order.
 * Items that do not fit the mode are left out, and so are empty units.
 * `sections` limits the plan, e.g. to the basics only.
 */
export function planUnits(
  decks: Deck[],
  mode: LearnMode,
  sections: readonly Section[] = SECTIONS,
): PlannedUnit[] {
  return decks.flatMap((deck) =>
    sections
      .map((section) => ({
        key: { deckId: deck.id, section, mode },
        cards: itemsOfSection(deck, section, mode),
      }))
      .filter((unit) => unit.cards.length > 0),
  )
}

/** Starts a new run with all items open. Earlier completions are kept. */
export function newRun(key: UnitKey, itemIds: string[], completions: string[] = []): UnitProgress {
  const now = new Date().toISOString()
  const { deckId, section, mode } = key
  return {
    deckId,
    section,
    mode,
    open: [...itemIds],
    known: [],
    startedAt: now,
    updatedAt: now,
    completions,
  }
}

/** A unit is finished when nothing is left in the open pile. */
export function isUnitFinished(unit: UnitProgress): boolean {
  return unit.open.length === 0
}

/**
 * Aligns a saved unit with the current deck content:
 * removed items are dropped, new items are added to the open pile.
 */
export function syncWithItems(unit: UnitProgress, itemIds: string[]): UnitProgress {
  const current = new Set(itemIds)
  const known = unit.known.filter((id) => current.has(id))
  const knownSet = new Set(known)
  return { ...unit, known, open: itemIds.filter((id) => !knownSet.has(id)) }
}

/**
 * Continues an unfinished run, or begins the next run when the unit is new
 * or its last run is finished.
 */
export function startUnit(
  saved: UnitProgress | undefined,
  key: UnitKey,
  itemIds: string[],
): UnitProgress {
  if (!saved || isUnitFinished(saved)) return newRun(key, itemIds, saved?.completions)
  return syncWithItems(saved, itemIds)
}

/**
 * Records an answer. A correct item moves to `known`, a wrong one stays open.
 * The answer that empties the open pile completes the run and stores the date.
 * Returns a new unit object.
 */
export function recordAnswer(unit: UnitProgress, itemId: string, correct: boolean): UnitProgress {
  const now = new Date().toISOString()
  if (!unit.open.includes(itemId)) return unit
  if (!correct) return { ...unit, updatedAt: now }
  const open = unit.open.filter((id) => id !== itemId)
  const completions = open.length === 0 ? [...unit.completions, now] : unit.completions
  return { ...unit, open, known: [...unit.known, itemId], completions, updatedAt: now }
}

/**
 * Picks a random open item from all given units. Avoids repeating the
 * previous item right away, unless it is the only one left.
 */
export function pickNext(units: UnitProgress[], previousId?: string): string | undefined {
  const open = units.flatMap((unit) => unit.open)
  const candidates = open.filter((id) => id !== previousId)
  const pool = candidates.length ? candidates : open
  return pool[Math.floor(Math.random() * pool.length)]
}

/** Starts or continues every unit of the plan and returns the updated data. */
export function startRun(data: ProgressData, plan: PlannedUnit[]): ProgressData {
  const units = { ...data.units }
  for (const { key, cards } of plan) {
    const id = unitKey(key)
    units[id] = startUnit(
      units[id],
      key,
      cards.map((c) => c.id),
    )
  }
  return { ...data, units }
}

/** Begins the next run for every unit of the plan, keeping the completions. */
export function restartRun(data: ProgressData, plan: PlannedUnit[]): ProgressData {
  const units = { ...data.units }
  for (const { key, cards } of plan) {
    const id = unitKey(key)
    units[id] = newRun(
      key,
      cards.map((c) => c.id),
      units[id]?.completions,
    )
  }
  return { ...data, units }
}

/** Records an answer in the unit with the given key. */
export function applyAnswer(
  data: ProgressData,
  id: string,
  itemId: string,
  correct: boolean,
): ProgressData {
  const unit = data.units[id]
  if (!unit) return data
  return { ...data, units: { ...data.units, [id]: recordAnswer(unit, itemId, correct) } }
}

/** Checks that saved data has the current format version. */
export function isCurrentProgress(saved: ProgressData | null): saved is ProgressData {
  return saved !== null && saved.version === PROGRESS_FORMAT_VERSION
}
