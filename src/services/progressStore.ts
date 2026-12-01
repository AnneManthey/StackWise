import type { SessionProgress } from '@/types/progress'

/**
 * Storage for learning progress. The app only talks to this interface,
 * so the browser storage can later be swapped for a backend.
 */
export interface ProgressStore {
  load(profileId: string): Promise<SessionProgress | null>
  save(progress: SessionProgress): Promise<void>
  clear(profileId: string): Promise<void>
}

/** Keeps progress in memory. Used in tests and as a fallback. */
export class MemoryProgressStore implements ProgressStore {
  private data = new Map<string, SessionProgress>()

  async load(profileId: string): Promise<SessionProgress | null> {
    return this.data.get(profileId) ?? null
  }

  async save(progress: SessionProgress): Promise<void> {
    this.data.set(progress.profileId, structuredClone(progress))
  }

  async clear(profileId: string): Promise<void> {
    this.data.delete(profileId)
  }
}
