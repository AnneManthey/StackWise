<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import BackupPanel from '@/components/BackupPanel.vue'
import ProgressOverview from '@/components/ProgressOverview.vue'
import { loadDeck, loadDeckIndex } from '@/services/deckService'
import { overviewOfDecks, type DeckOverview } from '@/services/overview'
import { useSessionStore } from '@/stores/session'
import { SECTIONS, type Section } from '@/types/deck'
import { LEARN_MODES, type LearnMode } from '@/types/progress'
import { groupDecks, type DeckGroup } from '@/utils/groupDecks'
import { buildLearnQuery } from '@/utils/learnQuery'
import { loadOpenGroups, saveOpenGroups } from '@/utils/openGroups'
import { MODE_HELP, MODE_LABELS, SECTION_LABELS } from '@/utils/labels'

const router = useRouter()
const store = useSessionStore()
const groups = ref<DeckGroup[]>([])
const overview = ref<DeckOverview[]>([])
const selected = ref<string[]>([])
// "My stack" is the group used most, so it is the only one open on a first visit.
const openGroups = ref<string[]>(loadOpenGroups(['stack']))
// Basics first: the usual start is the overview, harder levels are added on purpose.
const sections = ref<Section[]>(['basics'])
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
    error.value = e instanceof Error ? e.message : 'Die Decks konnten nicht geladen werden.'
  } finally {
    loading.value = false
  }
}

/** Short status of a deck for its tile, empty if nothing was done yet. */
function statusLabel(id: string): string {
  const deck = overview.value.find((d) => d.id === id)
  if (!deck || deck.status === 'notStarted') return ''
  return deck.status === 'finished' ? 'Abgeschlossen' : `In Arbeit, ${deck.percent} %`
}

/** How many decks of a group are completed, e.g. "2 von 6 abgeschlossen". */
function groupSummary(group: DeckGroup): string {
  const done = group.decks.filter((d) => statusLabel(d.id) === 'Abgeschlossen').length
  return `${done} von ${group.decks.length} abgeschlossen`
}

/** Chosen decks of a group, shown in its heading so a closed group hides nothing. */
function selectedIn(group: DeckGroup): string {
  const count = group.decks.filter((d) => selected.value.includes(d.id)).length
  return count ? `${count} ausgewählt` : ''
}

/** Keeps the open groups in sync with the native details element and storage. */
function onToggle(id: string, event: Event): void {
  const open = (event.target as HTMLDetailsElement).open
  const rest = openGroups.value.filter((g) => g !== id)
  openGroups.value = open ? [...rest, id] : rest
  saveOpenGroups(openGroups.value)
}

/** Learning needs at least one deck and one section. */
const canStart = computed(() => selected.value.length > 0 && sections.value.length > 0)

/** Button text with the number of chosen decks, so the choice is visible at the top. */
const startLabel = computed(() => {
  const count = selected.value.length
  if (count === 0) return 'Lernen starten'
  return `Lernen starten (${count} ${count === 1 ? 'Deck' : 'Decks'})`
})

/** Opens the learn page with the chosen decks and mode. */
function start(): void {
  router.push({ name: 'learn', query: buildLearnQuery(selected.value, mode.value, sections.value) })
}

onMounted(loadDecks)
</script>

<template>
  <div class="home">
    <section class="choose">
      <form @submit.prevent="start">
        <div class="choose-head">
          <h1>Was möchtest du lernen?</h1>
          <div class="start">
            <button type="submit" class="btn-primary" :disabled="!canStart">
              {{ startLabel }}
            </button>
            <p v-if="selected.length === 0" class="hint">Wähle mindestens ein Deck.</p>
            <p v-else-if="sections.length === 0" class="hint">
              Wähle mindestens eine Schwierigkeit.
            </p>
          </div>
        </div>
        <p v-if="loading" role="status">Decks werden geladen …</p>
        <p v-if="error" role="alert" class="notice">{{ error }}</p>
        <div class="options">
          <fieldset class="option">
            <legend>Lernform</legend>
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
          <fieldset class="option">
            <legend>Schwierigkeit</legend>
            <div class="sections">
              <label v-for="section in SECTIONS" :key="section" class="chip">
                <input v-model="sections" type="checkbox" :value="section" class="visually-hidden" />
                <span>{{ SECTION_LABELS[section] }}</span>
              </label>
            </div>
            <p class="mode-help">Gilt für alle Decks, fehlende Stufen werden übersprungen.</p>
          </fieldset>
        </div>
        <fieldset>
          <legend>Decks</legend>
          <details
            v-for="group in groups"
            :key="group.category.id"
            :open="openGroups.includes(group.category.id)"
            class="group"
            @toggle="onToggle(group.category.id, $event)"
          >
            <summary>
              <h2 class="group-title">
                {{ group.category.title }}
                <small>{{ groupSummary(group) }}</small>
                <small v-if="selectedIn(group)" class="group-selected">{{
                  selectedIn(group)
                }}</small>
              </h2>
            </summary>
            <div class="tiles">
              <label v-for="deck in group.decks" :key="deck.id" class="tile">
                <input v-model="selected" type="checkbox" :value="deck.id" />
                <span class="tile-text">
                  <strong>{{ deck.title }}</strong>
                  <small class="tile-desc" :title="deck.description">{{ deck.description }}</small>
                  <small v-if="statusLabel(deck.id)" class="tile-status">{{
                    statusLabel(deck.id)
                  }}</small>
                </span>
              </label>
            </div>
          </details>
        </fieldset>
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

