import { describe, expect, it } from 'vitest'
import {
  canResume,
  createSession,
  isFinished,
  pickNext,
  recordAnswer,
  restartSession,
  syncWithItems,
} from '../session'

describe('canResume', () => {
  it('accepts an unfinished session with the same decks and mode', () => {
    const saved = createSession(['git', 'css'], ['a'], 'typed')
    expect(canResume(saved, ['css', 'git'], 'typed')).toBe(true)
  })

  it('rejects a different mode, other decks or a finished session', () => {
    const saved = createSession(['git'], ['a'], 'typed')
    expect(canResume(saved, ['git'], 'flashcard')).toBe(false)
    expect(canResume(saved, ['css'], 'typed')).toBe(false)
    expect(canResume(recordAnswer(saved, 'a', true), ['git'], 'typed')).toBe(false)
  })
})

describe('syncWithItems', () => {
  it('drops removed items and adds new ones to open', () => {
    const saved = recordAnswer(createSession(['git'], ['a', 'b'], 'flashcard'), 'a', true)
    const synced = syncWithItems(saved, ['a', 'c'])
    expect(synced.known).toEqual(['a'])
    expect(synced.open).toEqual(['c'])
  })
})

/** Session with three open items. */
function newSession() {
  return createSession(['git'], ['a', 'b', 'c'], 'flashcard')
}

describe('session', () => {
  it('starts with all items open', () => {
    const session = newSession()
    expect(session.open).toEqual(['a', 'b', 'c'])
    expect(session.known).toEqual([])
  })

  it('moves a correct answer to known', () => {
    const session = recordAnswer(newSession(), 'b', true)
    expect(session.open).toEqual(['a', 'c'])
    expect(session.known).toEqual(['b'])
  })

  it('keeps a wrong answer open', () => {
    const session = recordAnswer(newSession(), 'b', false)
    expect(session.open).toEqual(['a', 'b', 'c'])
  })

  it('does not repeat the previous item if others are open', () => {
    const session = recordAnswer(newSession(), 'c', true)
    for (let i = 0; i < 20; i++) expect(pickNext(session, 'a')).toBe('b')
  })

  it('repeats the previous item if it is the only one left', () => {
    let session = recordAnswer(newSession(), 'a', true)
    session = recordAnswer(session, 'b', true)
    expect(pickNext(session, 'c')).toBe('c')
  })

  it('is finished when the open pile is empty', () => {
    let session = newSession()
    for (const id of ['a', 'b', 'c']) session = recordAnswer(session, id, true)
    expect(isFinished(session)).toBe(true)
    expect(pickNext(session)).toBeUndefined()
  })

  it('restarts with all items open', () => {
    const session = restartSession(recordAnswer(newSession(), 'a', true))
    expect(session.open.sort()).toEqual(['a', 'b', 'c'])
    expect(session.known).toEqual([])
  })
})
