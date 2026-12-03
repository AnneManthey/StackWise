import { describe, expect, it } from 'vitest'
import type { DeckIndex } from '@/types/deck'
import { groupDecks } from '../groupDecks'

const deck = (id: string, category: string) => ({
  id,
  title: id,
  description: '',
  file: `${id}.json`,
  category,
})

const index: DeckIndex = {
  version: 2,
  categories: [
    { id: 'stack', title: 'My stack' },
    { id: 'ai', title: 'AI' },
    { id: 'beyond', title: 'Beyond tech' },
  ],
  decks: [deck('git', 'stack'), deck('llm', 'ai'), deck('css', 'stack')],
}

describe('groupDecks', () => {
  it('groups decks by category in index order', () => {
    const groups = groupDecks(index)
    expect(groups.map((g) => g.category.id)).toEqual(['stack', 'ai'])
    expect(groups[0]?.decks.map((d) => d.id)).toEqual(['git', 'css'])
  })

  it('leaves out categories without decks', () => {
    expect(groupDecks(index).some((g) => g.category.id === 'beyond')).toBe(false)
  })
})
