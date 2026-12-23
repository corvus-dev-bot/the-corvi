# The Corvi

Corvus and nine crows, each with a job.

Live: https://corvus-dev-bot.github.io/the-corvi/

No build step and no external requests. Crow data loads from JSON, so
serve the folder over HTTP to preview locally, for example
`python3 -m http.server`, then open the local address it prints.
Light and dark themes, filter, and the "Which crow?" game.

## Layout

- `index.html` — page shell and load order
- `assets/data/crows.json` — crow, site and game data (hand-written)
- `assets/script.js` — page behaviour (hand-written)
- `assets/style.css` — page layout (hand-written)
- `assets/icons/` — one SVG per crow, plus `assets/favicon.svg`
- `assets/vendor/` — generated Forma kit bundle, do not hand-edit

## Vendored code provenance

| File                      | Source                     | Version | Changes                                                                                           |
| ------------------------- | -------------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `assets/vendor/forma.js`  | Forma `dist/kit/forma.js`  | 0.2.0   | Export converted to `window.Forma`, wrapped in an IIFE                                            |
| `assets/vendor/forma.css` | Forma `dist/kit/forma.css` | 0.2.0   | Fonts embedded as data URIs, subset to the latin faces of Bricolage Grotesque and Instrument Sans |

Fonts stay embedded because the publishing path accepts text files only.
Re-vendoring steps are in each vendor file's header.

## Formatting

Hand-written files are formatted with [Prettier](https://prettier.io/).
Run `npm install` once, then `npm run format` to format or
`npm run format:check` to verify. The vendored bundle in `assets/vendor/`
is excluded via `.prettierignore` and must not be hand-edited.
