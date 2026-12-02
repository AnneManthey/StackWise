import { afterEach, describe, expect, it, vi } from 'vitest'
import { DeckError, loadDeck, loadDeckIndex } from '../deckService'

/** Replaces the global fetch with one that answers with the given body. */
function mockFetch(body: unknown, status = 200): void {
  const response = new Response(JSON.stringify(body), { status })
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('loadDeckIndex', () => {
  it('returns the index when the format is valid', async () => {
    mockFetch({ version: 1, decks: [] })
    await expect(loadDeckIndex()).resolves.toEqual({ version: 1, decks: [] })
  })

  it('rejects an unsupported version', async () => {
    mockFetch({ version: 99, decks: [] })
    await expect(loadDeckIndex()).rejects.toThrow(DeckError)
  })
})

describe('loadDeck', () => {
  it('returns the deck when the format is valid', async () => {
    const deck = {
      version: 2,
      id: 'git',
      cards: [{ id: 'git-001', section: 'basics' }],
      terms: [{ id: 'term-git-commit', section: 'level1' }],
    }
    mockFetch(deck)
    await expect(loadDeck('git.json')).resolves.toEqual(deck)
  })

  it('rejects a deck in the old format version', async () => {
    mockFetch({ version: 1, id: 'git', cards: [], terms: [] })
    await expect(loadDeck('git.json')).rejects.toThrow('unsupported version 1')
  })

  it('rejects a deck without cards', async () => {
    mockFetch({ version: 2, id: 'git', terms: [] })
    await expect(loadDeck('git.json')).rejects.toThrow('missing the list "cards"')
  })

  it('rejects a card without a valid section', async () => {
    mockFetch({ version: 2, id: 'git', cards: [{ id: 'git-001', section: 'level9' }], terms: [] })
    await expect(loadDeck('git.json')).rejects.toThrow('"git-001" in "cards" has no valid section')
  })

  it('rejects a term without a section', async () => {
    mockFetch({ version: 2, id: 'git', cards: [], terms: [{ id: 'term-git-commit' }] })
    await expect(loadDeck('git.json')).rejects.toThrow('"term-git-commit" in "terms"')
  })

  it('rejects a missing file', async () => {
    mockFetch({}, 404)
    await expect(loadDeck('nope.json')).rejects.toThrow('(404)')
  })
})
