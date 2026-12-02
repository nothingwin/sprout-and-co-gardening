# sprout-and-co-gardening

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/nothingwin/sprout-and-co-gardening/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/nothingwin/sprout-and-co-gardening/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**SPROUT & CO.** — a 30-day gardening sprint on one 1024×640 landscape stage.
3 crops, 9 beds, 1 watering can: plant turnips, tomatoes and pumpkins, water the
thirsty ones, pull weeds, swat crows off your ripe fruit, and bank **200 coins
before spring ends**.

## What's in the garden

- **A real season calendar** — 150 seconds mapped to 30 spring days, one pip per
  day in the HUD, with a golden-hour tint as the season runs out.
- **Harvest chains** — harvests within 3 seconds stack a chain; links past ×2 pay
  bonus coins, and the big moments shout across the beds: `FULL BLOOM!`,
  `PANEN BESAR +62!`, `HARVEST CHAIN x5!`, `GOAL 200 REACHED!`.
- **A gardener's hand** — the cursor carries the tool the moment needs: a seed
  packet over empty beds, the watering can over thirsty plants (it pours, with
  droplet particles), a harvest basket over ripe ones.
- **Synth everything** — WebAudio water splashes, plucked harvest arpeggios that
  climb with your chain, coin chimes, crow caws and a slow garden music loop.
  No audio files. `M` or the HUD speaker mutes.
- **A season that remembers** — the results card grades you (S/A/B/C/D) and your
  best season is kept in `localStorage` and shown on the title screen.
- **Particles everywhere** — watering splashes, harvest petal bursts, coin
  sparkles, floating `+62` payouts.

## Layout of the code

`game/` is a plain static site (ES modules, no build step, no network):

| File | Job |
| --- | --- |
| `game/index.html` | the stage: one 1024×640 canvas |
| `game/js/layout.js` | shared geometry: HUD, beds, panel |
| `game/js/engine.js` | rules: growth, weeds, crows, chains, callouts, scoring |
| `game/js/render.js` | HUD + season calendar, beds, side panel, screens |
| `game/js/plants.js` | the three crops and every growth stage |
| `game/js/particles.js` | splashes, petals, sparkles, floating payouts |
| `game/js/audio.js` | the WebAudio synth: SFX + music loop |
| `game/js/storage.js` | best-season and mute persistence |
| `game/js/scenes.js` | deterministic `?shot=1..4` scenes the screenshots come from |
| `game/js/main.js` | bootstrap, input, frame loop |

Open `game/index.html?shot=2` to see the big-harvest moment frozen, exactly as
the cover screenshots were rendered.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=pn530k17&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
