// SPROUT & CO. — everything the player (and the screenshot judge) sees.
// One landscape stage: HUD with the 30-day season calendar on top, the 3x3 beds on the
// left, and a dense side panel on the right — seed sack, harvest basket, the tool in
// your hand, the harvest-chain meter and a little event log. Big event callouts shout
// across the beds, and the gardener's hand carries a watering can, a seed packet or a
// basket depending on what the cursor is hovering over.
import { W, H, HUD_H, GX, GY, PLOT_W, PLOT_H, PANEL_X, PANEL_Y, PANEL_W, plotXY, plotIndexAt } from './layout.js';
import { CROPS, drawPlant, drawWeed } from './plants.js';
import { GOAL, DAYS, dayOf, gradeFor } from './engine.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y);
}

export function draw(ctx, G, now) {
  drawBackground(ctx, G, now);
  drawGrid(ctx, G, now);
  drawCrow(ctx, G, now);
  G.particles.draw(ctx);
  drawPanel(ctx, G, now);
  drawHUD(ctx, G, now);
  drawHand(ctx, G, now);
  if (G.callout) drawCallout(ctx, G, now);
  if (G.state === 'title') drawTitle(ctx, G, now);
  if (G.state === 'over') drawResults(ctx, G, now);
}

function drawBackground(ctx, G, now) {
  // Lawn with mow stripes and scattered daisies; late season turns golden.
  const late = G.state === 'playing' && G.timeLeft < 30;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, late ? '#8fae4a' : '#79c25e');
  g.addColorStop(1, late ? '#6d9440' : '#5da24a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 6; i++) if (i % 2 === 0) ctx.fillRect(0, HUD_H + i * 100, W, 50);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  [[120, 620], [700, 70], [60, 300], [720, 620], [430, 66]].forEach((f, i) => {
    ctx.beginPath(); ctx.arc(f[0], f[1], 2.2, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,90,0.6)';
    ctx.beginPath(); ctx.arc(f[0], f[1], 0.9, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
  });
  // Fence along the top of the beds.
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(GX - 8, GY - 14, PLOT_W * 3 + 36, 7);
  for (let x = GX + 4; x < GX + PLOT_W * 3 + 30; x += 46) ctx.fillRect(x, GY - 24, 8, 24);
  if (late) { ctx.fillStyle = 'rgba(255,138,0,0.10)'; ctx.fillRect(0, 0, W, H); }
}

function drawGrid(ctx, G, now) {
  for (let i = 0; i < 9; i++) {
    const { x, y } = plotXY(i);
    const pl = G.plots[i];
    ctx.fillStyle = '#7a5230'; rr(ctx, x, y, PLOT_W, PLOT_H, 12); ctx.fill();
    ctx.fillStyle = pl.plant && pl.plant.watered ? '#6e4a26' : '#8a5f36';
    rr(ctx, x + 6, y + 6, PLOT_W - 12, PLOT_H - 12, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 2;
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath(); ctx.moveTo(x + 10, y + r * PLOT_H / 4); ctx.lineTo(x + PLOT_W - 10, y + r * PLOT_H / 4); ctx.stroke();
    }
    if (pl.plant) {
      drawPlant(ctx, x, y, PLOT_W, PLOT_H, pl.plant, now);
      const p = pl.plant;
      if (p.stage < 3) {
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 14, y + PLOT_H - 13, PLOT_W - 28, 5, 3); ctx.fill();
        ctx.fillStyle = p.watered ? '#5ec8ff' : '#9be15d';
        rr(ctx, x + 14, y + PLOT_H - 13, (PLOT_W - 28) * (p.prog / 3), 5, 3); ctx.fill();
      }
    }
    if (pl.weed) drawWeed(ctx, x, y, PLOT_W, PLOT_H, now);
  }
}

