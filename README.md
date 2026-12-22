# Vibe-code-o-phone

A small browser game: vibe code an app with a pretend AI on a chunky phone from the year 2000.

**Play it:** https://maksymstesev.github.io/vibe-code-a-phone/

Open `index.html` in a browser. There is no build step, server or sign-up.

| File | What it holds |
|---|---|
| `js/text.en.js` | Every word the player reads (copy this to add a language) |
| `js/font.js` | The pixel font |
| `js/lcd.js` | The phone screen |
| `js/phone.js` | The keys: mouse and touch only |
| `js/game.js` | The rules and all balance numbers |
| `js/sound.js` | Beeps, ringtone and vibration |
| `js/snake.js` | The hidden game |
| `js/main.js` | The screens, and what each key does on them |
| `css/style.css` | The handset and the computer and phone layouts |
| `docs/` | Specification and plan |

Tests need Node and Playwright: `node tests/round.test.js win` (or `bugs`, `limit`), `node tests/snake.test.js`, `node tests/sound.test.js`, `node tests/text.test.js`.

Fonts: Rubik and Shantell Sans, both under the SIL Open Font License (see `fonts/`).
