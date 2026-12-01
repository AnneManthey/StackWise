import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { loadDeck } from '@/services/deckService'
import {
  createSession,
  isFinished,
  pickNext,
  recordAnswer,
  restartSession,
} from '@/services/session'
import type { Card } from '@/types/deck'
import type { LearnMode, SessionProgress } from '@/types/progress'

/**
 * Holds the running learning session: loaded cards, piles and the current card.
 * Components read from here instead of keeping their own state.
 */
export const useSessionStore = defineStore('session', () => {
  const session = ref<SessionProgress | null>(null)
  const cards = ref<Map<string, Card>>(new Map())
  const currentId = ref<string | undefined>()

  const current = computed(() => (currentId.value ? cards.value.get(currentId.value) : undefined))
  const finished = computed(() => (session.value ? isFinished(session.value) : false))
  const total = computed(() => cards.value.size)
  const knownCount = computed(() => session.value?.known.length ?? 0)

  /** Loads the decks and starts a new session with all matching cards. */
  async function start(deckFiles: string[], mode: LearnMode): Promise<void> {
    const decks = await Promise.all(deckFiles.map(loadDeck))
    const usable = decks.flatMap((d) => d.cards).filter((c) => fitsMode(c, mode))
    cards.value = new Map(usable.map((c) => [c.id, c]))
    session.value = createSession(
      decks.map((d) => d.id),
      [...cards.value.keys()],
      mode,
    )
    currentId.value = pickNext(session.value)
  }

  /** Records the answer for the current card and moves on. */
  function grade(correct: boolean): void {
    if (!session.value || !currentId.value) return
    session.value = recordAnswer(session.value, currentId.value, correct)
    currentId.value = pickNext(session.value, currentId.value)
  }

  /** Puts all cards back into the open pile. */
  function restart(): void {
    if (!session.value) return
    session.value = restartSession(session.value)
    currentId.value = pickNext(session.value)
  }

  return { session, current, finished, total, knownCount, start, grade, restart }
})

/** Typed mode only works for cards with accepted inputs. */
function fitsMode(card: Card, mode: LearnMode): boolean {
  return mode !== 'typed' || card.typedAnswers.length > 0
}
