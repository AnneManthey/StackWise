import { onMounted, onUnmounted } from 'vue'

/** True if the key press happened where the learner is typing text. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/**
 * Calls the handler for plain key presses while the component is shown.
 * Presses with Ctrl, Alt or Meta, and presses while typing, are ignored,
 * so browser shortcuts and the answer field keep working.
 */
export function useKeydown(handler: (key: string, event: KeyboardEvent) => void): void {
  function onKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.altKey || event.metaKey || isTypingTarget(event.target)) return
    handler(event.key, event)
  }
  onMounted(() => window.addEventListener('keydown', onKeydown))
  onUnmounted(() => window.removeEventListener('keydown', onKeydown))
}
