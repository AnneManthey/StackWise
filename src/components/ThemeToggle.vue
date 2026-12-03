<script setup lang="ts">
import { computed, ref } from 'vue'
import { otherTheme, resolveTheme, THEME_STORAGE_KEY, type Theme } from '@/utils/theme'

/**
 * Switch between light and dark mode. The first value comes from the
 * theme that index.html already set, so the page does not flash.
 */
const theme = ref<Theme>(readTheme())
const isDark = computed(() => theme.value === 'dark')

/** Reads the theme set on the page, or decides it again if there is none. */
function readTheme(): Theme {
  const set = document.documentElement.dataset.theme
  if (set === 'light' || set === 'dark') return set
  return resolveTheme(null, window.matchMedia('(prefers-color-scheme: dark)').matches)
}

/** Keeps the browser bar colour in step with the page background. */
function setThemeColor(value: Theme): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]')
  if (meta) meta.content = value === 'dark' ? '#0f1e1d' : '#f4f8f7'
}

/** Switches the theme, shows it and remembers the choice if the browser allows it. */
function toggle(): void {
  theme.value = otherTheme(theme.value)
  document.documentElement.dataset.theme = theme.value
  setThemeColor(theme.value)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme.value)
  } catch {
    // Storage can be blocked, the choice then only lasts until the page is closed.
  }
}
</script>

<template>
  <button
    type="button"
    class="theme-toggle"
    :aria-pressed="isDark"
    aria-label="Dunkelmodus"
    title="Dunkelmodus"
    @click="toggle"
  >
    <svg v-if="isDark" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
      />
    </svg>
    <svg v-else viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2" />
      <path
        d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      />
    </svg>
  </button>
</template>

<style scoped>
/* Icon only: a square button at the minimum touch size. The name sits in aria-label. */
.theme-toggle {
  width: var(--target-size);
  padding: 0;
}
</style>
