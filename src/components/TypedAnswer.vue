<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import FeedbackMessage from '@/components/FeedbackMessage.vue'
import { isAcceptedAnswer } from '@/utils/answer'
import { hasFinePointer } from '@/utils/pointer'

/**
 * Question answered by typing, e.g. a terminal command.
 * Checks the input against all accepted answers.
 */
const props = defineProps<{
  question: string
  /** Accepted inputs. The first one is shown as the solution. */
  acceptedAnswers: string[]
  explanation?: string
}>()

const emit = defineEmits<{
  grade: [correct: boolean]
}>()

const input = ref('')
const submitted = ref(false)
const answerField = ref<HTMLInputElement>()
const nextButton = ref<HTMLButtonElement>()

const correct = computed(() => isAcceptedAnswer(input.value, props.acceptedAnswers))

watch(
  () => props.question,
  () => {
    input.value = ''
    submitted.value = false
    focusControl()
  },
)

onMounted(focusControl)

/** Puts the focus on the answer field, or on "Next" once answered, so typing can go on. */
async function focusControl(): Promise<void> {
  await nextTick()
  if (!submitted.value && !hasFinePointer()) return
  const target = submitted.value ? nextButton.value : answerField.value
  target?.focus()
}

/** Checks the answer. Empty input is ignored. */
function submit(): void {
  if (!input.value.trim()) return
  submitted.value = true
  focusControl()
}
</script>

<template>
  <article class="study-card">
    <p class="card-question">{{ question }}</p>

    <form @submit.prevent="submit">
      <input
        ref="answerField"
        v-model="input"
        name="answer"
        autocapitalize="off"
        :disabled="submitted"
        aria-label="Deine Antwort"
        autocomplete="off"
        spellcheck="false"
      />
      <button v-if="!submitted" type="submit" class="btn-primary">Prüfen</button>
    </form>

    <template v-if="submitted">
      <FeedbackMessage :correct="correct" />
      <p v-if="!correct">
        Lösung: <code>{{ acceptedAnswers[0] }}</code>
      </p>
      <p v-if="acceptedAnswers.length > 1" class="card-note">
        Ebenfalls richtig:
        <code v-for="answer in acceptedAnswers.slice(1)" :key="answer">{{ answer }}</code>
      </p>
      <p v-if="explanation" class="card-note">{{ explanation }}</p>
      <button ref="nextButton" type="button" class="btn-primary" @click="emit('grade', correct)">
        Weiter
      </button>
    </template>
  </article>
</template>

<style scoped>
form {
  display: flex;
  gap: var(--space-sm);
}

input {
  flex: 1;
  min-width: 0;
  min-height: var(--target-size);
  padding: 0 var(--space-md);
  border: 1px solid var(--color-edge);
  border-radius: var(--radius-control);
  background: var(--color-paper);
  color: var(--color-ink);
  font-family: var(--font-mono);
  font-size: var(--text-base);
}

input:disabled {
  color: var(--color-ink-muted);
}

code {
  margin-right: var(--space-sm);
}
</style>
