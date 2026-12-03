<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import BackupPanel from '@/components/BackupPanel.vue'
import ProgressOverview from '@/components/ProgressOverview.vue'
import { loadDeck, loadDeckIndex } from '@/services/deckService'
import { overviewOfDecks, type DeckOverview } from '@/services/overview'
import { useSessionStore } from '@/stores/session'
import { LEARN_MODES, type LearnMode } from '@/types/progress'
import { groupDecks, type DeckGroup } from '@/utils/groupDecks'
import { buildLearnQuery } from '@/utils/learnQuery'
import { MODE_HELP, MODE_LABELS } from '@/utils/labels'

const router = useRouter()
const store = useSessionStore()
const groups = ref<DeckGroup[]>([])
const overview = ref<DeckOverview[]>([])
const selected = ref<string[]>([])
const mode = ref<LearnMode>('flashcard')
const error = ref('')
const loading = ref(true)

/** Loads the decks to choose from and the progress made in them. */
async function loadDecks(): Promise<void> {
  try {
    const index = await loadDeckIndex()
    groups.value = groupDecks(index)
    const loaded = await Promise.all(index.decks.map((deck) => loadDeck(deck.file)))
    overview.value = overviewOfDecks(loaded, await store.loadProgress())
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'The decks could not be loaded.'
  } finally {
    loading.value = false
  }
}

/** Short status of a deck for its tile, empty if nothing was done yet. */
function statusLabel(id: string): string {
  const deck = overview.value.find((d) => d.id === id)
  if (!deck || deck.status === 'notStarted') return ''
  return deck.status === 'finished' ? 'Completed' : `In progress, ${deck.percent} %`
}

/** How many decks of a group are completed, e.g. "2 of 6 completed". */
function groupSummary(group: DeckGroup): string {
  const done = group.decks.filter((d) => statusLabel(d.id) === 'Completed').length
  return `${done} of ${group.decks.length} completed`
}

/** Opens the learn page with the chosen decks and mode. */
function start(): void {
  router.push({ name: 'learn', query: buildLearnQuery(selected.value, mode.value) })
}

onMounted(loadDecks)
</script>

<template>
  <div class="home">
    <section class="choose">
      <h1>What do you want to learn?</h1>
      <p v-if="loading" role="status">Loading decks…</p>
      <p v-if="error" role="alert" class="notice">{{ error }}</p>
      <form @submit.prevent="start">
        <fieldset>
          <legend>Decks</legend>
          <div
            v-for="group in groups"
            :key="group.category.id"
            role="group"
            :aria-labelledby="`group-${group.category.id}`"
            class="group"
          >
            <h2 :id="`group-${group.category.id}`" class="group-title">
              {{ group.category.title }}
              <small>{{ groupSummary(group) }}</small>
            </h2>
            <label v-for="deck in group.decks" :key="deck.id" class="tile">
              <input v-model="selected" type="checkbox" :value="deck.id" />
              <span class="tile-text">
                <strong>{{ deck.title }}</strong>
                <small>{{ deck.description }}</small>
                <small v-if="statusLabel(deck.id)" class="tile-status">{{
                  statusLabel(deck.id)
                }}</small>
              </span>
            </label>
          </div>
        </fieldset>
        <fieldset>
          <legend>Learn mode</legend>
          <div class="segments">
            <label v-for="option in LEARN_MODES" :key="option" class="segment">
              <input
                v-model="mode"
                type="radio"
                name="mode"
                :value="option"
                class="visually-hidden"
              />
              <span>{{ MODE_LABELS[option] }}</span>
            </label>
          </div>
          <p class="mode-help">{{ MODE_HELP[mode] }}</p>
        </fieldset>
        <div class="start">
          <button type="submit" class="btn-primary" :disabled="selected.length === 0">
            Start learning
          </button>
          <p v-if="selected.length === 0" class="hint">Choose at least one deck.</p>
        </div>
      </form>
    </section>
    <ProgressOverview v-if="overview.length" :decks="overview" />
  </div>
  <BackupPanel />
</template>

<style scoped>
.home {
  display: grid;
  gap: var(--space-2xl);
}

@media (min-width: 56rem) {
  .home {
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    gap: var(--space-3xl);
  }
}

fieldset {
  min-width: 0;
  margin: 0 0 var(--space-lg);
  padding: 0;
  border: 0;
}

legend {
  margin-bottom: var(--space-sm);
  padding: 0;
  font-size: var(--text-lg);
  font-weight: 600;
}

.group {
  margin-bottom: var(--space-lg);
}

.group-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-xs) var(--space-md);
  margin: 0 0 var(--space-sm);
  font-size: var(--text-base);
  font-weight: 600;
}

.tile {
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  margin-bottom: var(--space-sm);
  padding: var(--space-md);
  border: 1px solid var(--color-edge);
  border-radius: var(--radius-tile);
  background: var(--color-surface);
  cursor: pointer;
  transition:
    border-color var(--duration) ease,
    background-color var(--duration) ease;
}

.tile:hover {
  border-color: var(--color-teal);
}

.tile:has(input:checked) {
  border-color: var(--color-teal);
  background: var(--color-teal-tint);
}

.tile:has(input:focus-visible) {
  outline: 2px solid var(--color-teal-strong);
  outline-offset: 2px;
}

.tile input {
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  margin: 0.15rem 0 0;
  accent-color: var(--color-teal-strong);
}

.tile-text {
  display: flex;
  flex-direction: column;
}

small {
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

.segments {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
  gap: var(--space-xs);
  padding: var(--space-xs);
  border: 1px solid var(--color-edge);
  border-radius: var(--radius-tile);
  background: var(--color-muted);
}

.segment {
  cursor: pointer;
}

.mode-help {
  margin: var(--space-sm) 0 0;
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

.tile-status {
  margin-top: var(--space-xs);
  color: var(--color-teal-strong);
  font-weight: 600;
}

:root[data-theme='dark'] .tile-status {
  color: var(--color-teal);
}

.segment span {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: var(--target-size);
  padding: 0 var(--space-md);
  border-radius: var(--radius-control);
  font-weight: 600;
  text-align: center;
  transition: background-color var(--duration) ease;
}

.segment input:checked + span {
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
}

.segment input:focus-visible + span {
  outline: 2px solid var(--color-teal-strong);
  outline-offset: 2px;
}

.start {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-md);
}

.start button {
  min-width: 12rem;
}

.hint {
  margin: 0;
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

.notice {
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-control);
  background: var(--color-ember-tint);
  color: var(--color-ember);
  font-weight: 600;
}
</style>
