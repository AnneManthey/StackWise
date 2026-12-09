<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import FlashCard from '@/components/FlashCard.vue'
import MultipleChoice from '@/components/MultipleChoice.vue'
import TypedAnswer from '@/components/TypedAnswer.vue'
import { loadDeckIndex } from '@/services/deckService'
import { useSessionStore } from '@/stores/session'
import type { LearnMode } from '@/types/progress'
import { MODE_LABELS } from '@/utils/labels'
import { parseLearnQuery, type LearnSelection } from '@/utils/learnQuery'

const store = useSessionStore()
const route = useRoute()
const router = useRouter()
const error = ref('')
const mode = ref<LearnMode>('flashcard')
const ready = ref(false)

// The stack behind the card thins out when fewer cards are left: 2, 1 or 0 layers.
const stackDepth = computed(() => Math.max(0, Math.min(2, store.total - store.knownCount - 1)))

/** Reads the decks and mode chosen on the start page, or sets an error. */
async function readSelection(): Promise<LearnSelection | null> {
  const selection = parseLearnQuery(route.query, await loadDeckIndex())
  if (!selection)
    error.value = 'Keine Decks gewählt. Wähle auf der Startseite Decks und eine Lernform.'
  return selection
}

/** Starts or continues the run for the chosen decks and mode. */
async function startSession(): Promise<void> {
  try {
    const selection = await readSelection()
    if (!selection) return
    mode.value = selection.mode
    const files = selection.decks.map((deck) => deck.file)
    await store.start(files, selection.mode, selection.sections)
    ready.value = true
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Unbekannter Fehler'
  }
}

onMounted(startSession)

// Leave for the result page as soon as every open pile is empty.
watch(
  () => store.finished,
  (finished) => finished && router.push({ name: 'result', query: route.query }),
)
</script>

<template>
  <section class="learn">
    <RouterLink to="/" class="back">Zurück zum Start</RouterLink>
    <h1>{{ MODE_LABELS[mode] }}</h1>
    <p v-if="!ready && !error" role="status">Karten werden geladen …</p>
    <p v-if="error" role="alert" class="notice">{{ error }}</p>
    <p v-if="store.saveError" role="alert" class="notice">{{ store.saveError }}</p>
    <p v-if="ready && !store.total" class="notice">
      In den gewählten Decks gibt es für diese Lernform keine Karten. Wähle auf der Startseite eine
      andere Lernform.
    </p>
    <template v-if="store.current">
      <div class="status">
        <progress
          :value="store.knownCount"
          :max="store.total"
          aria-label="Gewusste Karten in diesem Durchgang"
        />
        <p>{{ store.knownCount }} von {{ store.total }} gewusst</p>
        <p v-if="store.currentIsRepeat" class="again">
          Diese Karte hattest du schon falsch. Schau sie dir noch einmal an.
        </p>
        <p v-else-if="store.missedCards.length > 0" class="again">
          Karten, die du verfehlst, kommen später wieder.
        </p>
      </div>
      <div class="stack" :data-depth="stackDepth">
        <MultipleChoice
          v-if="mode === 'multipleChoice'"
          :question="store.current.question"
          :answer="store.current.answer"
          :choices="store.current.choices"
          :explanation="store.current.explanation"
          :code="store.current.typedAnswers.length > 0"
          @grade="store.grade"
        />
        <TypedAnswer
          v-else-if="mode === 'typed'"
          :question="store.current.question"
          :accepted-answers="store.current.typedAnswers"
          :explanation="store.current.explanation"
          @grade="store.grade"
        />
        <FlashCard
          v-else
          :front="store.current.question"
          :back="store.current.answer"
          :note="store.current.explanation"
          @grade="store.grade"
        />
      </div>
    </template>
  </section>
</template>

<style scoped>
.learn {
  max-width: 40rem;
  margin: 0 auto;
}

.back {
  display: inline-block;
  margin-bottom: var(--space-md);
}

.status {
  margin-bottom: var(--space-lg);
}

.status p {
  margin: var(--space-sm) 0 0;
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
