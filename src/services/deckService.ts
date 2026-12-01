import { DECK_FORMAT_VERSION, type Deck, type DeckIndex } from '@/types/deck'

/** Base URL of the deck files. Swap it for an API URL later. */
const DECKS_URL = `${import.meta.env.BASE_URL}decks/`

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
    throw new DeckError(`Could not reach ${url}`)
  }
  if (!response.ok) throw new DeckError(`Could not load ${url} (${response.status})`)
  try {
    return await response.json()
  } catch {
    throw new DeckError(`${url} is not valid JSON`)
  }
}

/**
 * Checks that data is an object with a supported format version.
 * @throws DeckError if the version is missing or not supported.
 */
function assertVersion(data: unknown, name: string): asserts data is Record<string, unknown> {
  if (typeof data !== 'object' || data === null) {
    throw new DeckError(`${name} is not an object`)
  }
  const version = (data as Record<string, unknown>).version
  if (version !== DECK_FORMAT_VERSION) {
    throw new DeckError(`${name} has unsupported version ${String(version)}`)
  }
}

/**
 * Checks that the given fields of an object are arrays.
 * @throws DeckError naming the first field that is not an array.
 */
function assertArrays(data: Record<string, unknown>, fields: string[], name: string): void {
  for (const field of fields) {
    if (!Array.isArray(data[field])) {
      throw new DeckError(`${name} is missing the list "${field}"`)
    }
  }
}

/** Loads the list of all available decks. */
export async function loadDeckIndex(): Promise<DeckIndex> {
  const data = await fetchJson(`${DECKS_URL}index.json`)
  assertVersion(data, 'Deck index')
  assertArrays(data, ['decks'], 'Deck index')
  return data as unknown as DeckIndex
}

/**
 * Loads one deck file.
 * @param file Path relative to the decks folder, as listed in the index.
 */
export async function loadDeck(file: string): Promise<Deck> {
  const data = await fetchJson(`${DECKS_URL}${file}`)
  assertVersion(data, `Deck ${file}`)
  assertArrays(data, ['cards', 'terms'], `Deck ${file}`)
  return data as unknown as Deck
}
