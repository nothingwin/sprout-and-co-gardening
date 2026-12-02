// SPROUT & CO. — game state and rules.
// One spring season: 150 seconds shown as a 30-day calendar. Plant, water, harvest.
// Chains reward fast fingers: harvests within 3 seconds of each other stack a chain,
// every link past the second pays bonus coins, and the big moments (FULL BLOOM,
// PANEN BESAR, chain milestones, the 200-coin GOAL) shout a callout across the garden.
import { CROPS } from './plants.js';
import { Particles } from './particles.js';
import { plotCenter, plotXY, PLOT_W, PLOT_H } from './layout.js';
import { loadBest, saveBest, loadMuted } from './storage.js';
import { GardenAudio } from './audio.js';

export const GOAL = 200;
export const SEASON = 150;
export const DAYS = 30;

export function dayOf(timeLeft) {
  const elapsed = SEASON - Math.max(0, timeLeft);
  return Math.min(DAYS, Math.floor(elapsed / (SEASON / DAYS)) + 1);
}

export function gradeFor(coins) {
  if (coins >= 260) return 'S';
  if (coins >= GOAL) return 'A';
  if (coins >= 150) return 'B';
  if (coins >= 100) return 'C';
  return 'D';
}

export class Game {
  constructor() {
    this.audio = new GardenAudio(loadMuted());
    this.particles = new Particles();
    this.best = loadBest();
    this.state = 'title'; // title | playing | over
    this.pointer = { x: 512, y: 320, inside: false };
    this.frozen = false; // staged screenshot mode: render, never simulate
    this.reset();
  }

  reset() {
    this.coins = 20;
    this.earned = 20; // coins on hand + spent is tracked via harvestedValue instead
    this.harvestedValue = 0;
    this.harvested = 0;
    this.basket = [0, 0, 0];
    this.timeLeft = SEASON;
    this.selected = 0;
    this.plots = Array.from({ length: 9 }, () => ({ plant: null, weed: false }));
    this.crow = null;
    this.spawnT = 5;
    this.chain = { count: 0, t: 0, best: 0 };
    this.callout = null;
    this.events = ['Spring arrives. The beds are ready.'];
    this.watering = null; // {plot, t} while the can is pouring
    this.goalHit = false;
    this.bloomCheered = false;
    this.stats = { planted: 0, watered: 0, weeds: 0, swats: 0, biggest: 0 };
    this.newBest = false;
    this.particles.list.length = 0;
    this.particles.texts.length = 0;
  }

  start() {
    this.reset();
    this.state = 'playing';
    this.audio.unlock();
    this.audio.click();
  }

  finish() {
    this.state = 'over';
    this.newBest = saveBest(this.coins, this.harvested, this.chain.best);
    if (this.newBest) this.best = loadBest();
    this.audio.fanfare(this.coins >= GOAL);
  }

  logEvent(text) {
    this.events.unshift(text);
    if (this.events.length > 4) this.events.length = 4;
  }

  shout(text, sub = '', color = '#ffe66d', ttl = 1.6) {
    this.callout = { text, sub, color, t: 0, ttl };
    this.audio.callout();
  }

  plantAt(i) {
    const c = CROPS[this.selected];
    if (this.coins < c.cost) {
      this.particles.addText(...Object.values(plotCenter(i)), 'Need ' + c.cost + ' coins!', '#ff9d8a', 18);
      return;
    }
    this.coins -= c.cost;
    this.plots[i].plant = { type: this.selected, stage: 0, prog: 0, watered: false, thirsty: false };
    this.stats.planted++;
    this.audio.plant();
    const { x, y } = plotCenter(i);
    this.particles.poof(x, y + 52, 6);
    this.checkBloom();
  }

  waterAt(i) {
    // The can pours for a moment; droplets land, then the plant drinks.
    this.watering = { plot: i, t: 0.55 };
    const { x, y } = plotCenter(i);
    this.particles.splash(x - 6, y - 6, 18);
    this.audio.water();
  }

  applyWater(i) {
    const p = this.plots[i].plant;
    if (!p) return;
    p.watered = true;
    p.thirsty = false;
    this.stats.watered++;
  }

  harvestAt(i) {
    const p = this.plots[i].plant;
    const c = CROPS[p.type];
    const { x, y } = plotCenter(i);
    // Chain: a harvest inside the window extends it, and links past x2 pay a bonus.
    this.chain.count = this.chain.t > 0 ? this.chain.count + 1 : 1;
    this.chain.t = 3;
    this.chain.best = Math.max(this.chain.best, this.chain.count);
    const bonus = this.chain.count > 2 ? (this.chain.count - 2) * 2 : 0;
    const total = c.sell + bonus;
    this.coins += total;
    this.harvestedValue += total;
    this.harvested++;
    this.basket[p.type]++;
    this.stats.biggest = Math.max(this.stats.biggest, total);
    this.plots[i].plant = null;
    if (this.crow && this.crow.plot === i) this.crow = null;
    this.particles.petals(x, y - 10, c.fruit, 20);
    this.particles.sparkle(x, y - 30, 12);
    this.particles.addText(x, y - 58, '+' + total, '#ffe66d', 26);
    this.audio.harvest(this.chain.count);
    if (total >= 40) {
      this.shout('PANEN BESAR +' + total + '!', c.name + ' harvest' + (bonus ? ' · chain bonus +' + bonus : ''), '#ffb703');
    } else if (this.chain.count === 3 || this.chain.count === 5 || this.chain.count === 8) {
      this.shout('HARVEST CHAIN x' + this.chain.count + '!', 'Keep them coming — bonuses grow!', '#7bf1a8');
    }
    if (!this.goalHit && this.coins >= GOAL) {
      this.goalHit = true;
      this.shout('GOAL ' + GOAL + ' REACHED!', 'Master gardener pace — now beat your best!', '#ffe66d', 2);
      this.logEvent('Goal of ' + GOAL + ' coins reached!');
    }
    this.logEvent('Harvested ' + c.name + ' (+' + total + ')');
  }

