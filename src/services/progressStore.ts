import type { ProgressData } from '@/types/progress'

/**
 * Storage for learning progress. The app only talks to this interface,
 * so the browser storage can later be swapped for a backend.
 */
export interface ProgressStore {
  load(profileId: string): Promise<ProgressData | null>
  save(progress: ProgressData): Promise<void>
  clear(profileId: string): Promise<void>
}

/** Keeps progress in memory. Used in tests and as a fallback. */
export class MemoryProgressStore implements ProgressStore {
  private data = new Map<string, ProgressData>()

  async load(profileId: string): Promise<ProgressData | null> {
    return this.data.get(profileId) ?? null
  }

  async save(progress: ProgressData): Promise<void> {
    this.data.set(progress.profileId, structuredClone(progress))
  }

  async clear(profileId: string): Promise<void> {
    this.data.delete(profileId)
  }
}
