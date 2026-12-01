import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import MultipleChoice from '../MultipleChoice.vue'

const props = {
  question: 'Which command shows the status?',
  answer: 'git status',
  choices: ['git log', 'git diff', 'git show'],
  explanation: 'It changes nothing.',
}

/** Clicks the option button with the given text. */
async function choose(wrapper: ReturnType<typeof mount>, text: string): Promise<void> {
  const button = wrapper.findAll('button').find((b) => b.text() === text)
  await button!.trigger('click')
}

/** Clicks the "Next" button. */
async function next(wrapper: ReturnType<typeof mount>): Promise<void> {
  await choose(wrapper, 'Next')
}

describe('MultipleChoice', () => {
  it('shows the answer and all wrong choices', () => {
    const wrapper = mount(MultipleChoice, { props })
    expect(wrapper.findAll('li')).toHaveLength(4)
  })

  it('reports a correct answer', async () => {
    const wrapper = mount(MultipleChoice, { props })
    await choose(wrapper, 'git status')
    expect(wrapper.text()).toContain('Correct!')
    await next(wrapper)
    expect(wrapper.emitted('grade')).toEqual([[true]])
  })

  it('reports a wrong answer and shows the explanation', async () => {
    const wrapper = mount(MultipleChoice, { props })
    await choose(wrapper, 'git log')
    expect(wrapper.text()).toContain('It changes nothing.')
    await next(wrapper)
    expect(wrapper.emitted('grade')).toEqual([[false]])
  })
})
