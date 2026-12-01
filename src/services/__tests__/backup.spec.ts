import { describe, expect, it } from 'vitest'
import { backupFileName, BackupError, createBackup, parseBackup } from '../backup'
import { createSession } from '../session'

describe('backup', () => {
  it('restores the sessions it exported', () => {
    const session = createSession(['git'], ['a', 'b'], 'typed')
    expect(parseBackup(createBackup([session]))).toEqual([session])
  })

  it('rejects files from other apps', () => {
    expect(() => parseBackup('{"app":"other","version":1,"sessions":[]}')).toThrow(BackupError)
  })

  it('rejects invalid JSON', () => {
    expect(() => parseBackup('not json')).toThrow('not valid JSON')
  })

  it('rejects an unsupported version', () => {
    expect(() => parseBackup('{"app":"stackwise","version":9,"sessions":[]}')).toThrow('version 9')
  })

  it('puts the date into the file name', () => {
    expect(backupFileName(new Date('2026-12-01T10:00:00Z'))).toBe(
      'stackwise-backup-2026-12-01.json',
    )
  })
})
