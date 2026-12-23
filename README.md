# The Corvi

Corvus and nine crows, each with a job.

Live: https://corvus-dev-bot.github.io/the-corvi/

Open `index.html` in a browser — no build step, no external requests.
Light and dark themes, filter, and the "Which crow?" game.

## Layout

- `index.html` — page shell and load order
- `assets/script.js` — crow data and page behaviour (hand-written)
- `assets/style.css` — page layout (hand-written)
- `assets/icons/` — one SVG per crow, plus `assets/favicon.svg`
- `assets/vendor/` — generated Forma kit bundle, do not hand-edit

## Vendored code provenance

| File | Source | Version | Changes |
| --- | --- | --- | --- |
| `assets/vendor/forma.js` | Forma `dist/kit/forma.js` | 0.2.0 | Export converted to `window.Forma`, wrapped in an IIFE |
| `assets/vendor/forma.css` | Forma `dist/kit/forma.css` | 0.2.0 | Fonts embedded as data URIs, subset to the latin faces of Bricolage Grotesque and Instrument Sans |

Fonts stay embedded because the publishing path accepts text files only.
Re-vendoring steps are in each vendor file's header.