  checkBloom() {
    if (this.bloomCheered) return;
    const grown = this.plots.filter(pl => pl.plant && pl.plant.stage >= 2).length;
    const planted = this.plots.filter(pl => pl.plant).length;
    if (planted === 9 && grown >= 7) {
      this.bloomCheered = true;
      this.shout('FULL BLOOM!', 'All nine beds are growing strong', '#ff9de2', 2);
      this.logEvent('FULL BLOOM — the whole garden is alive!');
    }
  }

  tap(px, py) {
    this.audio.unlock();
    if (this.state !== 'playing') { this.start(); return; }
    // Side-panel seed cards (must match SEED_CARD_Y in render.js).
    for (let i = 0; i < 3; i++) {
      const cx = 762, cy = 108 + i * 80;
      if (px >= cx && px <= cx + 232 && py >= cy && py <= cy + 72) {
        this.selected = i;
        this.audio.click();
        return;
      }
    }
    // Mute button (top-right of the HUD).
    if (px >= 972 && px <= 1012 && py >= 10 && py <= 48) { this.toggleMute(); return; }
    // Plots.
    for (let i = 0; i < 9; i++) {
      const { x, y } = plotXY(i);
      if (px < x || px > x + PLOT_W || py < y || py > y + PLOT_H) continue;
      const pl = this.plots[i];
      if (this.crow && this.crow.plot === i) {
        this.crow = null;
        this.stats.swats++;
        this.audio.swat();
        const c = plotCenter(i);
        this.particles.poof(c.x, c.y - 30, 12);
        this.particles.addText(c.x, c.y - 64, 'SWAT!', '#ffd166', 22);
        this.logEvent('Crow swatted away!');
        return;
      }
      if (pl.weed) {
        pl.weed = false;
        this.stats.weeds++;
        this.audio.swat();
        const c = plotCenter(i);
        this.particles.poof(c.x + 60, c.y + 40, 10);
        this.particles.addText(c.x + 40, c.y + 10, 'Weed pulled', '#b8e6a0', 17);
        return;
      }
      if (!pl.plant) { this.plantAt(i); return; }
      const p = pl.plant;
      if (p.stage === 3) { this.harvestAt(i); return; }
      if (!p.watered || p.thirsty) { this.waterAt(i); return; }
      return;
    }
  }

  toggleMute() {
    const m = !this.audio.muted;
    this.audio.setMuted(m);
    try { localStorage.setItem('sprout-and-co.muted.v1', m ? '1' : '0'); } catch { /* ignore */ }
  }

  key(k) {
    if (k >= '1' && k <= '3') this.selected = +k - 1;
    else if (k === 'm' || k === 'M') this.toggleMute();
    else if (k === 'r' || k === 'R') this.start();
    else if ((k === ' ' || k === 'Enter') && this.state !== 'playing') this.start();
  }

  update(dt) {
    if (this.frozen) return;
    this.particles.update(dt);
    if (this.callout) {
      this.callout.t += dt;
      if (this.callout.t >= this.callout.ttl) this.callout = null;
    }
    if (this.state !== 'playing') return;

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) { this.timeLeft = 0; this.finish(); return; }

    if (this.chain.t > 0) {
      this.chain.t -= dt;
      if (this.chain.t <= 0) this.chain.count = 0;
    }
    if (this.watering) {
      this.watering.t -= dt;
      if (this.watering.t <= 0) { this.applyWater(this.watering.plot); this.watering = null; }
    }

    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnT = 5 + Math.random() * 4;
      const open = this.plots.map((p, i) => i).filter(i => !this.plots[i].weed);
      if (open.length && Math.random() < 0.75) {
        this.plots[open[(Math.random() * open.length) | 0]].weed = true;
      }
      const ripe = this.plots.map((p, i) => i).filter(i => this.plots[i].plant && this.plots[i].plant.stage === 3);
      if (ripe.length && !this.crow && Math.random() < 0.55) {
        this.crow = { plot: ripe[(Math.random() * ripe.length) | 0], t: 3.5 };
        this.audio.caw();
        this.logEvent('A crow is eyeing your ripe crop!');
      }
    }
    if (this.crow) {
      this.crow.t -= dt;
      const target = this.plots[this.crow.plot].plant;
      if (!target || target.stage < 3) this.crow = null;
      else if (this.crow.t <= 0) {
        this.plots[this.crow.plot].plant = null;
        this.crow = null;
        this.shout('CROW ATTACK!', 'It stole a ripe crop — swat faster next time', '#ff9d8a', 1.4);
        this.logEvent('The crow stole a crop!');
      }
    }
    for (const pl of this.plots) {
      const p = pl.plant;
      if (!p || p.stage >= 3 || pl.weed) continue;
      p.prog += dt * (p.watered ? 1.9 : 0.8) / CROPS[p.type].grow * 3;
      if (!p.watered && p.prog > 0.4 && Math.random() < dt * 0.25) p.thirsty = true;
      if (p.prog >= p.stage + 1) {
        p.stage++;
        p.prog = p.stage;
        p.watered = false;
        p.thirsty = p.stage < 3 && Math.random() < 0.5;
        if (p.stage === 3) this.logEvent(CROPS[p.type].name + ' is ripe — tap to harvest!');
      }
    }
  }
}
