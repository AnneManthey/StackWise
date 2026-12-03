import { describe, expect, it } from 'vitest'
import { backupFileName, BackupError, createBackup, parseBackup } from '../backup'
import { emptyProgress, startUnit } from '../session'

describe('backup', () => {
  it('restores the progress it exported', () => {
    const key = { deckId: 'git', section: 'basics', mode: 'typed' } as const
    const data = emptyProgress()
    data.units['git/basics/typed'] = startUnit(undefined, key, ['a', 'b'])
    expect(parseBackup(createBackup([data]))).toEqual([data])
  })

  it('rejects files from other apps', () => {
    expect(() => parseBackup('{"app":"other","version":2,"profiles":[]}')).toThrow(BackupError)
  })

  it('rejects invalid JSON', () => {
    expect(() => parseBackup('not json')).toThrow('kein gültiges JSON')
  })

  it('rejects an unsupported version, such as the old session backups', () => {
    expect(() => parseBackup('{"app":"stackwise","version":1,"sessions":[]}')).toThrow('Version 1')
  })

  it('rejects entries without units', () => {
    expect(() => parseBackup('{"app":"stackwise","version":2,"profiles":[{}]}')).toThrow(
      'keinen gültigen Fortschritt',
    )
  })

  it('puts the date into the file name', () => {
    expect(backupFileName(new Date('2026-12-01T10:00:00Z'))).toBe(
      'stackwise-backup-2026-12-01.json',
    )
  })
})
