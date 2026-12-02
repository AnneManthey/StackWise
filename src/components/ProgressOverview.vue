<script setup lang="ts">
import { computed } from 'vue'
import StateIcon from '@/components/StateIcon.vue'
import type { DeckOverview, UnitOverview } from '@/services/overview'
import { formatDate, formatTimes, MODE_LABELS, SECTION_LABELS } from '@/utils/labels'

/** Shows which decks are completed and which are in progress. */
const props = defineProps<{ decks: DeckOverview[] }>()

const finished = computed(() => props.decks.filter((d) => d.status === 'finished'))
const inProgress = computed(() => props.decks.filter((d) => d.status === 'inProgress'))

/** The units of a deck that were started or completed. */
function touchedUnits(deck: DeckOverview): UnitOverview[] {
  return deck.units.filter((u) => u.status !== 'notStarted')
}

/** The state of a unit's current run, e.g. "round 2, 3 of 12 known" or "all known". */
function describeRun(unit: UnitOverview): string {
  if (unit.status === 'finished') return 'all known'
  const round = unit.completions.length > 0 ? `round ${unit.completions.length + 1}, ` : ''
  return `${round}${unit.known} of ${unit.total} known`
}

/** One line for a unit, e.g. "Basics, Flashcards: completed once, last on 2 Dec 2026, round 2, 3 of 12 known". */
function describeUnit(unit: UnitOverview): string {
  const name = `${SECTION_LABELS[unit.key.section]}, ${MODE_LABELS[unit.key.mode]}`
  const last = unit.completions[unit.completions.length - 1]
  const done = last
    ? `completed ${formatTimes(unit.completions.length)}, last on ${formatDate(last)}`
    : ''
  const parts = unit.status === 'finished' ? [describeRun(unit), done] : [done, describeRun(unit)]
  return `${name}: ${parts.filter(Boolean).join(', ')}`
}
</script>

<template>
  <section class="progress">
    <h2>Progress</h2>
    <p class="summary">
      <strong>{{ finished.length }} of {{ decks.length }}</strong> decks completed
    </p>

    <h3>In progress</h3>
    <p v-if="inProgress.length === 0" class="empty">Nothing in progress right now.</p>
    <ul v-else class="decks">
      <li v-for="(deck, index) in inProgress" :key="deck.id">
        <details class="deck" :open="index === 0">
          <summary>
            <span class="deck-head">
              <span class="deck-title">{{ deck.title }}</span>
              <span class="deck-percent">{{ deck.percent }} %</span>
            </span>
            <progress
              :value="deck.percent"
              max="100"
              :aria-label="`${deck.title} overall progress`"
            />
          </summary>
          <ul class="units">
            <li v-for="unit in touchedUnits(deck)" :key="`${unit.key.section}/${unit.key.mode}`">
              <span class="unit-text">{{ describeUnit(unit) }}</span>
              <progress
                class="unit-bar"
                :value="unit.known"
                :max="unit.total"
                :aria-label="`${SECTION_LABELS[unit.key.section]}, ${MODE_LABELS[unit.key.mode]}`"
              />
            </li>
          </ul>
        </details>
      </li>
    </ul>

    <h3>Completed</h3>
    <p v-if="finished.length === 0" class="empty">No deck completed yet.</p>
    <ul v-else class="done">
      <li v-for="deck in finished" :key="deck.id">
        <StateIcon kind="right" />
        <span>{{ deck.title }}</span>
        <small v-if="deck.lastCompletion"
          >last completed {{ formatDate(deck.lastCompletion) }}</small
        >
      </li>
    </ul>
  </section>
</template>

<style scoped>
.summary {
  font-size: var(--text-lg);
}

.summary strong {
  font-size: var(--text-2xl);
  font-weight: 700;
}

.empty {
  color: var(--color-ink-muted);
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.deck {
  padding: var(--space-md) 0;
  border-top: 1px solid var(--color-border);
}

.deck summary {
  position: relative;
  padding-left: var(--space-lg);
  list-style: none;
  cursor: pointer;
}

.deck summary::-webkit-details-marker {
  display: none;
}

/* A small chevron that turns down when the deck is open. */
.deck summary::before {
  content: '';
  position: absolute;
  top: 0.5em;
  left: 0.15rem;
  width: 0.45rem;
  height: 0.45rem;
  border-right: 2px solid var(--color-ink-muted);
  border-bottom: 2px solid var(--color-ink-muted);
  transform: rotate(-45deg);
  transition: transform var(--duration) ease;
}

.deck[open] summary::before {
  transform: rotate(45deg);
}

.deck-head {
  display: flex;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-sm);
  font-weight: 600;
}

.deck-percent {
  font-variant-numeric: tabular-nums;
}

.units {
  margin-top: var(--space-md);
}

.units li {
  margin-bottom: var(--space-sm);
}

.unit-text {
  display: block;
  margin-bottom: var(--space-xs);
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

.unit-bar {
  height: 0.375rem;
}

.done li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) 0;
  border-top: 1px solid var(--color-border);
  font-weight: 600;
}

.done svg {
  color: var(--color-teal-strong);
}

:root[data-theme='dark'] .done svg {
  color: var(--color-teal);
}

.done small {
  color: var(--color-ink-muted);
  font-weight: 400;
}
</style>
