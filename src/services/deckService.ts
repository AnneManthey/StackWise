import { isDemoMode } from '@/services/demo'
import {
  DECK_FORMAT_VERSION,
  INDEX_FORMAT_VERSION,
  SECTIONS,
  type Deck,
  type DeckIndex,
} from '@/types/deck'

/** Folder of the deck files. Swap it for an API URL later. */
const DECKS_FOLDER = `${import.meta.env.BASE_URL}decks/`

/** Folder of the placeholder decks that development mode can show instead. */
const DEMO_FOLDER = `${import.meta.env.BASE_URL}decks-demo/`

/** Base URL of the deck files, the placeholder decks in demo mode. */
function decksUrl(): string {
  return isDemoMode() ? DEMO_FOLDER : DECKS_FOLDER
}

/** Thrown when a deck file cannot be loaded or has an invalid format. */
export class DeckError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DeckError'
  }
}

/**
 * Fetches a JSON file and parses it.
 * @throws DeckError if the request fails or the body is not valid JSON.
 */
async function fetchJson(url: string): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(url)
  } catch {
    throw new DeckError(`${url} ist nicht erreichbar`)
  }
  if (!response.ok) throw new DeckError(`${url} konnte nicht geladen werden (${response.status})`)
  try {
    return await response.json()
  } catch {
    throw new DeckError(`${url} ist kein gültiges JSON`)
  }
}

/**
 * Checks that data is an object with the expected format version.
 * @throws DeckError if the version is missing or not supported.
 */
function assertVersion(
  data: unknown,
  expected: number,
  name: string,
): asserts data is Record<string, unknown> {
  if (typeof data !== 'object' || data === null) {
    throw new DeckError(`${name} ist kein Objekt`)
  }
  const version = (data as Record<string, unknown>).version
  if (version !== expected) {
    throw new DeckError(`${name} hat eine nicht unterstützte Version ${String(version)}`)
  }
}

/**
 * Checks that the given fields of an object are arrays.
 * @throws DeckError naming the first field that is not an array.
 */
function assertArrays(data: Record<string, unknown>, fields: string[], name: string): void {
  for (const field of fields) {
    if (!Array.isArray(data[field])) {
      throw new DeckError(`${name}: Die Liste "${field}" fehlt`)
    }
  }
}

/**
 * Checks that every entry of a list has a known section.
 * @throws DeckError naming the first entry with a missing or unknown section.
 */
function assertSections(entries: unknown[], list: string, name: string): void {
  for (const entry of entries) {
    const { id, section } = entry as { id?: unknown; section?: unknown }
    if (!SECTIONS.includes(section as (typeof SECTIONS)[number])) {
      throw new DeckError(`${name}: "${String(id)}" in "${list}" hat keinen gültigen Abschnitt`)
    }
  }
}

/**
 * Checks that every deck belongs to a category listed in the index.
 * @throws DeckError naming the first deck with a missing or unknown category.
 */
function assertCategories(data: Record<string, unknown>): void {
  const ids = (data.categories as { id?: unknown }[]).map((c) => c.id)
  for (const deck of data.decks as { id?: unknown; category?: unknown }[]) {
    if (!ids.includes(deck.category)) {
      throw new DeckError(`Deck-Index: "${String(deck.id)}" hat keine gültige Kategorie`)
    }
  }
}

/** Loads the list of all available decks. */
export async function loadDeckIndex(): Promise<DeckIndex> {
  const data = await fetchJson(`${decksUrl()}index.json`)
  assertVersion(data, INDEX_FORMAT_VERSION, 'Deck index')
  assertArrays(data, ['categories', 'decks'], 'Deck index')
  assertCategories(data)
  return data as unknown as DeckIndex
}

/**
 * Loads one deck file.
 * @param file Path relative to the decks folder, as listed in the index.
 */
export async function loadDeck(file: string): Promise<Deck> {
  const data = await fetchJson(`${decksUrl()}${file}`)
  const name = `Deck ${file}`
  assertVersion(data, DECK_FORMAT_VERSION, name)
  assertArrays(data, ['cards', 'terms'], name)
  assertSections(data.cards as unknown[], 'cards', name)
  assertSections(data.terms as unknown[], 'terms', name)
  return data as unknown as Deck
}
