/**
 * True when the main input is a mouse or trackpad. Moving the focus into a
 * card on a touch screen would open the keyboard or draw a ring nobody asked for.
 */
export function hasFinePointer(): boolean {
  return window.matchMedia?.('(pointer: fine)').matches ?? false
}
