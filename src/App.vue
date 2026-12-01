<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <header class="app-header">
    <RouterLink to="/" class="brand">StackWise</RouterLink>
  </header>
  <main>
    <RouterView />
  </main>
</template>

<style scoped>
.app-header {
  padding: 1rem 0 2rem;
}

.brand {
  font-size: 1.5rem;
  font-weight: 700;
  color: inherit;
  text-decoration: none;
}
</style>
