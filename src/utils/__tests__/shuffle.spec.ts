import { describe, expect, it } from 'vitest'
import { shuffle } from '../shuffle'

describe('shuffle', () => {
  it('keeps all items', () => {
    const items = [1, 2, 3, 4, 5]
    expect(shuffle(items).sort()).toEqual(items)
  })

  it('does not change the original array', () => {
    const items = [1, 2, 3]
    shuffle(items)
    expect(items).toEqual([1, 2, 3])
  })
})
