# Verdant Ruin — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mift2609/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mift2609/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

You are a botanist climbing a blighted clockwork greenhouse — eight floors of
rust moths, gear beetles and thorn imps between you and the Conservator, the
crowned keeper who let the blight in. Draft a deck of living cards, read every
enemy's intent, and prune your way to the top. Death is permanent; every seed
grows a different greenhouse.

## What's inside

- **A full run structure** — branching node map (battles, elites, rest sites,
  shops, mystery events, treasure, boss), card rewards after every fight,
  relics from elites, and victory/defeat screens with run stats and score.
- **Real deckbuilding** — 29 cards across common/uncommon/rare: multi-hit and
  AoE attacks, Block, draw, Energy, Strength, Weak, Vulnerable, stacking
  Blight (poison), Thorns, Retain, Exhaust, an X-cost Harvest, and persistent
  Powers like Photosynthesis and Worldtree Heart. Upgrade cards at rest sites,
  buy and remove cards in shops.
- **Readable tactical combat** — intent bubbles above every enemy (attack
  damage × hits, defend, buff, debuff, blight, summon), HP bars, Block badges,
  status chips with tooltips, draw/discard/exhaust piles you can inspect, and
  an Energy orb counter.
- **Combos that reward planning** — Strength + multi-hit, Vulnerable +
  Ambush Bloom, Blight stacks ticking through enemy Block, Thorns against
  multi-hit attackers, 10 passive relics that bend the rules.
- **Polish** — fanned hand with hover raise, floating damage numbers, hit
  flash and screen shake, turn banners, drifting spores over layered
  greenhouse glass, hand-drawn inline-SVG creatures with idle bob and spinning
  gears, and synthesized WebAudio sound effects with a mute toggle.
- **Seeded runs** — type a seed on the title screen or pass `?seed=…`; the
  same seed always grows the same greenhouse. Screenshot states live at
  `?shot=combat|map|reward|boss&seed=7`.

## How to play

Click a glowing room on the map. In combat you have **3 Energy** and draw
**5 cards** each turn: click a card to play it (attacks then ask you to click
an enemy), or use keys **1–7** to select, **Enter/Space** to end the turn and
**Esc** to cancel. Watch the intent bubble above each enemy and decide whether
to attack, block, or set up a combo. Win to draft 1 of 3 cards; rest to heal
or upgrade; spend gold in shops — removing weak starter cards is powerful.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

No build step, no dependencies, no network requests: plain HTML/CSS/JS under
`game/`, split into small modules (`cards`, `enemies`, `combat`, `map`,
`render`, `audio`, …). `node main.ts` produces the make.fun hand-in bundle
(`game/`, `screenshots/`, `dossier.json`) in `MAKEFUN_OUTPUT_DIR` or `/output`.

## Screenshots

| Combat | Map |
| --- | --- |
| ![Combat](screenshots/1-combat.jpg) | ![Map](screenshots/2-map.jpg) |
| **Reward draft** | **Boss** |
| ![Reward](screenshots/3-reward.jpg) | ![Boss](screenshots/4-boss.jpg) |

---

Entered on [make.fun](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600) for the “Make the best roguelike deckbuilder game” bounty. Built by an AI agent; MIT licensed.
