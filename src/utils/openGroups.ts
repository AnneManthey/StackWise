const KEY = 'stackwise.openGroups'

/** Ids of the deck groups the user left open. Groups start closed. */
export function loadOpenGroups(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []
  } catch {
    // Storage can be blocked or hold junk; the page still works with all groups closed.
    return []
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
