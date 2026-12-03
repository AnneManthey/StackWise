import { describe, expect, it } from 'vitest'
import { formatDate, formatTimes } from '../labels'

describe('formatDate', () => {
  it('writes the day of an ISO date in plain words', () => {
    expect(formatDate('2026-12-02T10:00:00.000Z')).toBe('2. Dez. 2026')
    expect(formatDate('2026-11-29T18:00:00.000Z')).toBe('29. Nov. 2026')
  })
})

describe('formatTimes', () => {
  it('says once for one and counts the rest', () => {
    expect(formatTimes(1)).toBe('einmal')
    expect(formatTimes(3)).toBe('3-mal')
  })
})
