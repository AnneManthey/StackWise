<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { isAcceptedAnswer } from '@/utils/answer'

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

const correct = computed(() => isAcceptedAnswer(input.value, props.acceptedAnswers))

watch(
  () => props.question,
  () => {
    input.value = ''
    submitted.value = false
  },
)

/** Checks the answer. Empty input is ignored. */
function submit(): void {
  if (input.value.trim()) submitted.value = true
}
</script>

<template>
  <article class="typed-answer">
    <p class="question">{{ question }}</p>

    <form @submit.prevent="submit">
      <input
        v-model="input"
        :disabled="submitted"
        aria-label="Your answer"
        autocomplete="off"
        spellcheck="false"
      />
      <button v-if="!submitted" type="submit">Check</button>
    </form>

    <template v-if="submitted">
      <p role="status">{{ correct ? 'Correct!' : 'Not quite.' }}</p>
      <p v-if="!correct">
        Solution: <code>{{ acceptedAnswers[0] }}</code>
      </p>
      <p v-if="acceptedAnswers.length > 1" class="note">
        Also accepted:
        <code v-for="answer in acceptedAnswers.slice(1)" :key="answer">{{ answer }}</code>
      </p>
      <p v-if="explanation" class="note">{{ explanation }}</p>
      <button type="button" @click="emit('grade', correct)">Next</button>
    </template>
  </article>
</template>

<style scoped>
.typed-answer {
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 1.5rem;
}

.question {
  font-weight: 600;
}

form {
  display: flex;
  gap: 0.5rem;
}

input {
  flex: 1;
  font-family: ui-monospace, monospace;
  padding: 0.5rem;
}

code {
  margin-right: 0.5rem;
}

.note {
  color: #555;
  font-size: 0.9rem;
}
</style>
