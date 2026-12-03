import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { BackupError, createBackup, parseBackup } from '@/services/backup'
import { loadDeck } from '@/services/deckService'
import { isDemoMode, loadDemoUnits } from '@/services/demo'
import { IndexedDbProgressStore } from '@/services/indexedDbProgressStore'
import { MemoryProgressStore, type ProgressStore } from '@/services/progressStore'
import {
  applyAnswer,
  DEFAULT_PROFILE_ID,
  emptyProgress,
  isCurrentProgress,
  isUnitFinished,
  pickNext,
  planUnits,
  restartRun,
  startRun,
  unitKey,
  type PlannedUnit,
} from '@/services/session'
import type { Card, Section } from '@/types/deck'
import type { LearnMode, ProgressData, UnitProgress } from '@/types/progress'

// Falls back to memory where IndexedDB is missing, e.g. in tests.
const progressStore: ProgressStore =
  typeof indexedDB === 'undefined' ? new MemoryProgressStore() : new IndexedDbProgressStore()

/**
 * Holds the running learning run: the units being learned, their saved
 * progress and the current card. Every change is saved, so a run can be
 * continued after a reload.
 */
export const useSessionStore = defineStore('session', () => {
  const data = ref<ProgressData>(emptyProgress())
  const plan = ref<PlannedUnit[]>([])
  const currentId = ref<string | undefined>()
  const saveError = ref('')
  // Cards answered wrong at least once in this run, for the summary at the end.
  const missedIds = ref<string[]>([])

  const cards = computed(() => new Map<string, Card>(plan.value.flatMap(unitCards)))
  const unitOfCard = computed(() => new Map<string, string>(plan.value.flatMap(unitCardKeys)))
  const units = computed(() =>
    plan.value.map((p) => data.value.units[unitKey(p.key)]).filter(isDefined),
  )
  const current = computed(() => (currentId.value ? cards.value.get(currentId.value) : undefined))
  const finished = computed(() => units.value.length > 0 && units.value.every(isUnitFinished))
  const total = computed(() => cards.value.size)
  const knownCount = computed(() => units.value.reduce((sum, u) => sum + u.known.length, 0))
  const missedCards = computed(() => missedIds.value.flatMap((id) => cards.value.get(id) ?? []))
  const currentIsRepeat = computed(
    () => !!currentId.value && missedIds.value.includes(currentId.value),
  )

  /** Loads the decks, then continues the saved runs or begins new ones. */
  async function start(
    deckFiles: string[],
    mode: LearnMode,
    sections: readonly Section[],
  ): Promise<void> {
    const decks = await Promise.all(deckFiles.map(loadDeck))
    plan.value = planUnits(decks, mode, sections)
    data.value = startRun(await loadProgress(), plan.value)
    missedIds.value = []
    currentId.value = pickNext(units.value)
    await persist()
  }

  /** Records the answer for the current card and moves on. */
  async function grade(correct: boolean): Promise<void> {
    const id = currentId.value
    const unit = id ? unitOfCard.value.get(id) : undefined
    if (!id || !unit) return
    if (!correct && !missedIds.value.includes(id)) missedIds.value = [...missedIds.value, id]
    data.value = applyAnswer(data.value, unit, id, correct)
    currentId.value = pickNext(units.value, id)
    await persist()
  }

  /** Begins the next run: all cards go back into the open pile. */
  async function restart(): Promise<void> {
    data.value = restartRun(data.value, plan.value)
    missedIds.value = []
    currentId.value = pickNext(units.value)
    await persist()
  }

  /** Saves the progress. A failure is shown, but learning goes on. */
  async function persist(): Promise<void> {
    try {
      await progressStore.save(data.value)
      saveError.value = ''
    } catch {
      saveError.value = 'Der Fortschritt konnte nicht gespeichert werden.'
    }
  }

  /** Returns the saved progress, or an empty one if nothing is saved yet. */
  async function loadProgress(): Promise<ProgressData> {
    const saved = await progressStore.load(DEFAULT_PROFILE_ID)
    const progress = isCurrentProgress(saved) ? saved : emptyProgress()
    if (!isDemoMode()) return progress
    // Demo mode: prepared state for the placeholder decks, saved answers win.
    return { ...progress, units: { ...(await loadDemoUnits()), ...progress.units } }
  }

  /** Returns the saved progress as backup text, or null if nothing is saved. */
  async function exportBackup(): Promise<string | null> {
    const saved = await progressStore.load(DEFAULT_PROFILE_ID)
    return isCurrentProgress(saved) ? createBackup([saved]) : null
  }

  /**
   * Saves the progress from a backup. It is used on the next start.
   * @throws BackupError if the text is not a valid backup.
   */
  async function importBackup(text: string): Promise<void> {
    const [imported] = parseBackup(text)
    if (!imported) throw new BackupError('Das Backup enthält keinen Fortschritt.')
    await progressStore.save({ ...imported, profileId: DEFAULT_PROFILE_ID })
    plan.value = []
    currentId.value = undefined
  }

  return {
    current,
    finished,
    total,
    knownCount,
    missedCards,
    currentIsRepeat,
    saveError,
    start,
    grade,
    restart,
    loadProgress,
    exportBackup,
    importBackup,
  }
})

/** Narrows out undefined, e.g. for units that have no saved progress yet. */
function isDefined(unit: UnitProgress | undefined): unit is UnitProgress {
  return unit !== undefined
}

/** The cards of a planned unit as id and card pairs. */
function unitCards(unit: PlannedUnit): [string, Card][] {
  return unit.cards.map((c) => [c.id, c])
}

/** The cards of a planned unit as card id and unit key pairs. */
function unitCardKeys(unit: PlannedUnit): [string, string][] {
  return unit.cards.map((c) => [c.id, unitKey(unit.key)])
}
