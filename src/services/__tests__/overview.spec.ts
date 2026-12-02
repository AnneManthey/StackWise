import { describe, expect, it, vi } from 'vitest'
import type { Card, Deck, Section } from '@/types/deck'
import type { ProgressData } from '@/types/progress'
import { overviewOfDeck, percentOf } from '../overview'
import { applyAnswer, emptyProgress, newRun, restartRun, planUnits, startRun } from '../session'

/** Builds a card that can be asked in every mode. */
function card(id: string, section: Section = 'basics'): Card {
  return {
    id,
    question: id,
    answer: id,
    explanation: '',
    choices: [],
    typedAnswers: ['x'],
    terms: [],
    section,
  }
}

const deck: Deck = {
  version: 2,
  id: 'git',
  title: 'Git',
  description: '',
  language: 'en',
  cards: [card('a'), card('b'), card('c', 'level1')],
  terms: [],
}

/** Progress with all units of the deck started, in every mode. */
function started(): ProgressData {
  const modes = ['flashcard', 'multipleChoice', 'typed'] as const
  return modes.reduce((data, mode) => startRun(data, planUnits([deck], mode)), emptyProgress())
}

/** Marks a card as known in the given unit. */
function know(data: ProgressData, unit: string, id: string): ProgressData {
  return applyAnswer(data, `git/${unit}`, id, true)
}

describe('percentOf', () => {
  it('rounds to whole percent and handles an empty total', () => {
    expect(percentOf(1, 3)).toBe(33)
    expect(percentOf(0, 0)).toBe(0)
  })
})

describe('overviewOfDeck', () => {
  it('has one unit per section and mode, ordered by section then mode', () => {
    const units = overviewOfDeck(deck, emptyProgress()).units
    expect(units.map((u) => `${u.key.section}/${u.key.mode}`)).toEqual([
      'basics/flashcard',
      'basics/multipleChoice',
      'basics/typed',
      'level1/flashcard',
      'level1/multipleChoice',
      'level1/typed',
    ])
  })

  it('is not started without saved progress', () => {
    const overview = overviewOfDeck(deck, emptyProgress())
    expect(overview.status).toBe('notStarted')
    expect(overview.percent).toBe(0)
  })

  it('is not started when runs exist but nothing was answered', () => {
    expect(overviewOfDeck(deck, started()).status).toBe('notStarted')
  })

  it('is in progress after a first answer and shows the percentage', () => {
    const overview = overviewOfDeck(deck, know(started(), 'basics/flashcard', 'a'))
    expect(overview.status).toBe('inProgress')
    expect(overview.known).toBe(1)
    expect(overview.total).toBe(9)
  })

  it('counts a wrong answer as work in progress', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-02T10:00:00Z'))
    const data = started()
    vi.setSystemTime(new Date('2026-12-02T10:00:05Z'))
    const answered = applyAnswer(data, 'git/basics/flashcard', 'a', false)
    vi.useRealTimers()
    expect(overviewOfDeck(deck, answered).status).toBe('inProgress')
  })

  it('finishes a unit when all its cards are known, and notes the completion', () => {
    let data = know(started(), 'level1/flashcard', 'c')
    data = know(know(data, 'basics/flashcard', 'a'), 'basics/flashcard', 'b')
    const units = overviewOfDeck(deck, data).units
    expect(units[0]?.status).toBe('finished')
    expect(units[0]?.completions).toHaveLength(1)
    expect(overviewOfDeck(deck, data).status).toBe('inProgress')
  })

  it('finishes the deck when every unit is finished', () => {
    let data = started()
    for (const mode of ['flashcard', 'multipleChoice', 'typed']) {
      for (const id of ['a', 'b']) data = know(data, `basics/${mode}`, id)
      data = know(data, `level1/${mode}`, 'c')
    }
    const overview = overviewOfDeck(deck, data)
    expect(overview.status).toBe('finished')
    expect(overview.percent).toBe(100)
    expect(overview.lastCompletion).not.toBeNull()
  })

  it('shows the next run as in progress and keeps the completion', () => {
    let data = know(started(), 'level1/flashcard', 'c')
    data = restartRun(data, planUnits([deck], 'flashcard'))
    const unit = overviewOfDeck(deck, data).units.find((u) => u.key.section === 'level1')
    expect(unit?.known).toBe(0)
    expect(unit?.status).toBe('inProgress')
    expect(unit?.completions).toHaveLength(1)
  })

  it('ignores saved cards that no longer exist in the deck', () => {
    const data = emptyProgress()
    data.units['git/level1/flashcard'] = {
      ...newRun({ deckId: 'git', section: 'level1', mode: 'flashcard' }, ['gone']),
      known: ['gone'],
      open: [],
    }
    const unit = overviewOfDeck(deck, data).units.find(
      (u) => u.key.mode === 'flashcard' && u.key.section === 'level1',
    )
    expect(unit?.known).toBe(0)
  })
})
