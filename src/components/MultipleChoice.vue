<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import FeedbackMessage from '@/components/FeedbackMessage.vue'
import StateIcon from '@/components/StateIcon.vue'
import { useKeydown } from '@/composables/useKeydown'
import { hasFinePointer } from '@/utils/pointer'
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
  /** Options are code, such as commands or SQL. Cards that can be typed have code answers. */
  code?: boolean
}>()

const emit = defineEmits<{
  grade: [correct: boolean]
}>()

const selected = ref<string | null>(null)
const optionButtons = ref<HTMLButtonElement[]>([])
const nextButton = ref<HTMLButtonElement>()

// Shuffled once per question, so the order stays stable while answering.
const options = computed(() => shuffle([props.answer, ...props.choices]))
const answered = computed(() => selected.value !== null)
const correct = computed(() => selected.value === props.answer)

watch(
  () => props.question,
  () => {
    selected.value = null
    focusControl()
  },
)

onMounted(focusControl)

// Keys 1 to 9 choose an option. Enter goes on when no control has the focus.
useKeydown((key, event) => {
  const option = options.value[Number(key) - 1]
  if (option !== undefined) select(option)
  else if (answered.value && key === 'Enter' && event.target === document.body) next()
})

/** Puts the focus on the control that fits the state, so the keyboard keeps working. */
async function focusControl(): Promise<void> {
  await nextTick()
  if (!answered.value && !hasFinePointer()) return
  const target = answered.value ? nextButton.value : optionButtons.value.find(Boolean)
  target?.focus()
}

/**
 * Locks in the chosen option. Further clicks are ignored. The focus only moves
 * on to "Next" when the keyboard chose, not after a mouse click.
 */
function select(option: string, event?: MouseEvent): void {
  if (answered.value) return
  selected.value = option
  if (!event || event.detail === 0) focusControl()
}

/** Reports the result and moves on to the next question. */
function next(): void {
  emit('grade', correct.value)
}

/** Returns the CSS class that marks an option after answering. */
function optionClass(option: string): string {
  if (!answered.value) return ''
  if (option === props.answer) return 'is-correct'
  return option === selected.value ? 'is-wrong' : ''
}
</script>

<template>
  <article class="study-card">
    <p class="card-question">{{ question }}</p>

    <ul class="options">
      <li v-for="(option, index) in options" :key="option">
        <button
          ref="optionButtons"
          type="button"
          class="option"
          :class="optionClass(option)"
          :disabled="answered"
          :aria-keyshortcuts="String(index + 1)"
          @click="select(option, $event)"
        >
          <StateIcon v-if="optionClass(option) === 'is-correct'" kind="right" />
          <StateIcon v-else-if="optionClass(option) === 'is-wrong'" kind="not-yet" />
          <code v-if="code" class="option-text option-code">{{ option }}</code>
          <span v-else class="option-text">{{ option }}</span>
          <kbd class="key" aria-hidden="true">{{ index + 1 }}</kbd>
        </button>
      </li>
    </ul>

    <template v-if="answered">
      <FeedbackMessage :correct="correct" />
      <p v-if="explanation" class="card-note">{{ explanation }}</p>
      <button ref="nextButton" type="button" class="btn-primary" @click="next">Weiter</button>
    </template>
  </article>
</template>

<style scoped>
.options {
  list-style: none;
  margin: 0 0 var(--space-md);
  padding: 0;
  display: grid;
  gap: var(--space-sm);
}

.option {
  width: 100%;
  justify-content: flex-start;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  text-align: left;
  font-weight: 500;
  line-height: 1.4;
}

.option-text {
  flex: 1;
}

/* Plain monospace without the inline code box, the button is already the frame. */
.option-code {
  padding: 0;
  border: 0;
  background: none;
  font-family: var(--font-mono);
  font-weight: 400;
}

/* After answering the buttons are locked, but their text stays easy to read. */
.option:disabled {
  background: var(--color-surface);
  border-style: solid;
  color: var(--color-ink-muted);
  cursor: default;
}

.option.is-correct {
  background: var(--color-teal-tint);
  border: 2px solid var(--color-teal);
  color: var(--color-ink);
}

.option.is-wrong {
  background: var(--color-ember-tint);
  border: 2px solid var(--color-ember);
  color: var(--color-ink);
}
</style>
