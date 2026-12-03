const KEY = 'stackwise.openGroups'

/**
 * Ids of the deck groups the user left open. Before the first choice (nothing
 * stored) the fallback applies, so a saved "all closed" stays closed.
 */
export function loadOpenGroups(fallback: string[]): string[] {
  try {
    const stored = localStorage.getItem(KEY)
    if (stored === null) return fallback
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : fallback
  } catch {
    // Storage can be blocked or hold junk; the defaults still make the page usable.
    return fallback
  }
}

/** Remembers which groups are open, silently skipped if storage is unavailable. */
export function saveOpenGroups(ids: string[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids))
  } catch {
    // Not remembering the state is better than breaking the start page.
  }
}
