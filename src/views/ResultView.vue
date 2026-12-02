<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { useSessionStore } from '@/stores/session'

const store = useSessionStore()
const route = useRoute()
</script>

<template>
  <section>
    <h1>Session complete</h1>
    <p v-if="store.total">You know all {{ store.total }} cards.</p>
    <RouterLink :to="{ name: 'learn', query: route.query }">Learn again</RouterLink>
    <RouterLink to="/">Back to start</RouterLink>
  </section>
</template>

<style scoped>
a {
  margin-right: 1rem;
}
</style>
