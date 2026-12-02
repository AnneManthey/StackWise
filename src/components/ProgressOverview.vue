<script setup lang="ts">
import { computed } from 'vue'
import type { DeckOverview, UnitOverview } from '@/services/overview'
import { formatDate, MODE_LABELS, SECTION_LABELS } from '@/utils/labels'

/** Shows which decks are completed and which are in progress. */
const props = defineProps<{ decks: DeckOverview[] }>()

const finished = computed(() => props.decks.filter((d) => d.status === 'finished'))
const inProgress = computed(() => props.decks.filter((d) => d.status === 'inProgress'))

/** The units of a deck that were started or completed. */
function touchedUnits(deck: DeckOverview): UnitOverview[] {
  return deck.units.filter((u) => u.status !== 'notStarted')
}

/** The state of a unit's current run, e.g. "run 2: 3 of 12 (25 %)" or "all known". */
function describeRun(unit: UnitOverview): string {
  if (unit.status === 'finished') return 'all known'
  const run = unit.completions.length > 0 ? `run ${unit.completions.length + 1}: ` : ''
  return `${run}${unit.known} of ${unit.total} (${unit.percent} %)`
}

/** One line for a unit, e.g. "Basics, Flashcards: completed 1x (last 2026-12-02), run 2: 3 of 12 (25 %)". */
function describeUnit(unit: UnitOverview): string {
  const name = `${SECTION_LABELS[unit.key.section]}, ${MODE_LABELS[unit.key.mode]}`
  const last = unit.completions[unit.completions.length - 1]
  const done = last ? `completed ${unit.completions.length}x (last ${formatDate(last)})` : ''
  const parts = unit.status === 'finished' ? [describeRun(unit), done] : [done, describeRun(unit)]
  return `${name}: ${parts.filter(Boolean).join(', ')}`
}
</script>

<template>
  <section class="progress">
    <h2>Progress</h2>
    <p>{{ finished.length }} of {{ decks.length }} decks completed</p>

    <h3>In progress</h3>
    <p v-if="inProgress.length === 0">Nothing in progress right now.</p>
    <ul v-else>
      <li v-for="deck in inProgress" :key="deck.id">
        {{ deck.title }}: {{ deck.percent }} %
        <ul>
          <li v-for="unit in touchedUnits(deck)" :key="`${unit.key.section}/${unit.key.mode}`">
            {{ describeUnit(unit) }}
          </li>
        </ul>
      </li>
    </ul>

    <h3>Completed</h3>
    <p v-if="finished.length === 0">No deck completed yet.</p>
    <ul v-else>
      <li v-for="deck in finished" :key="deck.id">
        {{ deck.title
        }}<template v-if="deck.lastCompletion">
          (last completed {{ formatDate(deck.lastCompletion) }})</template
        >
      </li>
    </ul>
  </section>
</template>

<style scoped>
.progress {
  margin-top: 3rem;
}
</style>
