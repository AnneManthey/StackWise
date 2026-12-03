import { rmSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

/**
 * The placeholder decks in public/decks-demo/ are for design work only, so they
 * are removed from the production build again.
 */
function dropDemoDecks(): Plugin {
  let outDir = ''
  return {
    name: 'drop-demo-decks',
    apply: 'build',
    configResolved: (config) => {
      outDir = fileURLToPath(new URL(`${config.build.outDir}/decks-demo`, `file://${config.root}/`))
    },
    closeBundle: () => rmSync(outDir, { recursive: true, force: true }),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools(), dropDemoDecks()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
