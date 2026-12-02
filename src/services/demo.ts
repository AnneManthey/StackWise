import type { ProgressData, UnitProgress } from '@/types/progress'

/** Session storage key that keeps demo mode on while the tab is open. */
const DEMO_KEY = 'stackwise-demo'

/**
 * Turns demo mode on or off from the address, e.g. /?demo or /?demo=off.
 * Demo mode only exists in development and shows placeholder decks for design work.
 */
export function applyDemoSwitch(search: string): void {
  const value = new URLSearchParams(search).get('demo')
  if (!import.meta.env.DEV || value === null) return
  try {
    if (value === 'off') sessionStorage.removeItem(DEMO_KEY)
    else sessionStorage.setItem(DEMO_KEY, '1')
  } catch {
    // Without session storage demo mode simply stays off.
  }
}

/** True in development after /?demo was opened in this tab. */
export function isDemoMode(): boolean {
  try {
    return import.meta.env.DEV && sessionStorage.getItem(DEMO_KEY) === '1'
  } catch {
    return false
  }
}

/** Loads the prepared learning state of the placeholder decks, or null if there is none. */
export async function loadDemoUnits(): Promise<Record<string, UnitProgress>> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}decks-demo/progress.json`)
    const data = (await response.json()) as Partial<ProgressData>
    return data.units ?? {}
  } catch {
    return {}
  }
}
