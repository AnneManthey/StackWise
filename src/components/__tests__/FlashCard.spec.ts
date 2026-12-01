import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FlashCard from '../FlashCard.vue'

const props = { front: 'What is a commit?', back: 'A saved state.', note: 'Has a hash.' }

describe('FlashCard', () => {
  it('hides the back until revealed', async () => {
    const wrapper = mount(FlashCard, { props })
    expect(wrapper.text()).not.toContain('A saved state.')
    await wrapper.get('button').trigger('click')
    expect(wrapper.text()).toContain('A saved state.')
    expect(wrapper.text()).toContain('Has a hash.')
  })

  it('emits the self-assessment', async () => {
    const wrapper = mount(FlashCard, { props })
    await wrapper.get('button').trigger('click')
    await wrapper.findAll('button')[1]!.trigger('click')
    expect(wrapper.emitted('grade')).toEqual([[true]])
  })
})
