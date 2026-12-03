import { describe, expect, it } from 'vitest'
import type { Card, Deck, Section, Term } from '@/types/deck'
import type { UnitKey } from '@/types/progress'
import {
  applyAnswer,
  emptyProgress,
  isUnitFinished,
  newRun,
  pickNext,
  planUnits,
  recordAnswer,
  restartRun,
  startRun,
  startUnit,
  syncWithItems,
  unitKey,
} from '../session'

/** Builds a card with the given id, section and typed answers. */
function card(id: string, section: Section = 'level1', typedAnswers: string[] = []): Card {
  return {
    id,
    question: id,
    answer: id,
    explanation: '',
    choices: [],
    typedAnswers,
    terms: [],
    section,
  }
}

/** Builds a deck with the given cards. */
function deck(id: string, cards: Card[], terms: Term[] = []): Deck {
  return { version: 2, id, title: id, description: '', language: 'en', cards, terms }
}

const key: UnitKey = { deckId: 'git', section: 'basics', mode: 'flashcard' }

/** Unit with three open items. */
function newUnit() {
  return newRun(key, ['a', 'b', 'c'])
}

describe('planUnits', () => {
  it('makes one unit per deck and section in learning order', () => {
    const git = deck('git', [card('a', 'level1'), card('b', 'basics'), card('c', 'basics')])
    const plan = planUnits([git], 'flashcard')
    expect(plan.map((u) => u.key.section)).toEqual(['basics', 'level1'])
    expect(plan[0]?.cards.map((c) => c.id)).toEqual(['b', 'c'])
  })

  it('leaves out cards that do not fit the mode, and empty units', () => {
    const git = deck('git', [card('a', 'basics'), card('b', 'level1', ['git init'])])
    const plan = planUnits([git], 'typed')
    expect(plan.map((u) => unitKey(u.key))).toEqual(['git/level1/typed'])
  })
})

describe('planUnits with a section filter', () => {
  it('keeps only the chosen sections', () => {
    const deckOf = deck('git', [card('a', 'basics'), card('b', 'level1'), card('c', 'level2')])
    const plan = planUnits([deckOf], 'flashcard', ['basics', 'level2'])
    expect(plan.map((u) => u.key.section)).toEqual(['basics', 'level2'])
  })
})

describe('planUnits with terms', () => {
  const term: Term = {
    id: 'term-a',
    term: 'Branch',
    definition: 'A line of work.',
    section: 'basics',
  }
  const git = deck('git', [card('a', 'basics', ['x'])], [term])

  it('adds the terms of a section to the flashcard unit as cards', () => {
    const [unit] = planUnits([git], 'flashcard')
    expect(unit?.cards.map((c) => c.id)).toEqual(['a', 'term-a'])
    const shown = unit?.cards[1]
    expect(shown?.question).toBe('Branch')
    expect(shown?.answer).toBe('A line of work.')
  })

  it('does not ask terms in multiple choice or typed mode', () => {
    expect(planUnits([git], 'multipleChoice')[0]?.cards.map((c) => c.id)).toEqual(['a'])
    expect(planUnits([git], 'typed')[0]?.cards.map((c) => c.id)).toEqual(['a'])
  })

  it('makes a flashcard unit for a section that only has terms', () => {
    const onlyTerms = deck('css', [], [{ ...term, section: 'level2' }])
    expect(planUnits([onlyTerms], 'flashcard').map((u) => u.key.section)).toEqual(['level2'])
    expect(planUnits([onlyTerms], 'typed')).toEqual([])
  })
})

describe('startUnit', () => {
  it('begins a new run for an unknown unit', () => {
    const unit = startUnit(undefined, key, ['a', 'b'])
    expect(unit.open).toEqual(['a', 'b'])
    expect(unit.completions).toEqual([])
  })

  it('continues an unfinished run and syncs it with the items', () => {
    const saved = recordAnswer(newUnit(), 'a', true)
    const unit = startUnit(saved, key, ['a', 'c', 'd'])
    expect(unit.known).toEqual(['a'])
    expect(unit.open).toEqual(['c', 'd'])
  })

  it('begins the next run after a finished one and keeps the completions', () => {
    let saved = newRun(key, ['a'])
    saved = recordAnswer(saved, 'a', true)
    const unit = startUnit(saved, key, ['a', 'b'])
    expect(unit.open).toEqual(['a', 'b'])
    expect(unit.known).toEqual([])
    expect(unit.completions).toHaveLength(1)
  })
})

