/** The two colour schemes of the app. */
export type Theme = 'light' | 'dark'

/** Key under which the learner's choice is stored in the browser. */
export const THEME_STORAGE_KEY = 'stackwise-theme'

/**
 * Decides which theme to show: the learner's stored choice wins,
 * otherwise the system setting is followed.
 */
export function resolveTheme(stored: string | null, systemDark: boolean): Theme {
  if (stored === 'light' || stored === 'dark') return stored
  return systemDark ? 'dark' : 'light'
}

/** The other theme, for the switch. */
export function otherTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark'
}
