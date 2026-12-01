/** Current version of the stored progress format. */
export const PROGRESS_FORMAT_VERSION = 1

/** How an item is asked during a session. */
export type LearnMode = 'flashcard' | 'multipleChoice' | 'typed' | 'mixed'

/**
 * State of one learning session. Items are card or term ids.
 * Wrong answers stay in `open`, correct ones move to `known`.
 */
export interface SessionProgress {
  version: number
  /** Profile the progress belongs to. Only one for now, prepared for later. */
  profileId: string
  deckIds: string[]
  mode: LearnMode
  open: string[]
  known: string[]
  startedAt: string
  updatedAt: string
}
