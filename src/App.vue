<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import ThemeToggle from '@/components/ThemeToggle.vue'

const main = ref<HTMLElement>()

/** Moves the focus to the content without changing the address. */
function skipToContent(): void {
  main.value?.focus()
}
</script>

<template>
  <a href="#main" class="skip-link" @click.prevent="skipToContent">Zum Inhalt springen</a>
  <header class="app-header">
    <RouterLink to="/" class="brand">
      <span class="name" translate="no">StackWise</span>
      <span class="tagline">Fachbegriffe und Grundlagen lernen</span>
    </RouterLink>
    <ThemeToggle />
  </header>
  <main id="main" ref="main" tabindex="-1">
    <RouterView />
  </main>
  <footer class="app-footer">
    <p class="copyright">© 2026 Anne Manthey</p>
    <nav aria-label="Rechtliches">
      <RouterLink to="/impressum">Impressum</RouterLink>
      <RouterLink to="/datenschutz">Datenschutz</RouterLink>
    </nav>
  </footer>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding: var(--space-lg) 0 var(--space-xl);
}

.brand {
  display: flex;
  flex-direction: column;
  color: var(--color-ink);
  text-decoration: none;
}

.name {
  font-size: var(--text-xl);
  font-weight: 700;
  letter-spacing: -0.01em;
}

.app-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-xs) var(--space-lg);
  padding: var(--space-md) 0 0;
  border-top: 1px solid var(--color-border);
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

.copyright {
  margin: 0;
}

.app-footer nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-xs) var(--space-lg);
}

.app-footer a {
  display: inline-flex;
  align-items: center;
  min-height: var(--target-size);
}

.tagline {
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}
</style>
