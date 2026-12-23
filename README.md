# Relay Grid

A daily 5-letter chained word puzzle across **18 curated categories** built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, **Lucide Icons**, and procedural **Web Audio API** sound effects.

Live at https://kabindraa17.github.io/relay-grid/ · Portfolio at https://kabindraa17.github.io/.

## How it works

- **Relay Lock:** Guess any valid 5-letter word on Row 1. On Rows 2–6, Column 1 is pre-filled and locked with the **last letter** of your previous guess (`CRANE → EPOCH`).
- **1× Chain Break:** Shatter the padlock once per game (Normal Mode) to start a row with any letter.
- **18 Categories:** Each category has its own Mulberry32-seeded Daily Word per local calendar date (`2026-01-01` epoch) with independent `localStorage` mid-game persistence, while any word in the shared global dictionary can be guessed to steer the chain.
- **Hard Mode (`⚡`):** Zero Chain Breaks, strict hint reuse (with Relay Lock precedence on Column 1), and a `1.5×` Relay Score multiplier.
- **Dead-End Safety:** Blocks guesses whose ending letter has no valid continuation word (unless it wins or is the final attempt).

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
