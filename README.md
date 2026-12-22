# MIDNIGHT VAULT — Escape the Clockmaker's Study

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/chip31041/midnight-vault-escape-room-/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/chip31041/midnight-vault-escape-room-/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room escape game for the make.fun "Make the best escape room game"
contest. You are locked in a clockmaker's study at midnight. The vault
door has three locks — a brass padlock, a keypad and a symbol dial — and
every clue is hiding in plain sight in the single frame: the grandfather
clock stopped at 11:47, a note pinned to the painting ("the time the
moon stopped…"), and three symbol-marked books on the shelf.

## Play

Serve the `game/` folder with any static server, or:

    node serve.ts        # then open localhost:8080

No build step, no network requests, no external assets: the room is
hand-drawn Canvas 2D and every sound is synthesized with WebAudio.

- Mouse: search the room, select inventory items, work the locks.
- Keyboard: digits for the keypad, arrow keys + Enter for the dial,
  H for a progressive hint, R to restart, M to mute, Esc to step back.

## The puzzle chain

1. **Brass padlock** — the brass key is buried in the potted plant's soil.
2. **Keypad** — the clock stopped at 11:47 and the note says "the time
   the moon stopped": enter `1147`.
3. **Symbol dial** — the marked book spines read Moon → Star → Sun.

Side chain: a screwdriver in the desk drawer opens the vent, which hides
a spare gear collectible. Open all three locks and the door swings wide
on the dawn; your time, hints and gear earn a star rating.

## Layout

- `game/index.html` — page shell; `game/src/` holds the modules:
  `layout.js` (stage geometry + hotspots), `puzzles.js` (state and the
  lock chain), `room-render.js` (the room), `ui.js` (HUD, inventory,
  close-up panels), `audio.js` (synthesized sfx), `shots.js`
  (screenshot scenes), `main.js` (boot, input, loop).
- `screenshots/` — four real frames, staged by `shots.json` via
  `?shot=room|keypad|dial|escape`; the first is the cover.
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes
  `dossier.json` with the vendored library in `vendor/`.
  Locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
