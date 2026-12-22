# Vibe-code-o-phone

A small browser game: vibe code an app with a pretend AI on a chunky phone from the year 2000.

**Play it:** https://maksymstesev.github.io/vibe-code-a-phone/

Open `index.html` in a browser. There is no build step, server or sign-up.

| File | What it holds |
|---|---|
| `locales/` | Every word the player reads, one file per language |
| `js/i18n.js` | The list of languages and how each is drawn on the screen |
| `js/menu.js` | The language button |
| `js/volume.js` | The volume button and slider |
| `js/font.js` | The pixel font |
| `js/lcd.js` | The phone screen |
| `js/phone.js` | The keys: mouse and touch only |
| `js/game.js` | The rules and all balance numbers |
| `js/sound.js` | Beeps, ringtone and vibration |
| `js/snake.js` | The hidden game |
| `js/minis/` | The mini games, one file each |
| `js/main.js` | The screens, and what each key does on them |
| `css/style.css` | The handset and the computer and phone layouts |
| `docs/` | Specification and plan |
| `CHANGELOG.md` | What each version added |

## Publishing

GitHub Pages publishes every push. Run `python3 tools/stamp.py` first, so browsers do not mix old and new files.

## Languages

English, Chinese (Simplified), Hindi, Spanish, Modern Standard Arabic, French, Portuguese (Brazil), Ukrainian and Russian. To add one, copy `locales/en.js`, translate it and add a line in `js/i18n.js`. After changing the Chinese text, run `tools/build-fonts.py`.

## Tests

Tests need Node and Playwright: `node tests/round.test.js win` (or `bugs`, `limit`), `node tests/snake.test.js`, `node tests/sound.test.js`, `node tests/text.test.js`, `node tests/language.test.js`, `node tests/boost.test.js` (or `boost.test.js touch`), `node tests/desk.test.js`, `node tests/forum.test.js`, `node tests/minis.test.js` (or `minis.test.js squash`), `node tests/menu.test.js`, `node tests/volume.test.js` (or `volume.test.js touch`). Set `GAME_LANG=ru` (or another code) to play a test in that language.

Fonts: Rubik, Shantell Sans, Noto Sans Devanagari, Noto Sans Arabic and GNU Unifont, all under the SIL Open Font License (see `fonts/`).
