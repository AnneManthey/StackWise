# StackWise design plan

Written on 2026-12-02 for step B of `docs/build-prompt.md`. It works within `MASTER.md` (Minimalism and Swiss style, teal, Plus Jakarta Sans) and the brief: calm, focused and encouraging, light and dark mode with a switch.

## Tokens

Colour (light / dark):

| Name | Light | Dark | Use |
| --- | --- | --- | --- |
| Paper | `#F4F8F7` | `#0F1E1D` | page background |
| Surface | `#FFFFFF` | `#162827` | study card, tiles |
| Ink | `#134E4A` | `#E5F3F0` | text |
| Teal | `#0D9488` | `#2DD4BF` | progress fill, focus, selected outline |
| Teal strong | `#0F766E` | `#2DD4BF` | filled buttons (white text 5.5:1, dark mode uses dark text) |
| Ember | `#C2410C` | `#FDBA74` | "not quite yet", the only warm colour |

The master palette gives `#EA580C` as accent. It only reaches 3.6:1 on white, so text uses the darker `#C2410C`. The master background `#F0FDFA` is replaced by a quieter off-white, mint stays in tints only.

Type: Plus Jakarta Sans for everything, served from the project itself (variable font, `src/assets/fonts`), with a system font fallback. Scale 14 / 16 / 18 / 22 / 28 px, weights 400, 600, 700. Question text on the study card is the largest text on any page. Body text stays under 65 characters per line. Answers to terminal questions use the system monospace font.

Layout: one calm column, left-aligned text. The start page is two columns on desktop (choose on the left, progress on the right) and one column on mobile. The learn page and result page are a single narrow column of 40 rem.

Principles:

1. One memorable thing: the study card sits on a small stack of cards. The stack gets thinner as fewer cards remain open, so the picture itself shows progress.
2. Everything else is quiet: flat rows with hairline dividers instead of boxes, one accent colour, no gradients, no decoration.
3. Different jobs get different shapes: tiles 10 px, controls 8 px, study card 18 px, progress bars fully round.
4. Wrong answers are "not yet", never red alarms: ember colour, an icon and the words, so colour is never the only signal.
5. Motion only answers a click: 150 ms colour and width transitions, nothing on page load, nothing with reduced motion.

## Review against the brief

First draft: cream paper with a serif and a clay accent. Dropped, it is the generic look and clashes with the brief's teal system. Second draft: identical rounded white cards for decks, progress and backup. Dropped, replaced by flat rows and one real card. Third draft: all-caps labels above each section. Dropped, headings are sentence case. The stack of cards stayed because it comes from the product itself.
