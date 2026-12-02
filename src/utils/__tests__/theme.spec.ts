import { describe, expect, it } from 'vitest'
import { otherTheme, resolveTheme } from '../theme'

describe('resolveTheme', () => {
  it('follows the system when nothing is stored', () => {
    expect(resolveTheme(null, true)).toBe('dark')
    expect(resolveTheme(null, false)).toBe('light')
  })

  it('prefers the stored choice over the system', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('ignores an invalid stored value', () => {
    expect(resolveTheme('blue', true)).toBe('dark')
  })
})

describe('otherTheme', () => {
  it('flips between light and dark', () => {
    expect(otherTheme('light')).toBe('dark')
    expect(otherTheme('dark')).toBe('light')
  })
})