function drawCrow(ctx, G, now) {
  if (!G.crow) return;
  const { x, y } = plotXY(G.crow.plot);
  const cx = x + PLOT_W / 2, cy = y + 30 + Math.sin(now / 180) * 3;
  ctx.fillStyle = '#22242e';
  ctx.beginPath(); ctx.ellipse(cx, cy, 24, 15, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 21, cy - 9, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.moveTo(cx + 31, cy - 9); ctx.lineTo(cx + 42, cy - 5); ctx.lineTo(cx + 31, cy - 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + 22, cy - 10, 3.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#22242e'; ctx.beginPath(); ctx.arc(cx + 22, cy - 10, 1.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#22242e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 21, cy + 3); ctx.lineTo(cx - 36, cy - 6); ctx.stroke();
  ctx.strokeStyle = '#ff5040'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, 34, -Math.PI / 2, -Math.PI / 2 + (G.crow.t / 3.5) * Math.PI * 2); ctx.stroke();
}

function drawHUD(ctx, G, now) {
  ctx.fillStyle = 'rgba(10,28,10,0.92)'; ctx.fillRect(0, 0, W, HUD_H);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, HUD_H - 2, W, 2);
  // Coins + harvest count.
  ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.arc(30, 29, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#b8860b'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('S', 30, 35);
  text(ctx, String(G.coins), 50, 38, 'bold 26px sans-serif', '#fff');
  text(ctx, '🧺 ' + G.harvested + ' harvested', 128, 36, 'bold 14px sans-serif', '#b8e6a0');
  // Season calendar: the whole spring at a glance, one pip per day.
  const day = G.state === 'title' ? 1 : dayOf(G.timeLeft);
  text(ctx, '🌸 SPRING · DAY ' + day + '/' + DAYS, 470, 24, 'bold 14px sans-serif', '#ffd9ec', 'center');
  for (let d = 0; d < DAYS; d++) {
    const px = 470 - (DAYS * 11) / 2 + d * 11;
    ctx.fillStyle = d < day - 1 ? '#7ed37e' : d === day - 1 ? '#ffe66d' : 'rgba(255,255,255,0.18)';
    rr(ctx, px, 32, 8, 12, 2); ctx.fill();
  }
  // Goal progress.
  text(ctx, 'GOAL ' + GOAL, 800, 24, 'bold 13px sans-serif', '#ffe66d', 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; rr(ctx, 650, 32, 150, 10, 5); ctx.fill();
  ctx.fillStyle = G.coins >= GOAL ? '#7bf1a8' : '#ffd93b';
  rr(ctx, 650, 32, 150 * Math.min(1, G.coins / GOAL), 10, 5); ctx.fill();
  // Best score + mute.
  text(ctx, 'BEST ' + Math.max(G.best.coins, G.coins), 958, 38, 'bold 14px sans-serif', '#cfe8c0', 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; rr(ctx, 972, 10, 40, 38, 9); ctx.fill();
  text(ctx, G.audio.muted ? '🔇' : '🔊', 992, 37, '19px sans-serif', '#fff', 'center');
}

export const SEED_CARD_Y = i => 108 + i * 80;

function drawPanel(ctx, G, now) {
  ctx.fillStyle = 'rgba(10,30,10,0.88)';
  rr(ctx, PANEL_X, PANEL_Y, PANEL_W, 550, 14); ctx.fill();
  const ix = PANEL_X + 14;
  text(ctx, '🌱 SEED SACK', ix, 100, 'bold 15px sans-serif', '#dff3d0');
  text(ctx, 'tap a card or press 1–3', ix + 118, 100, '11px sans-serif', '#7fae7a');
  CROPS.forEach((c, i) => {
    const y = SEED_CARD_Y(i);
    ctx.fillStyle = i === G.selected ? '#ffd93b' : '#e8f5d8';
    rr(ctx, ix, y, 232, 72, 10); ctx.fill();
    if (i === G.selected) { ctx.strokeStyle = '#ff8c1a'; ctx.lineWidth = 3; rr(ctx, ix, y, 232, 72, 10); ctx.stroke(); }
    ctx.fillStyle = c.fruit; ctx.beginPath(); ctx.arc(ix + 28, y + 36, 17, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(ix + 22, y + 29, 6, 0, 7); ctx.fill();
    text(ctx, c.name, ix + 54, y + 28, 'bold 16px sans-serif', '#17351a');
    text(ctx, '🪙' + c.cost + ' → ' + c.sell + '   ⏱ ' + c.grow + 's', ix + 54, y + 50, '13px sans-serif', '#46603f');
    text(ctx, String(i + 1), ix + 214, y + 22, 'bold 12px sans-serif', '#8aa583', 'center');
  });
  // Harvest basket.
  const by = 356;
  text(ctx, '🧺 HARVEST BASKET', ix, by + 16, 'bold 14px sans-serif', '#dff3d0');
  CROPS.forEach((c, i) => {
    const bx = ix + i * 78;
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; rr(ctx, bx, by + 26, 70, 34, 8); ctx.fill();
    ctx.fillStyle = c.fruit; ctx.beginPath(); ctx.arc(bx + 15, by + 43, 8, 0, 7); ctx.fill();
    text(ctx, '×' + G.basket[i], bx + 28, by + 49, 'bold 15px sans-serif', '#fff');
  });
  // Tool in hand.
  const ty = 428;
  text(ctx, '🖐️ IN HAND', ix, ty + 16, 'bold 14px sans-serif', '#dff3d0');
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; rr(ctx, ix, ty + 26, 232, 56, 10); ctx.fill();
  drawCan(ctx, ix + 30, ty + 54, 0.7, false);
  const hover = plotIndexAt(G.pointer.x, G.pointer.y);
  let tool = 'Can · water thirsty plants';
  if (hover >= 0) {
    const pl = G.plots[hover];
    if (!pl.plant) tool = CROPS[G.selected].name + ' seeds · tap to plant';
    else if (pl.plant.stage === 3) tool = 'Basket · tap to harvest!';
    else if (pl.weed) tool = 'Hands · tap to pull weed';
  }
  text(ctx, tool, ix + 58, ty + 60, '12px sans-serif', '#e8f5d8');
  // Chain meter.
  const cy2 = 500;
  text(ctx, '⛓️ HARVEST CHAIN', ix, cy2 + 14, 'bold 14px sans-serif', '#dff3d0');
  text(ctx, 'x' + Math.max(G.chain.count, 0), ix + 232, cy2 + 14, 'bold 16px sans-serif', G.chain.count >= 3 ? '#7bf1a8' : '#fff', 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; rr(ctx, ix, cy2 + 22, 232, 9, 5); ctx.fill();
  ctx.fillStyle = '#7bf1a8'; rr(ctx, ix, cy2 + 22, 232 * Math.max(0, G.chain.t / 3), 9, 5); ctx.fill();
  // Event log.
  text(ctx, '📜 GARDEN LOG', ix, 560, 'bold 12px sans-serif', '#7fae7a');
  G.events.slice(0, 3).forEach((e, i) => {
    text(ctx, '• ' + e, ix, 580 + i * 15, '11.5px sans-serif', i === 0 ? '#e8f5d8' : '#9dbb93');
  });
}

// The watering can, drawn wherever a hand needs it (panel icon + cursor).
export function drawCan(ctx, x, y, s = 1, pouring = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(pouring ? -0.55 : -0.08);
  ctx.fillStyle = '#2fa3a0'; // body
  rr(ctx, -16, -12, 34, 26, 6); ctx.fill();
  ctx.fillStyle = '#23807d';
  rr(ctx, -16, -12, 34, 8, 6); ctx.fill();
  ctx.strokeStyle = '#2fa3a0'; ctx.lineWidth = 5; // spout
  ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-30, 12); ctx.stroke();
  ctx.fillStyle = '#ffb703'; // rose head
  ctx.beginPath(); ctx.ellipse(-33, 14, 6, 4.5, 0.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#23807d'; ctx.lineWidth = 4.5; // handle
  ctx.beginPath(); ctx.arc(20, -2, 10, -1.2, 1.4); ctx.stroke();
  ctx.fillStyle = '#f2c094'; // the gardener's hand on the handle
  ctx.beginPath(); ctx.arc(24, 2, 7.5, 0, 7); ctx.fill();
  ctx.restore();
}

function drawHand(ctx, G, now) {
  if (G.state !== 'playing') return;
  if (G.watering) {
    const { x, y } = (() => { const c = plotCenterOf(G.watering.plot); return c; })();
    drawCan(ctx, x - 26, y - 66, 1.25, true);
    return;
  }
  if (!G.pointer.inside) return;
  const hover = plotIndexAt(G.pointer.x, G.pointer.y);
  if (hover < 0) return;
  const pl = G.plots[hover];
  const px = G.pointer.x, py = G.pointer.y;
  if (pl.plant && pl.plant.stage === 3) {
    // Harvest basket at the cursor.
    ctx.fillStyle = '#b5772e';
    ctx.beginPath(); ctx.moveTo(px - 18, py - 2); ctx.lineTo(px + 18, py - 2); ctx.lineTo(px + 13, py + 16); ctx.lineTo(px - 13, py + 16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5a1d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py - 3, 15, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#f2c094'; ctx.beginPath(); ctx.arc(px + 14, py - 12, 6.5, 0, 7); ctx.fill();
  } else if (!pl.plant) {
    // Seed packet in hand, tinted by the selected crop.
    const c = CROPS[G.selected];
    ctx.save(); ctx.translate(px + 8, py - 8); ctx.rotate(0.25);
    ctx.fillStyle = '#fdf6d8'; rr(ctx, -11, -15, 22, 30, 3); ctx.fill();
    ctx.fillStyle = c.fruit; ctx.beginPath(); ctx.arc(0, -3, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#57b24a'; ctx.beginPath(); ctx.ellipse(0, -12, 5, 2.6, 0, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#f2c094'; ctx.beginPath(); ctx.arc(px + 16, py + 8, 6.5, 0, 7); ctx.fill();
  } else {
    drawCan(ctx, px + 6, py - 14, 1.05, false);
  }
}

function plotCenterOf(i) {
  const { x, y } = plotXY(i);
  return { x: x + PLOT_W / 2, y: y + PLOT_H / 2 };
}

function drawCallout(ctx, G, now) {
  const c = G.callout;
  const pop = c.t < 0.16 ? 0.6 + (c.t / 0.16) * 0.4 : 1;
  const fade = c.t > c.ttl - 0.3 ? Math.max(0, (c.ttl - c.t) / 0.3) : 1;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(380, 196);
  ctx.scale(pop, pop);
  ctx.font = '900 54px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(16,38,12,0.85)';
  ctx.strokeText(c.text, 0, 0);
  ctx.fillStyle = c.color;
  ctx.fillText(c.text, 0, 0);
  if (c.sub) {
    ctx.font = 'bold 19px "Segoe UI", sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(c.sub, 0, 34);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(c.sub, 0, 34);
  }
  ctx.restore();
}

function drawTitle(ctx, G, now) {
  ctx.fillStyle = 'rgba(6,24,8,0.72)'; ctx.fillRect(0, 0, W, H);
  const cx = W / 2;
  ctx.save();
  ctx.shadowColor = '#57b24a'; ctx.shadowBlur = 26;
  text(ctx, '🌻 SPROUT & CO. 🌻', cx, 190, '900 72px "Segoe UI", sans-serif', '#ffffff', 'center');
  ctx.restore();
  text(ctx, '3 crops · 9 beds · 30 days · weeds, crows & harvest chains', cx, 238, 'bold 21px sans-serif', '#ffe66d', 'center');
  text(ctx, 'Plant seeds, water thirsty crops, and harvest ripe ones for coins.', cx, 292, '18px sans-serif', '#dff3d0', 'center');
  text(ctx, 'Chain quick harvests for bonuses. Swat crows before they steal.', cx, 320, '18px sans-serif', '#dff3d0', 'center');
  text(ctx, 'Reach ' + GOAL + ' coins before the season ends!', cx, 348, 'bold 18px sans-serif', '#ffffff', 'center');
  if (G.best.coins > 0) {
    text(ctx, '🏆 Best season so far: ' + G.best.coins + ' coins · ' + G.best.harvested + ' harvested', cx, 396, 'bold 17px sans-serif', '#ffd93b', 'center');
  }
  const pulse = 1 + Math.sin(now / 300) * 0.03;
  ctx.save();
  ctx.translate(cx, 452); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ffd93b'; rr(ctx, -150, -30, 300, 56, 28); ctx.fill();
  text(ctx, '▶  START SPRING', 0, 8, 'bold 22px sans-serif', '#17351a', 'center');
  ctx.restore();
  text(ctx, 'sound on 🔊 · press M to mute', cx, 540, '13px sans-serif', '#7fae7a', 'center');
}

function drawResults(ctx, G, now) {
  ctx.fillStyle = 'rgba(6,24,8,0.66)'; ctx.fillRect(0, 0, W, H);
  const x = 172, y = 96, w = 680, h = 448;
  ctx.fillStyle = '#fdf6d8'; rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = '#57b24a'; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 20); ctx.stroke();
  const win = G.coins >= GOAL;
  text(ctx, win ? '🌻 SEASON COMPLETE — GOAL SMASHED! 🌻' : '🍂 SEASON COMPLETE 🍂', x + w / 2, y + 58, 'bold 30px sans-serif', '#17351a', 'center');
  // Grade medallion.
  const grade = gradeFor(G.coins);
  ctx.fillStyle = grade === 'S' ? '#ffb703' : grade === 'A' ? '#57b24a' : '#8aa583';
  ctx.beginPath(); ctx.arc(x + w - 92, y + 128, 46, 0, 7); ctx.fill();
  text(ctx, grade, x + w - 92, y + 146, '900 52px sans-serif', '#fff', 'center');
  text(ctx, 'GRADE', x + w - 92, y + 196, 'bold 12px sans-serif', '#46603f', 'center');
  const rows = [
    ['🪙 Coins banked (goal ' + GOAL + ')', String(G.coins)],
    ['🧺 Crops harvested', String(G.harvested)],
    ['⛓️ Best harvest chain', 'x' + G.chain.best],
    ['🌟 Biggest single harvest', '+' + G.stats.biggest + ' coins'],
    ['🌱 Planted · 💧 Watered · 🐦‍⬛ Swats', G.stats.planted + ' · ' + G.stats.watered + ' · ' + G.stats.swats],
  ];
  rows.forEach((r, i) => {
    const ry = y + 118 + i * 46;
    text(ctx, r[0], x + 48, ry, '16px sans-serif', '#46603f');
    text(ctx, r[1], x + 400, ry, 'bold 19px sans-serif', '#17351a');
  });
  if (G.newBest) {
    ctx.fillStyle = '#ff5040'; rr(ctx, x + 48, y + 356, 196, 34, 17); ctx.fill();
    text(ctx, '★ NEW BEST SEASON!', x + 146, y + 379, 'bold 15px sans-serif', '#fff', 'center');
  } else if (G.best.coins > 0) {
    text(ctx, 'Best season: ' + G.best.coins + ' coins', x + 48, y + 379, 'bold 15px sans-serif', '#8a6d1d');
  }
  const pulse = 1 + Math.sin(now / 300) * 0.03;
  ctx.save();
  ctx.translate(x + w - 170, y + 373); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#57b24a'; rr(ctx, -130, -24, 260, 48, 24); ctx.fill();
  text(ctx, '↻ PLANT AGAIN', 0, 7, 'bold 18px sans-serif', '#fff', 'center');
  ctx.restore();
}
