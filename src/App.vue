<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import LogoMark from '@/components/LogoMark.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'

const main = ref<HTMLElement>()
const route = useRoute()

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
        <LogoMark />
        <span class="brand-text">
          <span class="name" translate="no">StackWise</span>
          <span class="tagline">Fachbegriffe und Grundlagen lernen</span>
        </span>
      </RouterLink>
      <ThemeToggle />
    </div>
  </header>
  <main id="main" ref="main" tabindex="-1" :class="{ wide: route.name === 'home' }">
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

/* No wrapping in the header: on phones the tagline breaks instead,
   so the theme toggle stays next to the logo. */
.app-header .band-inner {
  flex-wrap: nowrap;
  padding-block: var(--space-md);
}

main {
  flex: 1;
  width: 100%;
  max-width: 64rem;
  margin: 0 auto;
  padding: var(--space-2xl) var(--space-md) var(--space-3xl);
}

/* The home page uses the width of the bands, so wide screens fit three deck tiles per row. */
main.wide {
  max-width: 80rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  min-width: 0;
  color: var(--color-ink);
  text-decoration: none;
}

.brand-text {
  display: flex;
  flex-direction: column;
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
