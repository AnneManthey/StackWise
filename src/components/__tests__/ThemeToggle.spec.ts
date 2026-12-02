import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ThemeToggle from '../ThemeToggle.vue'

afterEach(() => {
  delete document.documentElement.dataset.theme
  localStorage.clear()
})

describe('ThemeToggle', () => {
  it('starts with the theme the page already has', () => {
    document.documentElement.dataset.theme = 'dark'
    const wrapper = mount(ThemeToggle)
    expect(wrapper.get('button').attributes('aria-pressed')).toBe('true')
  })

  it('switches the theme and remembers the choice', async () => {
    document.documentElement.dataset.theme = 'light'
    const wrapper = mount(ThemeToggle)
    await wrapper.get('button').trigger('click')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('stackwise-theme')).toBe('dark')
    expect(wrapper.get('button').attributes('aria-pressed')).toBe('true')
  })
})
