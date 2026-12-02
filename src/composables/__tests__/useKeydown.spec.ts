import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { isTypingTarget, useKeydown } from '../useKeydown'

/** Mounts a tiny component that listens to keys with the given handler. */
function mountWith(handler: (key: string) => void) {
  const Probe = defineComponent({
    setup() {
      useKeydown(handler)
      return () => h('div', [h('input')])
    },
  })
  return mount(Probe, { attachTo: document.body })
}

describe('useKeydown', () => {
  it('passes plain key presses to the handler', () => {
    const handler = vi.fn<(key: string) => void>()
    const wrapper = mountWith(handler)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '2' }))
    expect(handler).toHaveBeenCalledWith('2', expect.any(KeyboardEvent))
    wrapper.unmount()
  })

  it('ignores presses with Ctrl and presses inside an input', () => {
    const handler = vi.fn<(key: string) => void>()
    const wrapper = mountWith(handler)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', ctrlKey: true }))
    wrapper
      .get('input')
      .element.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }))
    expect(handler).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('stops listening after unmount', () => {
    const handler = vi.fn<(key: string) => void>()
    mountWith(handler).unmount()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '1' }))
    expect(handler).not.toHaveBeenCalled()
  })
})

describe('isTypingTarget', () => {
  it('recognises text fields only', () => {
    expect(isTypingTarget(document.createElement('input'))).toBe(true)
    expect(isTypingTarget(document.createElement('button'))).toBe(false)
    expect(isTypingTarget(null)).toBe(false)
  })
})
