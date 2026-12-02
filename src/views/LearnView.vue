<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import FlashCard from '@/components/FlashCard.vue'
import MultipleChoice from '@/components/MultipleChoice.vue'
import TypedAnswer from '@/components/TypedAnswer.vue'
import { loadDeckIndex } from '@/services/deckService'
import { useSessionStore } from '@/stores/session'
import type { LearnMode } from '@/types/progress'
import { parseLearnQuery, type LearnSelection } from '@/utils/learnQuery'

const store = useSessionStore()
const route = useRoute()
const router = useRouter()
const error = ref('')
const mode = ref<LearnMode>('flashcard')
const ready = ref(false)

/** Reads the decks and mode chosen on the start page, or sets an error. */
async function readSelection(): Promise<LearnSelection | null> {
  const selection = parseLearnQuery(route.query, await loadDeckIndex())
  if (!selection) error.value = 'No decks chosen. Pick decks and a learn mode on the start page.'
  return selection
}

/** Starts or continues the run for the chosen decks and mode. */
async function startSession(): Promise<void> {
  try {
    const selection = await readSelection()
    if (!selection) return
    mode.value = selection.mode
    const files = selection.decks.map((deck) => deck.file)
    await store.start(files, selection.mode)
    ready.value = true
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Unknown error'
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
  <section>
    <h1>Learn</h1>
    <RouterLink to="/">Back to start</RouterLink>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="store.saveError" role="alert">{{ store.saveError }}</p>
    <p v-if="ready && !store.total">There are no cards for this mode in the chosen decks.</p>
    <template v-if="store.current">
      <p>Known {{ store.knownCount }} of {{ store.total }}</p>
      <MultipleChoice
        v-if="mode === 'multipleChoice'"
        :question="store.current.question"
        :answer="store.current.answer"
        :choices="store.current.choices"
        :explanation="store.current.explanation"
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
    </template>
  </section>
</template>
