<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { shuffle } from '@/utils/shuffle'

/**
 * Multiple choice question. Shows the correct answer mixed with
 * wrong choices, gives feedback and reports whether it was correct.
 */
const props = defineProps<{
  question: string
  answer: string
  /** Wrong answers. */
  choices: string[]
  explanation?: string
}>()

const emit = defineEmits<{
  grade: [correct: boolean]
}>()

const selected = ref<string | null>(null)

// Shuffled once per question, so the order stays stable while answering.
const options = computed(() => shuffle([props.answer, ...props.choices]))
const answered = computed(() => selected.value !== null)
const correct = computed(() => selected.value === props.answer)

watch(
  () => props.question,
  () => (selected.value = null),
)

/** Locks in the chosen option. Further clicks are ignored. */
function select(option: string): void {
  if (!answered.value) selected.value = option
}

/** Returns the CSS class that marks an option after answering. */
function optionClass(option: string): string {
  if (!answered.value) return ''
  if (option === props.answer) return 'is-correct'
  return option === selected.value ? 'is-wrong' : ''
}
</script>

<template>
  <article class="multiple-choice">
    <p class="question">{{ question }}</p>

    <ul class="options">
      <li v-for="option in options" :key="option">
        <button
          type="button"
          :class="optionClass(option)"
          :disabled="answered"
          @click="select(option)"
        >
          {{ option }}
        </button>
      </li>
    </ul>

    <template v-if="answered">
      <p role="status">{{ correct ? 'Correct!' : 'Not quite.' }}</p>
      <p v-if="explanation" class="note">{{ explanation }}</p>
      <button type="button" @click="emit('grade', correct)">Next</button>
    </template>
  </article>
</template>

<style scoped>
.multiple-choice {
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 1.5rem;
}

.question {
  font-weight: 600;
}

.options {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 0.5rem;
}

.options button {
  width: 100%;
  text-align: left;
  padding: 0.75rem;
}

.is-correct {
  border: 2px solid green;
}

.is-wrong {
  border: 2px solid crimson;
}

.note {
  color: #555;
  font-size: 0.9rem;
}
</style>
