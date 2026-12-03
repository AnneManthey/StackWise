<script setup lang="ts">
import StateIcon from '@/components/StateIcon.vue'

/** Tells the learner whether the answer was right, with an icon and words. */
defineProps<{ correct: boolean }>()
</script>

<template>
  <p role="status" class="feedback" :class="correct ? 'is-right' : 'is-not-yet'">
    <StateIcon :kind="correct ? 'right' : 'not-yet'" />
    {{ correct ? 'Richtig!' : 'Nicht ganz.' }}
  </p>
</template>
