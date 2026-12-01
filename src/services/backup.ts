import { PROGRESS_FORMAT_VERSION, type SessionProgress } from '@/types/progress'

/** Marks a file as a StackWise backup. */
const BACKUP_APP = 'stackwise'

/** Content of a backup file. A list, so more sessions fit in later. */
interface Backup {
  app: string
  version: number
  exportedAt: string
  sessions: SessionProgress[]
}

/** Thrown when a file is not a valid backup. */
export class BackupError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BackupError'
  }
}

/** Turns saved sessions into the text of a backup file. */
export function createBackup(sessions: SessionProgress[]): string {
  const backup: Backup = {
    app: BACKUP_APP,
    version: PROGRESS_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    sessions,
  }
  return JSON.stringify(backup, null, 2)
}

/**
 * Reads the text of a backup file.
 * @throws BackupError if the file is no StackWise backup or has another version.
 */
export function parseBackup(text: string): SessionProgress[] {
  let data: Partial<Backup>
  try {
    data = JSON.parse(text)
  } catch {
    throw new BackupError('The file is not valid JSON.')
  }
  if (data.app !== BACKUP_APP) throw new BackupError('The file is not a StackWise backup.')
  if (data.version !== PROGRESS_FORMAT_VERSION) {
    throw new BackupError(`Backup version ${String(data.version)} is not supported.`)
  }
  if (!Array.isArray(data.sessions)) throw new BackupError('The backup contains no sessions.')
  return data.sessions
}

/** File name with today's date, e.g. stackwise-backup-2026-12-01.json. */
export function backupFileName(date = new Date()): string {
  return `stackwise-backup-${date.toISOString().slice(0, 10)}.json`
}
