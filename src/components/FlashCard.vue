<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { useKeydown } from '@/composables/useKeydown'
import { hasFinePointer } from '@/utils/pointer'

/**
 * Flashcard with a front and a back. Works for questions and terms.
 * After revealing, the learner grades themselves.
 */
const props = defineProps<{
  front: string
  back: string
  /** Optional extra text shown below the back, e.g. an explanation. */
  note?: string
}>()

const emit = defineEmits<{
  /** Fired with true for "I knew it", false for "I didn't". */
  grade: [known: boolean]
}>()

const revealed = ref(false)
const showButton = ref<HTMLButtonElement>()
const firstGradeButton = ref<HTMLButtonElement>()

// A new card always starts hidden.
watch(
  () => props.front,
  () => {
    revealed.value = false
    focusControl()
  },
)

onMounted(focusControl)

// Keys 1 and 2 grade. Space and Enter reveal when no control has the focus.
useKeydown((key, event) => {
  if (revealed.value && key === '1') grade(false)
  else if (revealed.value && key === '2') grade(true)
  else if (!revealed.value && [' ', 'Enter'].includes(key) && event.target === document.body) {
    event.preventDefault()
    reveal()
  }
})

/** Puts the focus on the control that fits the state, so the keyboard keeps working. */
async function focusControl(): Promise<void> {
  await nextTick()
  if (!revealed.value && !hasFinePointer()) return
  const target = revealed.value ? firstGradeButton.value : showButton.value
  target?.focus()
}

/**
 * Reveals the back of the card. The focus only moves on when the keyboard did it,
 * so a mouse click does not leave a focus ring on the next button.
 */
function reveal(event?: MouseEvent): void {
  revealed.value = true
  if (!event || event.detail === 0) focusControl()
}

/** Passes the self-assessment to the parent. */
function grade(known: boolean): void {
  emit('grade', known)
}
</script>

<template>
  <article class="study-card">
    <p class="card-question">{{ front }}</p>

    <button v-if="!revealed" ref="showButton" type="button" class="btn-primary" @click="reveal">
      Antwort zeigen
    </button>

    <template v-else>
      <p class="card-answer">{{ back }}</p>
      <p v-if="note" class="card-note">{{ note }}</p>
      <div class="card-actions">
        <button ref="firstGradeButton" type="button" aria-keyshortcuts="1" @click="grade(false)">
          Nicht gewusst <kbd class="key" aria-hidden="true">1</kbd>
        </button>
        <button type="button" class="btn-primary" aria-keyshortcuts="2" @click="grade(true)">
          Gewusst <kbd class="key" aria-hidden="true">2</kbd>
        </button>
      </div>
    </template>
  </article>
</template>
