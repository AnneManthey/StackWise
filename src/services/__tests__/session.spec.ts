import { describe, expect, it } from 'vitest'
import { createSession, isFinished, pickNext, recordAnswer, restartSession } from '../session'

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
