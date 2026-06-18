# Arthur's Voyage — Pirate Spelling

An arcade-style spelling game for children aged 3–10. Pick a language (English, Spanish, or
French) and help **Arthur** the pirate spell words by tapping letter tiles into place. Each word is
shown as a picture and read aloud in the chosen language.

## Running

```bash
npm install
npm run dev      # start the dev server, then open the printed URL
```

## Other commands

```bash
npm run test     # unit tests (Vitest) for the spelling logic
npm run build    # type-check and produce a production build in dist/
npm run preview  # serve the production build
```

## How it works

- **Stack:** Vite + TypeScript + Phaser 3. Runs in any browser or tablet, no install for players.
- **Audio:** the Web Speech API reads each word in the selected language (degrades silently if no
  voice is installed).
- **Art:** Arthur, scenery, and UI are pixel art generated in code (`src/objects/artwork.ts`); word
  picture-clues use emoji.
- **Game rules** (word selection, shuffling, answer checking) are pure, unit-tested modules in
  `src/core/`; the Phaser scenes in `src/scenes/` are the presentation layer.

## Levels

- **Cabin Boy** (easy, ages 3–5) — short words, no distractor letters.
- **First Mate** (medium, ages 6–8) — longer words, one distractor letter.
- **Captain** (hard, ages 8–10) — longest words, two distractor letters.

Add or change words in `src/data/words.ts`.
