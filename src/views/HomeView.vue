<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import BackupPanel from '@/components/BackupPanel.vue'
import ProgressOverview from '@/components/ProgressOverview.vue'
import { loadDeck, loadDeckIndex } from '@/services/deckService'
import { overviewOfDecks, type DeckOverview } from '@/services/overview'
import { useSessionStore } from '@/stores/session'
import type { DeckSummary } from '@/types/deck'
import { LEARN_MODES, type LearnMode } from '@/types/progress'
import { buildLearnQuery } from '@/utils/learnQuery'
import { MODE_LABELS } from '@/utils/labels'

const router = useRouter()
const store = useSessionStore()
const decks = ref<DeckSummary[]>([])
const overview = ref<DeckOverview[]>([])
const selected = ref<string[]>([])
const mode = ref<LearnMode>('flashcard')
const error = ref('')

/** Loads the decks to choose from and the progress made in them. */
async function loadDecks(): Promise<void> {
  try {
    decks.value = (await loadDeckIndex()).decks
    const loaded = await Promise.all(decks.value.map((deck) => loadDeck(deck.file)))
    overview.value = overviewOfDecks(loaded, await store.loadProgress())
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'The decks could not be loaded.'
  }
}

/** Opens the learn page with the chosen decks and mode. */
function start(): void {
  router.push({ name: 'learn', query: buildLearnQuery(selected.value, mode.value) })
}

onMounted(loadDecks)
</script>

<template>
  <section>
    <h1>Choose your decks</h1>
    <p v-if="error" role="alert">{{ error }}</p>
    <form @submit.prevent="start">
      <fieldset>
        <legend>Decks</legend>
        <label v-for="deck in decks" :key="deck.id" class="choice">
          <input v-model="selected" type="checkbox" :value="deck.id" />
          <span>
            {{ deck.title }}
            <small>{{ deck.description }}</small>
          </span>
        </label>
      </fieldset>
      <fieldset>
        <legend>Learn mode</legend>
        <label v-for="option in LEARN_MODES" :key="option" class="choice">
          <input v-model="mode" type="radio" name="mode" :value="option" />
          <span>{{ MODE_LABELS[option] }}</span>
        </label>
      </fieldset>
      <button type="submit" :disabled="selected.length === 0">Start learning</button>
    </form>
  </section>
  <ProgressOverview v-if="overview.length" :decks="overview" />
  <BackupPanel />
</template>

<style scoped>
fieldset {
  margin-bottom: 1.5rem;
}

.choice {
  display: flex;
  gap: 0.5rem;
  margin: 0.5rem 0;
}

small {
  display: block;
}
</style>
