<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import StateIcon from '@/components/StateIcon.vue'
import { useSessionStore } from '@/stores/session'

const store = useSessionStore()
const route = useRoute()

/** How many missed cards are listed before the rest is summed up. */
const SHOWN = 5

const firstTry = computed(() => store.total - store.missedCards.length)
const shown = computed(() => store.missedCards.slice(0, SHOWN))
const hidden = computed(() => store.missedCards.length - shown.value.length)

/** One calm sentence about how the run went. */
const summary = computed(() => {
  if (store.missedCards.length === 0) return `All ${store.total} cards were right on the first try.`
  return `${firstTry.value} of ${store.total} cards were right on the first try. The others took a second look, and now you know them.`
})
</script>

<template>
  <section class="result">
    <div class="study-card">
      <p class="done"><StateIcon kind="right" /> Run complete</p>
      <h1>Session complete</h1>
      <template v-if="store.total">
        <p>You know all {{ store.total }} cards in this run.</p>
        <p class="detail">{{ summary }}</p>
        <template v-if="shown.length">
          <h2>Worth another look</h2>
          <ul class="missed">
            <li v-for="card in shown" :key="card.id">
              <span class="missed-question">{{ card.question }}</span>
              <span class="missed-answer">{{ card.answer }}</span>
            </li>
          </ul>
          <p v-if="hidden > 0" class="detail">And {{ hidden }} more.</p>
        </template>
      </template>
      <p v-else>Pick decks on the start page to begin a run.</p>
      <div class="card-actions">
        <RouterLink :to="{ name: 'learn', query: route.query }" class="btn btn-primary">
          Learn again
        </RouterLink>
        <RouterLink to="/" class="btn">Back to start</RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.result {
  max-width: 40rem;
  margin: 0 auto;
}

.done {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  color: var(--color-teal-strong);
  font-weight: 600;
}

:root[data-theme='dark'] .done {
  color: var(--color-teal);
}

.detail {
  color: var(--color-ink-muted);
}

h2 {
  margin-top: var(--space-xl);
  font-size: var(--text-lg);
}

.missed {
  list-style: none;
  margin: 0 0 var(--space-lg);
  padding: 0;
}

.missed li {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  padding: var(--space-md) 0;
  border-top: 1px solid var(--color-border);
}

.missed-question {
  font-weight: 600;
}

.missed-answer {
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}
</style>
