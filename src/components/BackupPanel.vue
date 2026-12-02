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
  // Importing replaces the saved progress, so ask first.
  if (!window.confirm('Replace your saved progress with this backup?')) {
    input.value = ''
    return
  }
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
  <details class="backup">
    <summary>Backup and restore</summary>
    <p>Your progress is stored in this browser. Download a backup to keep it safe.</p>
    <div class="actions">
      <button type="button" @click="exportProgress">Export progress</button>
      <label class="btn import">
        Import progress
        <input
          type="file"
          accept="application/json,.json"
          class="visually-hidden"
          @change="importProgress"
        />
      </label>
    </div>
    <p v-if="message" role="status" class="message">{{ message }}</p>
  </details>
</template>

<style scoped>
.backup {
  margin-top: var(--space-3xl);
  padding-top: var(--space-lg);
  border-top: 1px solid var(--color-border);
}

summary {
  cursor: pointer;
  font-weight: 600;
}

p {
  margin-top: var(--space-md);
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.import:has(input:focus-visible) {
  outline: 2px solid var(--color-teal-strong);
  outline-offset: 2px;
}

.message {
  color: var(--color-ink);
  font-weight: 600;
}
</style>
