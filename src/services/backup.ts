import { PROGRESS_FORMAT_VERSION, type ProgressData } from '@/types/progress'

/** Marks a file as a StackWise backup. */
const BACKUP_APP = 'stackwise'

/** Content of a backup file. A list, so more profiles fit in later. */
interface Backup {
  app: string
  version: number
  exportedAt: string
  profiles: ProgressData[]
}

/** Thrown when a file is not a valid backup. */
export class BackupError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BackupError'
  }
}

/** Turns saved progress into the text of a backup file. */
export function createBackup(profiles: ProgressData[]): string {
  const backup: Backup = {
    app: BACKUP_APP,
    version: PROGRESS_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    profiles,
  }
  return JSON.stringify(backup, null, 2)
}

/** Checks that an entry of a backup looks like saved progress. */
function isProgressData(entry: unknown): entry is ProgressData {
  const units = (entry as Partial<ProgressData> | null)?.units
  return typeof units === 'object' && units !== null && !Array.isArray(units)
}

/**
 * Reads the text of a backup file.
 * @throws BackupError if the file is no StackWise backup or has another version.
 */
export function parseBackup(text: string): ProgressData[] {
  let data: Partial<Backup>
  try {
    data = JSON.parse(text)
  } catch {
    throw new BackupError('Die Datei ist kein gültiges JSON.')
  }
  if (data.app !== BACKUP_APP) throw new BackupError('Die Datei ist kein StackWise-Backup.')
  if (data.version !== PROGRESS_FORMAT_VERSION) {
    throw new BackupError(`Backup-Version ${String(data.version)} wird nicht unterstützt.`)
  }
  if (!Array.isArray(data.profiles) || !data.profiles.every(isProgressData)) {
    throw new BackupError('Das Backup enthält keinen gültigen Fortschritt.')
  }
  return data.profiles
}

/** File name with today's date, e.g. stackwise-backup-2026-12-01.json. */
export function backupFileName(date = new Date()): string {
  return `stackwise-backup-${date.toISOString().slice(0, 10)}.json`
}
