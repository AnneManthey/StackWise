import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import TypedAnswer from '../TypedAnswer.vue'

const props = {
  question: 'Show the status?',
  acceptedAnswers: ['git status'],
  explanation: 'It changes nothing.',
}

/** Types the input and submits the form. */
async function answer(wrapper: ReturnType<typeof mount>, text: string): Promise<void> {
  await wrapper.get('input').setValue(text)
  await wrapper.get('form').trigger('submit')
}

describe('TypedAnswer', () => {
  it('reports a correct answer', async () => {
    const wrapper = mount(TypedAnswer, { props })
    await answer(wrapper, 'git status')
    expect(wrapper.text()).toContain('Correct!')
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('grade')).toEqual([[true]])
  })

  it('shows the solution after a wrong answer', async () => {
    const wrapper = mount(TypedAnswer, { props })
    await answer(wrapper, 'git log')
    expect(wrapper.text()).toContain('Solution: git status')
  })

  it('ignores empty input', async () => {
    const wrapper = mount(TypedAnswer, { props })
    await answer(wrapper, '   ')
    expect(wrapper.text()).not.toContain('Not quite.')
  })
})
