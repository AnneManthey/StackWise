# StackWise

StackWise is a learning app for technical terms and fundamentals in Web Developement. Content comes as JSON decks (Git, HTML & CSS, JavaScript, TypeScript, Angular, APIs & HTTP, Python, Django & DRF, how the web works, web security), each split into Basics and three levels. You learn in three ways: flashcards, multiple choice and typed answers. Cards you get wrong come back until you know them, and your progress is saved per deck, section and mode.

There is no backend. Decks are static files, progress lives in the browser.

## Quickstart

Prerequisites:

- Node.js `^22.18.0` or `>=24.12.0` (from `engines` in `package.json`)
- npm

```sh
git clone git@github.com:AnneManthey/StackWise.git
cd StackWise
npm install
npm run dev
```

Open the address Vite prints (`http://localhost:5173` by default).

## Usage

| Command              | Purpose                             |
| -------------------- | ----------------------------------- |
| `npm run dev`        | Start the dev server                |
| `npm run build`      | Type-check and build into `dist/`   |
| `npm run preview`    | Serve the production build locally  |
| `npm run type-check` | Type-check only                     |
| `npm run lint`       | Run oxlint and ESLint with auto-fix |
| `npm run format`     | Format `src/` with Prettier         |

On the start page:

1. Open the group you want (only "Mein Stack" is open on the first visit) and tick one or more decks.
2. Choose the difficulty: Basics, Level 1, 2 and/or 3. It applies to all chosen decks. Only Basics is on by default.
3. Choose a learn mode and press "Lernen starten".

The "Fortschritt" section shows which decks are completed or in progress. "Backup und Wiederherstellung" exports and imports the saved progress as a JSON file.

### Adding a deck

1. Add a deck file to `public/decks/`. It has `version: 2`, `id`, `title`, `description`, `language`, `reviewedAt`, a list of `cards` (`id`, `question`, `answer`, `explanation`, `choices`, `typedAnswers`, `terms`, `section`) and a list of `terms` (`id`, `term`, `definition`, `section`). `section` is one of `basics`, `level1`, `level2`, `level3`.
2. Register it in `public/decks/index.json` with `id`, `title`, `description`, `file` and a `category` that exists in the `categories` list of that file. Groups appear on the start page in the order of that list, empty ones are hidden.

The app validates decks when it loads them and shows an error if a file does not fit the format.

## Notes

- The interface and the deck content are German. Code, comments and this README are English.
- Progress is stored in the browser (IndexedDB). It is lost when site data is cleared, so use the backup export.
- The router uses history mode (`createWebHistory`). A static host has to serve `index.html` for unknown paths such as `/learn`.
- Learn modes: typed answers only use cards that have `typedAnswers`. Glossary terms appear in flashcard mode only.
- The open or closed state of the deck groups and the theme (light or dark) are remembered in `localStorage`.
- `/?demo` switches to placeholder decks from `public/decks-demo/` for design work. It only works in development, `/?demo=off` turns it off. The folder is git-ignored.
- `/impressum` and `/datenschutz` hold the legal notice and the privacy policy (German, linked in the footer). They contain the operator's contact details and name the hosting provider, so check them before deploying elsewhere.
- Design system and the build prompt used for the interface are in `design-system/stackwise/` and `docs/build-prompt.md`.

## Deployment

The build is a static site, so any web server works.

1. Run `npm run build`. The result is in `dist/` (the placeholder decks from `public/decks-demo/` are removed automatically).
2. Upload the contents of `dist/` to the web root of the (sub)domain, including the hidden `.htaccess`.
3. `public/.htaccess` is copied into `dist/`. For Apache it redirects to HTTPS and serves `index.html` for paths such as `/learn`, so reloading a page works. Other servers need an equivalent rule.

The app expects to run at the root of its domain, not in a sub-folder.

## Tests

```sh
npx vitest run
```

`npm run test:unit` starts Vitest in watch mode.

## Built with Claude

This project was built together with Claude (Claude Code). The interface follows `docs/build-prompt.md`, which uses these skills in this order: ui-ux-pro-max, frontend-design, impeccable, web-design-guidelines and webapp-testing.

## Author

Anne Manthey
