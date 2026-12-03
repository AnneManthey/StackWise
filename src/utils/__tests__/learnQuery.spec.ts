import { describe, expect, it } from 'vitest'
import type { DeckIndex } from '@/types/deck'
import { buildLearnQuery, parseLearnQuery } from '../learnQuery'

const index: DeckIndex = {
  version: 2,
  categories: [{ id: 'stack', title: 'My stack' }],
  decks: [
    { id: 'git', title: 'Git', description: '', file: 'git.json', category: 'stack' },
    { id: 'css', title: 'CSS', description: '', file: 'css.json', category: 'stack' },
  ],
}

describe('learn query', () => {
  it('reads back what it built', () => {
    const query = buildLearnQuery(['git', 'css'], 'typed')
    const selection = parseLearnQuery(query, index)
    expect(selection?.decks.map((d) => d.id)).toEqual(['git', 'css'])
    expect(selection?.mode).toBe('typed')
  })

  it('ignores unknown deck ids', () => {
    const selection = parseLearnQuery({ decks: 'git,nope', mode: 'flashcard' }, index)
    expect(selection?.decks.map((d) => d.id)).toEqual(['git'])
  })

  it('returns null without a known deck', () => {
    expect(parseLearnQuery({ decks: 'nope', mode: 'flashcard' }, index)).toBeNull()
    expect(parseLearnQuery({ mode: 'flashcard' }, index)).toBeNull()
  })

  it('returns null for an unknown mode', () => {
    expect(parseLearnQuery({ decks: 'git', mode: 'mixed' }, index)).toBeNull()
    expect(parseLearnQuery({ decks: 'git' }, index)).toBeNull()
  })
})
