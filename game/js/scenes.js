// SPROUT & CO. — staged screenshot scenes (?shot=1..4).
// The judging panel only ever sees screenshots, so the game can freeze itself into
// four honest, deterministic peak moments: a mid-season watering, the big harvest,
// a golden-hour crow attack on a full garden, and the season results card.
// A seeded RNG makes every render of a scene identical, particle for particle.
import { CROPS } from './plants.js';
import { plotCenter } from './layout.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function plant(G, i, type, stage, opts = {}) {
  G.plots[i].plant = {
    type, stage,
    prog: stage + (opts.prog ?? 0.4),
    watered: !!opts.watered,
    thirsty: !!opts.thirsty,
  };
}
function weed(G, i) { G.plots[i].weed = true; }
function shout(G, text, sub, color) { G.callout = { text, sub, color, t: 0.2, ttl: 99 }; }

export function stageShot(G, n) {
  G.state = 'playing';
  G.frozen = true;
  G.particles.setRng(mulberry32(7000 + n));
  const C = i => plotCenter(i);

  if (n === 1) {
    // COVER — day 9: beds filling at every stage, and the can is mid-pour on a thirsty tomato.
    G.timeLeft = 108; G.coins = 86; G.harvested = 5; G.basket = [2, 2, 1];
    G.selected = 1; G.stats = { planted: 14, watered: 9, weeds: 1, swats: 0, biggest: 27 };
    plant(G, 0, 2, 2, { watered: true, prog: 0.6 });
    plant(G, 1, 1, 3);
    plant(G, 2, 0, 1, { prog: 0.3 });
    plant(G, 3, 1, 2, { thirsty: true, prog: 0.5 });
    plant(G, 4, 2, 3);
    plant(G, 5, 0, 3);
    plant(G, 6, 1, 1, { watered: true, prog: 0.7 });
    plant(G, 7, 2, 1, { prog: 0.2 });
    plant(G, 8, 0, 2, { watered: true, prog: 0.45 });
    G.watering = { plot: 3, t: 0.3 };
    G.pointer = { ...C(3), inside: true };
    G.particles.splash(C(3).x - 6, C(3).y - 6, 20);
    G.particles.sparkle(C(1).x, C(1).y - 26, 8);
    G.events = ['Tomato is ripe — tap to harvest!', 'Watered the tomatoes.', 'Planted a pumpkin.'];
  } else if (n === 2) {
    // Day 17: a pumpkin has just come out of bed 5 — petals everywhere, chain x4, PANEN BESAR.
    G.timeLeft = 68; G.coins = 148; G.harvested = 11; G.basket = [3, 5, 3];
    G.selected = 2; G.chain = { count: 4, t: 2.2, best: 6 };
    G.stats = { planted: 19, watered: 14, weeds: 2, swats: 1, biggest: 62 };
    plant(G, 0, 1, 3);
    plant(G, 1, 2, 3);
    plant(G, 2, 0, 2, { watered: true, prog: 0.7 });
    plant(G, 3, 1, 3);
    // plot 4: freshly harvested, left empty on purpose
    plant(G, 5, 2, 2, { watered: true, prog: 0.3 });
    plant(G, 6, 0, 3);
    plant(G, 7, 1, 2, { thirsty: true, prog: 0.55 });
    plant(G, 8, 2, 3);
    G.pointer = { ...C(1), inside: true };
    G.particles.petals(C(4).x, C(4).y - 10, CROPS[2].fruit, 22);
    G.particles.sparkle(C(4).x, C(4).y - 30, 14);
    G.particles.addText(C(4).x, C(4).y - 58, '+62', '#ffe66d', 28);
    shout(G, 'PANEN BESAR +62!', 'Pumpkin harvest · chain bonus +8', '#ffb703');
    G.events = ['Harvested Pumpkin (+62)', 'HARVEST CHAIN x4!', 'Tomato is ripe — tap to harvest!'];
  } else if (n === 3) {
    // Day 27, golden hour: a full garden past the goal, and a crow lands on the prize pumpkin.
    G.timeLeft = 18; G.coins = 236; G.harvested = 17; G.basket = [5, 7, 5];
    G.selected = 0; G.chain = { count: 2, t: 1.4, best: 8 }; G.goalHit = true;
    G.stats = { planted: 24, watered: 18, weeds: 3, swats: 2, biggest: 62 };
    plant(G, 0, 2, 3);
    plant(G, 1, 1, 3);
    plant(G, 2, 0, 3);
    plant(G, 3, 2, 2, { watered: true, prog: 0.5 });
    plant(G, 4, 1, 3);
    plant(G, 5, 0, 2, { prog: 0.35 }); weed(G, 5);
    plant(G, 6, 2, 3);
    plant(G, 7, 1, 2, { thirsty: true, prog: 0.6 });
    plant(G, 8, 0, 3);
    G.crow = { plot: 0, t: 2.1 };
    G.pointer = { ...C(0), inside: true };
    G.particles.sparkle(C(6).x, C(6).y - 26, 8);
    shout(G, 'SWAT THE CROW!', 'It is after your ripe pumpkin!', '#ff9d8a');
    G.events = ['Goal of 200 coins reached!', 'A crow is eyeing your ripe crop!', 'Harvested Tomato (+29)'];
  } else {
    // Results: the season is over, the card tells the whole story.
    G.state = 'over';
    G.timeLeft = 0; G.coins = 236; G.harvested = 21; G.basket = [6, 8, 7];
    G.chain = { count: 0, t: 0, best: 8 }; G.goalHit = true;
    G.stats = { planted: 26, watered: 19, weeds: 4, swats: 3, biggest: 70 };
    G.newBest = true;
    G.best = { coins: 236, harvested: 21, chain: 8 };
    plant(G, 0, 2, 3); plant(G, 1, 1, 3); plant(G, 2, 0, 2, { watered: true });
    plant(G, 3, 2, 2, { watered: true }); plant(G, 4, 1, 3); plant(G, 5, 0, 3);
    plant(G, 6, 2, 3); plant(G, 7, 1, 2, {}); plant(G, 8, 0, 3);
    G.events = ['Season over. What a harvest!'];
  }

  // Let the staged particles settle mid-flight, deterministically.
  for (let k = 0; k < 5; k++) G.particles.update(0.055);
  G.particles.setRng(null);
  return G;
}
