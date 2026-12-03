import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import MultipleChoice from '../MultipleChoice.vue'

const props = {
  question: 'Which command shows the status?',
  answer: 'git status',
  choices: ['git log', 'git diff', 'git show'],
  explanation: 'It changes nothing.',
}

/** Text of a button without its key hint. */
function label(button: {
  text(): string
  find(selector: string): { exists(): boolean; text(): string }
}) {
  const option = button.find('.option-text')
  return option.exists() ? option.text() : button.text()
}

/** Clicks the option button with the given text. */
async function choose(wrapper: ReturnType<typeof mount>, text: string): Promise<void> {
  const button = wrapper.findAll('button').find((b) => label(b) === text)
  await button!.trigger('click')
}

/** Clicks the "Next" button. */
async function next(wrapper: ReturnType<typeof mount>): Promise<void> {
  await choose(wrapper, 'Weiter')
}

describe('MultipleChoice', () => {
  it('shows the answer and all wrong choices', () => {
    const wrapper = mount(MultipleChoice, { props })
    expect(wrapper.findAll('li')).toHaveLength(4)
  })

  it('reports a correct answer', async () => {
    const wrapper = mount(MultipleChoice, { props })
    await choose(wrapper, 'git status')
    expect(wrapper.text()).toContain('Richtig!')
    await next(wrapper)
    expect(wrapper.emitted('grade')).toEqual([[true]])
  })

  it('chooses an option with the number keys and goes on with Enter', async () => {
    const wrapper = mount(MultipleChoice, { props, attachTo: document.body })
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '1' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toMatch(/Richtig!|Nicht ganz\./)
    ;(document.activeElement as HTMLElement | null)?.blur()
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    expect(wrapper.emitted('grade')).toHaveLength(1)
    wrapper.unmount()
  })

  it('moves the focus to Next after answering', async () => {
    const wrapper = mount(MultipleChoice, { props, attachTo: document.body })
    await choose(wrapper, 'git log')
    await wrapper.vm.$nextTick()
    expect(document.activeElement?.textContent?.trim()).toBe('Weiter')
    wrapper.unmount()
  })

  it('reports a wrong answer and shows the explanation', async () => {
    const wrapper = mount(MultipleChoice, { props })
    await choose(wrapper, 'git log')
    expect(wrapper.text()).toContain('It changes nothing.')
    await next(wrapper)
    expect(wrapper.emitted('grade')).toEqual([[false]])
  })
})
