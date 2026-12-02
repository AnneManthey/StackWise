Restyle an existing web app called StackWise, a learning app that trains technical terms and foundational knowledge. Topics are organised as decks of questions and glossary terms, which can be learned as flashcards, multiple choice or typed answers, with progress tracked per deck and section. It works like a vocabulary trainer, is designed for desktop use by a single learner and is built to be extended to any subject area and, later, other users. It should feel calm, focused and encouraging.

The app already works (Vue 3, TypeScript, Vite) but has no visual design yet. Do not change its behaviour or data format. Only add design, structure for styling and the features listed below. Always show the product name together with the tagline "Learn terms and fundamentals" so it is not confused with other products named Stackwise.

## Features

1. Start page: header with the name, the tagline and a dark mode switch. Then the deck selection as cards with title and description, a learn mode switch (Flashcards, Multiple choice, Typed answer) and a clear start button. Then the "Progress" section with the total ("x of y decks completed"), "In progress" (progress bars per deck and per unit, completions with date) and "Completed". At the bottom, visually quieter, the backup section with export and import.
2. Learn page: a progress bar instead of the plain "Known x of y" text. The card is centred and in focus, in three variants (flashcard, multiple choice, typed answer). After an answer, show clear right/wrong feedback and the explanation. Disabled buttons must stay clearly readable. A link back to the start page.
3. Result page: a short summary of the finished run, with "Learn again" and "Back to start".
4. Dark mode: follows the system setting on the first visit. The switch in the header overrides it and the choice is stored in the browser.

## Design process, in this exact order

Step A: Use the ui-ux-pro-max skill to generate a complete design system for this product. Persist it in the project with `--persist`, `-p "StackWise"` and `--output-dir` set to the project root, so it lives in `design-system/`. Use the Vue stack guidance where available.

Step B: Use the frontend-design skill to write a design plan that works within that design system. Check the plan against this brief, then apply it to every page. Keep all numbers and small text highly readable.

Step C: Once the pages are restyled, run /impeccable critique, fix what it finds, then run /impeccable polish. If the impeccable launcher fails on Windows, follow the skill's fallback and continue without it.

Step D: Use the web-design-guidelines skill to review every page and fix all high and medium severity issues.

Step E: Use the webapp-testing skill to screenshot every page in light and dark mode at 390px and 1440px wide. Fix every layout problem and confirm each fix with new screenshots.

## Engineering requirements

- Stack: Vue 3 with TypeScript and Vite, plain CSS with custom properties as design tokens. No new packages without asking first. No backend.
- Create three to four placeholder decks (for example HTML and CSS, JavaScript, Terminal) with a few cards each and a prepared learning state, so the start page and progress section look populated. Keep them out of the real deck index, in a separate demo folder that is listed in `.gitignore`, and load them only in development, for example via a query parameter.
- Make every page fully responsive and accessible (keyboard navigation, visible focus, sufficient contrast in both colour schemes).
- Follow the project conventions: English code, comments and commit messages, JSDoc for functions, at most 14 lines per function, comments explain why rather than what, Prettier formatting. The existing tests, type check and lint must stay green, and new logic gets tests.
- Do not commit or push unless explicitly asked.

## Working mode

Work autonomously through all steps. Test the app yourself before declaring completion. Do not stop after creating a mockup or partial prototype. At the end, give a short summary of what was built, what each design step changed, and anything that could not be verified.
