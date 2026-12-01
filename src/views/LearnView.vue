<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import FlashCard from '@/components/FlashCard.vue'
import MultipleChoice from '@/components/MultipleChoice.vue'
import { loadDeck } from '@/services/deckService'
import type { Card } from '@/types/deck'

// Temporary: walks through the git deck in order.
// Real session logic with open/known piles follows in building block 4.
const cards = ref<Card[]>([])
const index = ref(0)
const error = ref('')
// Temporary switch for trying out the modes. Moves to the start page in block 5.
const mode = ref<'flashcard' | 'multipleChoice'>('flashcard')

const current = computed(() => cards.value[index.value])

onMounted(async () => {
  try {
    cards.value = (await loadDeck('git.json')).cards
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Unknown error'
  }
})

/** Moves on to the next card. The grade is not stored yet. */
function next(): void {
  index.value++
}
</script>

<template>
  <section>
    <h1>Learn</h1>
    <label>
      Mode
      <select v-model="mode">
        <option value="flashcard">Flashcard</option>
        <option value="multipleChoice">Multiple choice</option>
      </select>
    </label>
    <p v-if="error" role="alert">{{ error }}</p>
    <template v-else-if="current">
      <p>Card {{ index + 1 }} of {{ cards.length }}</p>
      <MultipleChoice
        v-if="mode === 'multipleChoice'"
        :question="current.question"
        :answer="current.answer"
        :choices="current.choices"
        :explanation="current.explanation"
        @grade="next"
      />
      <FlashCard
        v-else
        :front="current.question"
        :back="current.answer"
        :note="current.explanation"
        @grade="next"
      />
    </template>
    <p v-else-if="cards.length">All cards done.</p>
    <RouterLink to="/result">Finish session</RouterLink>
  </section>
</template>
