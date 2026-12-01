<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import FlashCard from '@/components/FlashCard.vue'
import MultipleChoice from '@/components/MultipleChoice.vue'
import TypedAnswer from '@/components/TypedAnswer.vue'
import { useSessionStore } from '@/stores/session'
import type { LearnMode } from '@/types/progress'

const store = useSessionStore()
const router = useRouter()
const error = ref('')
// Temporary: deck and mode are fixed here until the start page exists (block 5).
const mode = ref<LearnMode>('flashcard')

/** Starts a fresh session for the git deck in the chosen mode. */
async function startSession(): Promise<void> {
  error.value = ''
  try {
    await store.start(['git.json'], mode.value)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Unknown error'
  }
}

onMounted(startSession)
watch(mode, startSession)

// Leave for the result page as soon as the open pile is empty.
watch(
  () => store.finished,
  (finished) => finished && router.push('/result'),
)
</script>

<template>
  <section>
    <h1>Learn</h1>
    <label>
      Mode
      <select v-model="mode">
        <option value="flashcard">Flashcard</option>
        <option value="multipleChoice">Multiple choice</option>
        <option value="typed">Typed answer</option>
      </select>
    </label>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="store.saveError" role="alert">{{ store.saveError }}</p>
    <template v-else-if="store.current">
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
