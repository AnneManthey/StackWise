import type { Section } from '@/types/deck'

/** Current version of the stored progress format. */
export const PROGRESS_FORMAT_VERSION = 2

/** All learn modes, in the order they are offered. */
export const LEARN_MODES = ['flashcard', 'multipleChoice', 'typed'] as const

/** How an item is asked during a run. */
export type LearnMode = (typeof LEARN_MODES)[number]

/** Identifies one unit of progress: a section of a deck in one learn mode. */
export interface UnitKey {
  deckId: string
  section: Section
  mode: LearnMode
}

/**
 * Progress of one unit. Items are card or term ids.
 * Wrong answers stay in `open`, correct ones move to `known`.
 * A unit is finished when `open` is empty. Starting it again begins
 * the next run, while `completions` keeps the earlier ones.
 */
export interface UnitProgress extends UnitKey {
  open: string[]
  known: string[]
  /** Start of the current run (ISO date and time). */
  startedAt: string
  updatedAt: string
  /** Moments at which a run of this unit was completed (ISO date and time). */
  completions: string[]
}

/** All saved progress of one profile, one entry per unit. */
export interface ProgressData {
  version: number
  /** Profile the progress belongs to. Only one for now, prepared for later. */
  profileId: string
  /** Units by key, see `unitKey()` in services/session.ts. */
  units: Record<string, UnitProgress>
}
