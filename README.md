# Ember & Tide Duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/kontentok413-pixel/ember-tide-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/kontentok413-pixel/ember-tide-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard)

An original 1v1 tactical card duel against **The Cartographer**, built with zero external dependencies using offline HTML5 Canvas, ES modules, procedural vector card art, and WebAudio sound effects.

## How to Play

- **Goal:** Reduce The Cartographer's life total from **30** to **0** before yours drops to **0**.
- **Energy & Turns:** You begin with **3** max energy on Turn 1, increasing by **+1** each turn up to **8**, and draw **2** cards each turn (starting hand of **5**). Shield absorbs incoming damage until your next turn starts.
- **Four Suits (Colour & Shape):**
  - **Ember** (Orange Flame): Direct burst damage. *Resonance (2+ in a turn):* **+3 bonus damage**.
  - **Tide** (Blue Wave): Tempo, damage, and card draw. *Resonance:* **Draw 1 card + 2 damage**.
  - **Leaf** (Green Leaf): Restoration and sustain. *Resonance:* **Heal +3 life & +2 shield**.
  - **Stone** (Violet Diamond): Heavy wards and energy surges. *Resonance:* **+4 shield & +1 energy**.
- **Controls:**
  - **Click** a highlighted card in your hand (or press **1–7**) to play it.
  - **End Turn** button (or **Space** / **Enter**) to pass to The Cartographer.
  - **H** toggles the tactical help overlay, **M** toggles procedural audio, **R** restarts the duel.

## Run Commands

Serve and play locally in a browser:

```bash
node serve.ts
# or specify a custom port:
node serve.ts --port 3000
```

Package the submission output and `dossier.json`:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Referral: `x941ctam` — https://make.fun/r/x941ctam
