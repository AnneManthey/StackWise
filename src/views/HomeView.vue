<script setup lang="ts">
import { RouterLink } from 'vue-router'
import BackupPanel from '@/components/BackupPanel.vue'
</script>

<template>
  <section>
    <h1>Choose your decks</h1>
    <p>Deck selection follows in building block 5.</p>
    <RouterLink to="/learn">Start learning</RouterLink>
  </section>
  <BackupPanel />
</template>
