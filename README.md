# Don't Tell Mummy!

A 2D comedy strategy game for the browser. Open `index.html` to play. There is nothing to install or build.

## Folders

| Path | What it holds |
| --- | --- |
| `index.html` | The page that loads the game |
| `css/tokens.css` | Colours, fonts and the five skies (morning to midnight) |
| `css/components.css` | Buttons, bubbles, cards, meter, timer, combo, stars, modal, toast |
| `css/screens.css` | Layout for each screen, plus the tablet and phone rules |
| `js/art.js` | Every character, prop and icon, drawn as SVG |
| `js/content.js` | Cast, twists, rumours and level settings: edit the jokes here |
| `js/engine.js` | The rules, with no page code |
| `js/audio.js` | Synthesised sound and music |
| `js/components.js`, `js/screens.js`, `js/game.js`, `js/main.js` | Reusable parts, screens, one round of play, input |
| `assets/svg`, `assets/png` | Exported artwork with transparent backgrounds |
| `assets/fonts` | Modak and Baloo 2 (Ek Type, SIL Open Font License) |
| `screens/` | A picture of every screen, desktop and phone |
| `tools/` | Balance simulator, asset exporter, screenshot script |

## Rules

- The rumour starts 100% believable. It must reach Mummy under 20%.
- Each turn, pick one of three neighbours. Each adds a twist to the sentence.
- A new listener raises the combo. A repeat resets it (except Headphones Uncle).
- A neighbour in a window touching Fact-Check Uncle's loses some effect, because he overhears.
- Fact-Check Uncle undoes your last twist, but doubles the next one.
- If the timer runs out, the weakest twist is used and the combo is lost.

## Run locally

Open `index.html` in a modern browser. No package manager, build step, server, account or network connection is required. For a local static server, run `python -m http.server 8000` from this folder and open `http://localhost:8000`.

## Controls

- Mouse or touch: choose one of the three neighbour cards.
- Keyboard: `1`, `2`, or `3` chooses a card.
- `Escape`: pause or close the active dialog.
- Settings: toggle sound effects, music, no-rush mode and first-time character introductions.

## Checks

Run these from the project folder with Node.js installed:

```sh
node tools/check-project.js
node tests/smoke.test.js
node tools/balance.js
```

The smoke test runs 5,000 deterministic seeded rounds (35,000 neighbour picks) and checks board, offer, score, believability and ending invariants. The balance simulator compares random and greedy play across all five levels.

## Notes

- Daily scores are retained by date (the latest 30 entries), rather than replacing the previous day's result.
- Saved progress is validated before use; malformed or unavailable local storage falls back to a fresh save.
- The game uses local artwork, local fonts and synthesised audio. It makes no external API calls.

## Jump to a screen

Add one of these to the address: `#menu` `#modes` `#how` `#cast` `#play` `#result-win` `#result-suspicious` `#result-trouble`

Keys: 1, 2, 3 pick a twist. Escape pauses.