describe('syncWithItems', () => {
  it('drops removed items and adds new ones to open', () => {
    const saved = recordAnswer(newRun(key, ['a', 'b']), 'a', true)
    const synced = syncWithItems(saved, ['a', 'c'])
    expect(synced.known).toEqual(['a'])
    expect(synced.open).toEqual(['c'])
  })
})

describe('recordAnswer', () => {
  it('moves a correct answer to known', () => {
    const unit = recordAnswer(newUnit(), 'b', true)
    expect(unit.open).toEqual(['a', 'c'])
    expect(unit.known).toEqual(['b'])
  })

  it('keeps a wrong answer open', () => {
    expect(recordAnswer(newUnit(), 'b', false).open).toEqual(['a', 'b', 'c'])
  })

  it('stores a completion when the last item is known', () => {
    let unit = newUnit()
    for (const id of ['a', 'b']) unit = recordAnswer(unit, id, true)
    expect(unit.completions).toEqual([])
    unit = recordAnswer(unit, 'c', true)
    expect(isUnitFinished(unit)).toBe(true)
    expect(unit.completions).toHaveLength(1)
  })

  it('ignores an item that is not open, so nothing is counted twice', () => {
    let unit = newRun(key, ['a'])
    unit = recordAnswer(unit, 'a', true)
    expect(recordAnswer(unit, 'a', true).completions).toHaveLength(1)
  })
})

describe('pickNext', () => {
  it('does not repeat the previous item if others are open', () => {
    const unit = recordAnswer(newUnit(), 'c', true)
    for (let i = 0; i < 20; i++) expect(pickNext([unit], 'a')).toBe('b')
  })

  it('repeats the previous item if it is the only one left', () => {
    let unit = recordAnswer(newUnit(), 'a', true)
    unit = recordAnswer(unit, 'b', true)
    expect(pickNext([unit], 'c')).toBe('c')
  })

  it('picks from the open piles of all units', () => {
    const other = newRun({ ...key, section: 'level1' }, ['x'])
    const done = recordAnswer(newRun(key, ['a']), 'a', true)
    expect(pickNext([done, other])).toBe('x')
  })

  it('returns nothing when all units are finished', () => {
    expect(pickNext([recordAnswer(newRun(key, ['a']), 'a', true)])).toBeUndefined()
  })
})

describe('runs over several units', () => {
  const plan = planUnits([deck('git', [card('a', 'basics'), card('b', 'level1')])], 'flashcard')

  it('records an answer only in the unit with the given key', () => {
    const data = applyAnswer(startRun(emptyProgress(), plan), 'git/basics/flashcard', 'a', true)
    expect(data.units['git/basics/flashcard']?.known).toEqual(['a'])
    expect(data.units['git/level1/flashcard']?.known).toEqual([])
  })

  it('keeps the progress of a unit in another mode', () => {
    const typed = planUnits([deck('git', [card('a', 'basics', ['x'])])], 'typed')
    const first = applyAnswer(startRun(emptyProgress(), plan), 'git/basics/flashcard', 'a', true)
    const second = startRun(first, typed)
    expect(second.units['git/basics/flashcard']?.known).toEqual(['a'])
    expect(second.units['git/basics/typed']?.open).toEqual(['a'])
  })

  it('restarts every unit and keeps the completions', () => {
    let data = applyAnswer(startRun(emptyProgress(), plan), 'git/basics/flashcard', 'a', true)
    data = restartRun(data, plan)
    expect(data.units['git/basics/flashcard']?.open).toEqual(['a'])
    expect(data.units['git/basics/flashcard']?.completions).toHaveLength(1)
  })
})
