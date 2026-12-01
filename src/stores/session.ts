import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { BackupError, createBackup, parseBackup } from '@/services/backup'
import { loadDeck } from '@/services/deckService'
import { IndexedDbProgressStore } from '@/services/indexedDbProgressStore'
import { MemoryProgressStore, type ProgressStore } from '@/services/progressStore'
import {
  canResume,
  createSession,
  DEFAULT_PROFILE_ID,
  isFinished,
  pickNext,
  recordAnswer,
  restartSession,
  syncWithItems,
} from '@/services/session'
import type { Card } from '@/types/deck'
import type { LearnMode, SessionProgress } from '@/types/progress'

// Falls back to memory where IndexedDB is missing, e.g. in tests.
const progressStore: ProgressStore =
  typeof indexedDB === 'undefined' ? new MemoryProgressStore() : new IndexedDbProgressStore()

/**
 * Holds the running learning session: loaded cards, piles and the current card.
 * Every change is saved, so a session can be continued after a reload.
 */
export const useSessionStore = defineStore('session', () => {
  const session = ref<SessionProgress | null>(null)
  const cards = ref<Map<string, Card>>(new Map())
  const currentId = ref<string | undefined>()
  const saveError = ref('')

  const current = computed(() => (currentId.value ? cards.value.get(currentId.value) : undefined))
  const finished = computed(() => (session.value ? isFinished(session.value) : false))
  const total = computed(() => cards.value.size)
  const knownCount = computed(() => session.value?.known.length ?? 0)

  /** Loads the decks, then continues a saved session or starts a new one. */
  async function start(deckFiles: string[], mode: LearnMode): Promise<void> {
    const decks = await Promise.all(deckFiles.map(loadDeck))
    const usable = decks.flatMap((d) => d.cards).filter((c) => fitsMode(c, mode))
    cards.value = new Map(usable.map((c) => [c.id, c]))
    const deckIds = decks.map((d) => d.id)
    const itemIds = [...cards.value.keys()]
    const saved = await progressStore.load(DEFAULT_PROFILE_ID)
    session.value = canResume(saved, deckIds, mode)
      ? syncWithItems(saved, itemIds)
      : createSession(deckIds, itemIds, mode)
    currentId.value = pickNext(session.value)
    await persist()
  }

  /** Records the answer for the current card and moves on. */
  async function grade(correct: boolean): Promise<void> {
    if (!session.value || !currentId.value) return
    session.value = recordAnswer(session.value, currentId.value, correct)
    currentId.value = pickNext(session.value, currentId.value)
    await persist()
  }

  /** Puts all cards back into the open pile. */
  async function restart(): Promise<void> {
    if (!session.value) return
    session.value = restartSession(session.value)
    currentId.value = pickNext(session.value)
    await persist()
  }

  /** Saves the session. A failure is shown, but learning goes on. */
  async function persist(): Promise<void> {
    if (!session.value) return
    try {
      await progressStore.save(session.value)
      saveError.value = ''
    } catch {
      saveError.value = 'Progress could not be saved.'
    }
  }

  /** Returns the saved progress as backup text, or null if nothing is saved. */
  async function exportBackup(): Promise<string | null> {
    const saved = await progressStore.load(DEFAULT_PROFILE_ID)
    return saved ? createBackup([saved]) : null
  }

  /**
   * Saves the progress from a backup. It is used on the next start.
   * @throws BackupError if the text is not a valid backup.
   */
  async function importBackup(text: string): Promise<void> {
    const [imported] = parseBackup(text)
    if (!imported) throw new BackupError('The backup contains no sessions.')
    await progressStore.save({ ...imported, profileId: DEFAULT_PROFILE_ID })
    session.value = null
  }

  return {
    session,
    current,
    finished,
    total,
    knownCount,
    saveError,
    start,
    grade,
    restart,
    exportBackup,
    importBackup,
  }
})

/** Typed mode only works for cards with accepted inputs. */
function fitsMode(card: Card, mode: LearnMode): boolean {
  return mode !== 'typed' || card.typedAnswers.length > 0
}
