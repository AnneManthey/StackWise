<script setup lang="ts">
/** The StackWise mark. Colours come from the theme tokens, so it fits light and dark. */
</script>

<template>
  <svg class="logo-mark" viewBox="0 0 64 64" width="40" height="40" aria-hidden="true">
    <circle cx="32" cy="32" r="28" fill="var(--color-teal)" />
    <circle cx="32" cy="32" r="29" fill="none" stroke="var(--color-ink)" stroke-width="4" />
    <path
      d="M26 24 18 32l8 8M38 24l8 8-8 8M35 22l-6 20"
      fill="none"
      stroke="var(--color-on-teal)"
      stroke-width="3.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
.logo-mark {
  flex: none;
}
</style>
