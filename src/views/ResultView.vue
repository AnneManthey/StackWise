<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useSessionStore } from '@/stores/session'

const store = useSessionStore()
</script>

<template>
  <section>
    <h1>Session complete</h1>
    <p v-if="store.total">You know all {{ store.total }} cards.</p>
    <RouterLink to="/learn">Learn again</RouterLink>
    <RouterLink to="/">Back to start</RouterLink>
  </section>
</template>

<style scoped>
a {
  margin-right: 1rem;
}
</style>
