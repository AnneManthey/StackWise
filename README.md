# StackWise

A topic-independent learning app with flashcards, multiple choice and typed answers. Questions you get wrong come back until you know them.

Work in progress.

## Tech stack

- Vue 3 with TypeScript
- Vite
- Vue Router, Pinia
- Vitest, ESLint, Prettier

## Getting started

Requires Node.js 22.18 or newer.

```sh
npm install
npm run dev
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm run test:unit` | Run unit tests |
| `npm run lint` | Lint and fix |
| `npm run format` | Format with Prettier |

## Project structure

```
public/decks/    Deck files (JSON), loaded at runtime
src/components/  Reusable UI components
src/services/    Data access (decks, progress storage)
src/stores/      Pinia stores for app state
src/types/       TypeScript types
src/views/       Pages (home, learn, result)
```
