<script setup lang="ts">
/** Small icon for right and not-yet states, so colour is never the only signal. */
defineProps<{ kind: 'right' | 'not-yet' }>()
</script>

<template>
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" />
    <path
      v-if="kind === 'right'"
      d="m7.5 12.5 3 3 6-6.5"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      v-else
      d="M9.6 9.3a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1.9-1.1 1.7M12 17h.01"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    />
  </svg>
</template>
