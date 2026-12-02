import { planUnits, unitKey } from '@/services/session'
import { SECTIONS, type Deck } from '@/types/deck'
import { LEARN_MODES, type ProgressData, type UnitKey, type UnitProgress } from '@/types/progress'

/** How far a unit or deck is: nothing done, some done, or everything known. */
export type Status = 'notStarted' | 'inProgress' | 'finished'

/** Progress of one section of a deck in one learn mode. */
export interface UnitOverview {
  key: UnitKey
  total: number
  known: number
  percent: number
  status: Status
  /** Moments at which a run of this unit was completed. */
  completions: string[]
}

/** Progress of a whole deck, summed over all its units. */
export interface DeckOverview {
  id: string
  title: string
  total: number
  known: number
  percent: number
  status: Status
  /** Latest completion of any unit, or null if there is none. */
  lastCompletion: string | null
  units: UnitOverview[]
}

/** Share of known items in whole percent. */
export function percentOf(known: number, total: number): number {
  return total === 0 ? 0 : Math.round((known / total) * 100)
}

/** A run counts as started once an answer was recorded in it, even a wrong one. */
function hasAnswers(unit: UnitProgress): boolean {
  return unit.known.length > 0 || unit.updatedAt !== unit.startedAt
}

/** Everything known is finished, any earlier work or completion is in progress. */
function unitStatus(known: number, total: number, started: boolean): Status {
  if (total > 0 && known === total) return 'finished'
  return started ? 'inProgress' : 'notStarted'
}

/** Compares the saved progress of a unit with the current cards of the deck. */
function overviewOfUnit(key: UnitKey, cardIds: string[], saved?: UnitProgress): UnitOverview {
  const ids = new Set(cardIds)
  const known = saved ? saved.known.filter((id) => ids.has(id)).length : 0
  const completions = saved?.completions ?? []
  const started = completions.length > 0 || (saved !== undefined && hasAnswers(saved))
  const total = cardIds.length
  const status = unitStatus(known, total, started)
  return { key, total, known, percent: percentOf(known, total), status, completions }
}

/** Orders units by section, then by learn mode. */
function byLearningOrder(a: UnitOverview, b: UnitOverview): number {
  const section = SECTIONS.indexOf(a.key.section) - SECTIONS.indexOf(b.key.section)
  return section || LEARN_MODES.indexOf(a.key.mode) - LEARN_MODES.indexOf(b.key.mode)
}

/** A deck is finished when all its units are, started when any unit is. */
function deckStatus(units: UnitOverview[]): Status {
  if (units.length > 0 && units.every((u) => u.status === 'finished')) return 'finished'
  return units.some((u) => u.status !== 'notStarted') ? 'inProgress' : 'notStarted'
}

/** The latest of all completion dates in the units, or null. */
function latestCompletion(units: UnitOverview[]): string | null {
  const all = units.flatMap((u) => u.completions).sort()
  return all[all.length - 1] ?? null
}

/** Summarizes the progress of one deck, in every learn mode that has cards. */
export function overviewOfDeck(deck: Deck, data: ProgressData): DeckOverview {
  const units = LEARN_MODES.flatMap((mode) => planUnits([deck], mode))
    .map(({ key, cards }) =>
      overviewOfUnit(
        key,
        cards.map((c) => c.id),
        data.units[unitKey(key)],
      ),
    )
    .sort(byLearningOrder)
  const total = units.reduce((sum, u) => sum + u.total, 0)
  const known = units.reduce((sum, u) => sum + u.known, 0)
  const status = deckStatus(units)
  const lastCompletion = latestCompletion(units)
  return {
    id: deck.id,
    title: deck.title,
    total,
    known,
    percent: percentOf(known, total),
    status,
    lastCompletion,
    units,
  }
}

/** Summarizes the progress of all decks. */
export function overviewOfDecks(decks: Deck[], data: ProgressData): DeckOverview[] {
  return decks.map((deck) => overviewOfDeck(deck, data))
}
