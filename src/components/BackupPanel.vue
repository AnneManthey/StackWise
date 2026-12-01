<script setup lang="ts">
import { ref } from 'vue'
import { backupFileName } from '@/services/backup'
import { useSessionStore } from '@/stores/session'

/** Lets the learner download and restore their progress as a JSON file. */
const store = useSessionStore()
const message = ref('')

/** Offers the backup text as a file download. */
function download(text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = backupFileName()
  link.click()
  URL.revokeObjectURL(url)
}

/** Exports the saved progress, or explains why there is nothing to export. */
async function exportProgress(): Promise<void> {
  const text = await store.exportBackup()
  if (text) download(text)
  message.value = text ? 'Backup downloaded.' : 'There is no saved progress yet.'
}

/** Reads the chosen file and restores the progress from it. */
async function importProgress(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    await store.importBackup(await file.text())
    message.value = 'Backup restored. Start learning to continue.'
  } catch (e) {
    message.value = e instanceof Error ? e.message : 'The backup could not be read.'
  }
  input.value = ''
}
</script>

<template>
  <section class="backup">
    <h2>Backup</h2>
    <p>Your progress is stored in this browser. Download a backup to keep it safe.</p>
    <button type="button" @click="exportProgress">Export progress</button>
    <label class="import">
      Import progress
      <input type="file" accept="application/json,.json" @change="importProgress" />
    </label>
    <p v-if="message" role="status">{{ message }}</p>
  </section>
</template>

<style scoped>
.backup {
  margin-top: 3rem;
}

.import {
  display: inline-flex;
  gap: 0.5rem;
  margin-left: 1rem;
}
</style>
