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
  <header class="band app-header">
    <div class="band-inner">
      <RouterLink to="/" class="brand">
        <span class="name" translate="no">StackWise</span>
        <span class="tagline">Fachbegriffe und Grundlagen lernen</span>
      </RouterLink>
      <ThemeToggle />
    </div>
  </header>
  <main id="main" ref="main" tabindex="-1">
    <RouterView />
  </main>
  <footer class="band app-footer">
    <div class="band-inner">
      <p class="copyright">© 2026 Anne Manthey</p>
      <nav aria-label="Rechtliches">
        <RouterLink to="/impressum">Impressum</RouterLink>
        <RouterLink to="/datenschutz">Datenschutz</RouterLink>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
/* The bands run edge to edge. Their content is wider than the page content below,
   so the logo and the toggle sit further out than the cards. */
.band {
  background: var(--color-band);
}

.band-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-xs) var(--space-lg);
  max-width: 80rem;
  margin: 0 auto;
  padding: 0 var(--space-md);
}

.app-header {
  border-bottom: 1px solid var(--color-border);
}

.app-header .band-inner {
  padding-block: var(--space-md);
}

main {
  max-width: 64rem;
  margin: 0 auto;
  padding: var(--space-2xl) var(--space-md) var(--space-3xl);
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

.tagline {
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

.app-footer {
  border-top: 1px solid var(--color-border);
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

.app-footer .band-inner {
  padding-block: var(--space-sm);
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
</style>