.choose-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.choose-head h1 {
  margin: 0;
}

/* One panel for both settings, so they read as one compact block above the decks. */
.options {
  display: grid;
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
  padding: var(--space-md);
  border: 1px solid var(--color-edge);
  border-radius: var(--radius-tile);
  background: var(--color-surface);
}

.options .option {
  margin: 0;
}

.option legend {
  margin: 0 0 var(--space-xs);
  font-size: var(--text-base);
}

@media (min-width: 40rem) {
  .option {
    display: grid;
    grid-template-columns: 8rem minmax(0, 1fr);
    align-items: center;
    column-gap: var(--space-md);
  }

  /* A floated legend becomes a normal grid item, so label and controls can share a row. */
  .option legend {
    float: left;
    margin: 0;
  }

  .option .mode-help {
    grid-column: 2;
  }
}

.group {
  margin-bottom: var(--space-lg);
}

summary {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  min-height: var(--target-size);
  cursor: pointer;
  list-style: none;
}

summary::-webkit-details-marker {
  display: none;
}

/* Own chevron instead of the browser marker, so it matches the teal system. */
summary::before {
  flex: none;
  width: 0.5rem;
  height: 0.5rem;
  border: solid var(--color-ink-muted);
  border-width: 0 2px 2px 0;
  content: '';
  transform: rotate(-45deg);
  transition: transform var(--duration) ease;
}

details[open] > summary::before {
  transform: rotate(45deg);
}

summary:focus-visible {
  outline: 2px solid var(--color-teal-strong);
  outline-offset: 2px;
  border-radius: var(--radius-control);
}

.group-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-xs) var(--space-md);
  margin: 0;
  font-size: var(--text-base);
  font-weight: 600;
}

.group-selected {
  color: var(--color-teal-strong);
  font-weight: 600;
}

:root[data-theme='dark'] .group-selected {
  color: var(--color-teal);
}

.tiles {
  margin-top: var(--space-sm);
}

/* auto-fill keeps one column on phones and adds columns as room grows,
   so 20+ decks need no per-breakpoint rules. */
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: var(--space-sm);
}

.tile {
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  min-width: 0;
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
  min-width: 0;
}

/* Two lines keep the tiles even; the full text stays in the title tooltip. */
.tile-desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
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

/* Flex instead of equal columns: "Multiple Choice" gets the room it needs on one line. */
.option .segments {
  display: flex;
  flex-wrap: wrap;
}

.segment {
  flex: 1 1 auto;
  cursor: pointer;
}

.option .segment span {
  padding: 0 var(--space-sm);
  white-space: nowrap;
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

.sections {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-xs);
}

.chip {
  cursor: pointer;
}

.chip span {
  display: flex;
  align-items: center;
  min-height: var(--target-size);
  padding: 0 var(--space-md);
  border: 1px solid var(--color-edge);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  font-weight: 600;
  transition:
    border-color var(--duration) ease,
    background-color var(--duration) ease;
}

.chip:hover span {
  border-color: var(--color-teal);
}

.chip input:checked + span {
  border-color: var(--color-teal);
  background: var(--color-teal-tint);
}

/* A tick next to the colour, so the state does not rely on colour alone. */
.chip input:checked + span::before {
  margin-right: var(--space-xs);
  content: '✓';
}

.chip input:focus-visible + span {
  outline: 2px solid var(--color-teal-strong);
  outline-offset: 2px;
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
