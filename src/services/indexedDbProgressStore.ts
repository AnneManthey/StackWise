import type { ProgressData } from '@/types/progress'
import type { ProgressStore } from './progressStore'

const DB_NAME = 'stackwise'
const DB_VERSION = 2
// Progress format 2. The old store "sessions" (format 1) stays untouched and unused.
const STORE = 'progress'

/** Wraps an IndexedDB request in a promise. */
function promisify<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

/** Opens the database and creates the object store on first use. */
function openDb(): Promise<IDBDatabase> {
  const request = indexedDB.open(DB_NAME, DB_VERSION)
  request.onupgradeneeded = () => {
    const db = request.result
    if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'profileId' })
  }
  return promisify(request)
}

/** Stores progress in the browser's IndexedDB, one document per profile. */
export class IndexedDbProgressStore implements ProgressStore {
  private db: Promise<IDBDatabase> | null = null

  /** Opens the database once and reuses the connection. */
  private async store(mode: IDBTransactionMode): Promise<IDBObjectStore> {
    this.db ??= openDb()
    return (await this.db).transaction(STORE, mode).objectStore(STORE)
  }

  async load(profileId: string): Promise<ProgressData | null> {
    const result = await promisify((await this.store('readonly')).get(profileId))
    return (result as ProgressData | undefined) ?? null
  }

  async save(progress: ProgressData): Promise<void> {
    // Plain copy, because IndexedDB cannot store Vue's reactive proxies.
    const plain = JSON.parse(JSON.stringify(progress)) as ProgressData
    await promisify((await this.store('readwrite')).put(plain))
  }

  async clear(profileId: string): Promise<void> {
    await promisify((await this.store('readwrite')).delete(profileId))
  }
}
