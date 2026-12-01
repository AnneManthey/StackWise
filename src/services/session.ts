import { PROGRESS_FORMAT_VERSION, type LearnMode, type SessionProgress } from '@/types/progress'

/** Profile used until real profiles exist. */
export const DEFAULT_PROFILE_ID = 'default'

/**
 * Creates a new session with all items in the open pile.
 * @param itemIds Card or term ids to learn.
 */
export function createSession(
  deckIds: string[],
  itemIds: string[],
  mode: LearnMode,
): SessionProgress {
  const now = new Date().toISOString()
  return {
    version: PROGRESS_FORMAT_VERSION,
    profileId: DEFAULT_PROFILE_ID,
    deckIds,
    mode,
    open: [...itemIds],
    known: [],
    startedAt: now,
    updatedAt: now,
  }
}

/**
 * Records an answer. Correct items move to `known`,
 * wrong ones stay in `open`. Returns a new session object.
 */
export function recordAnswer(
  session: SessionProgress,
  itemId: string,
  correct: boolean,
): SessionProgress {
  const updated = { ...session, updatedAt: new Date().toISOString() }
  if (!correct) return updated
  return {
    ...updated,
    open: session.open.filter((id) => id !== itemId),
    known: [...session.known, itemId],
  }
}

/**
 * Picks a random open item. Avoids repeating the previous item
 * right away, unless it is the only one left.
 */
export function pickNext(session: SessionProgress, previousId?: string): string | undefined {
  const candidates = session.open.filter((id) => id !== previousId)
  const pool = candidates.length ? candidates : session.open
  return pool[Math.floor(Math.random() * pool.length)]
}

/** A session is finished when nothing is left in the open pile. */
export function isFinished(session: SessionProgress): boolean {
  return session.open.length === 0
}

/** Moves all items back to the open pile, keeping decks and mode. */
export function restartSession(session: SessionProgress): SessionProgress {
  return createSession(session.deckIds, [...session.known, ...session.open], session.mode)
}
