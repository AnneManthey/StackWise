import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import type { DeckOverview } from '@/services/overview'
import ProgressOverview from '../ProgressOverview.vue'

/** Builds a deck overview with the given status. */
function overview(id: string, status: DeckOverview['status']): DeckOverview {
  return {
    id,
    title: id.toUpperCase(),
    total: 10,
    known: status === 'inProgress' ? 3 : 0,
    percent: status === 'inProgress' ? 30 : 0,
    status,
    lastCompletion: status === 'finished' ? '2026-12-02T10:00:00.000Z' : null,
    units: [
      {
        key: { deckId: id, section: 'basics', mode: 'flashcard' },
        total: 10,
        known: 3,
        percent: 30,
        status: status === 'finished' ? 'finished' : 'inProgress',
        completions: status === 'finished' ? ['2026-12-02T10:00:00.000Z'] : [],
      },
    ],
  }
}

describe('ProgressOverview', () => {
  it('says so when nothing is done yet', () => {
    const wrapper = mount(ProgressOverview, { props: { decks: [overview('git', 'notStarted')] } })
    expect(wrapper.text()).toContain('0 von 1 Decks abgeschlossen')
    expect(wrapper.text()).toContain('Gerade ist nichts in Arbeit.')
    expect(wrapper.text()).toContain('Noch kein Deck abgeschlossen.')
  })

  it('lists decks in progress with their units', () => {
    const wrapper = mount(ProgressOverview, { props: { decks: [overview('git', 'inProgress')] } })
    expect(wrapper.get('.deck-title').text()).toBe('GIT')
    expect(wrapper.get('.deck-percent').text()).toBe('30 %')
    expect(wrapper.text()).toContain('Basics, Karteikarten: 3 von 10 gewusst')
  })

  it('draws a progress bar for the deck and one for each unit', () => {
    const wrapper = mount(ProgressOverview, { props: { decks: [overview('git', 'inProgress')] } })
    const bars = wrapper.findAll('progress')
    expect(bars).toHaveLength(2)
    expect(bars[1]!.attributes('value')).toBe('3')
    expect(bars[1]!.attributes('max')).toBe('10')
  })

  it('shows an earlier completion next to the current run', () => {
    const deck = overview('git', 'inProgress')
    deck.units[0]!.completions = ['2026-12-01T09:00:00.000Z']
    const wrapper = mount(ProgressOverview, { props: { decks: [deck] } })
    expect(wrapper.text()).toContain(
      'Basics, Karteikarten: einmal abgeschlossen, zuletzt am 1. Dez. 2026, Durchgang 2, 3 von 10 gewusst',
    )
  })

  it('lists completed decks with the date and counts them', () => {
    const decks = [overview('git', 'finished'), overview('css', 'notStarted')]
    const wrapper = mount(ProgressOverview, { props: { decks } })
    expect(wrapper.text()).toContain('1 von 2 Decks abgeschlossen')
    expect(wrapper.text()).toContain('GIT')
    expect(wrapper.text()).toContain('zuletzt abgeschlossen am 2. Dez. 2026')
  })
})
