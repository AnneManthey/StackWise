<script setup lang="ts">
import { ref, watch } from 'vue'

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

// A new card always starts hidden.
watch(
  () => props.front,
  () => (revealed.value = false),
)

/** Reveals the back of the card. */
function reveal(): void {
  revealed.value = true
}

/** Passes the self-assessment to the parent. */
function grade(known: boolean): void {
  emit('grade', known)
}
</script>

<template>
  <article class="flashcard">
    <p class="front">{{ front }}</p>

    <button v-if="!revealed" type="button" @click="reveal">Show answer</button>

    <template v-else>
      <p class="back">{{ back }}</p>
      <p v-if="note" class="note">{{ note }}</p>
      <div class="actions">
        <button type="button" @click="grade(false)">Didn't know</button>
        <button type="button" @click="grade(true)">Knew it</button>
      </div>
    </template>
  </article>
</template>

<style scoped>
.flashcard {
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 1.5rem;
}

.front {
  font-weight: 600;
}

.note {
  color: #555;
  font-size: 0.9rem;
}

.actions {
  display: flex;
  gap: 1rem;
}
</style>
