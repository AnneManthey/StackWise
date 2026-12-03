<script setup lang="ts">
import { RouterLink } from 'vue-router'

/** Shared frame for the legal pages: back link, readable column and heading styles. */
defineProps<{ title: string }>()
</script>

<template>
  <article class="legal">
    <RouterLink to="/" class="back">Zurück zum Start</RouterLink>
    <h1>{{ title }}</h1>
    <slot />
  </article>
</template>

<style scoped>
.legal {
  max-width: 44rem;
}

.back {
  display: inline-block;
  margin-bottom: var(--space-lg);
}

/* Slotted content belongs to the page views, so it needs :slotted to be styled here. */
.legal :slotted(h2) {
  margin-top: var(--space-2xl);
}

.legal :slotted(h3) {
  margin-top: var(--space-xl);
}

.legal :slotted(ul) {
  margin: 0 0 var(--space-md);
  padding-left: var(--space-lg);
}

.legal :slotted(address) {
  margin: 0 0 var(--space-md);
  font-style: normal;
}
</style>
