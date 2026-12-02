// SPROUT & CO. — the three crops and how each growth stage is drawn.
// Turnip is fast and cheap, tomato is the steady earner, pumpkin is slow and pays big.
// Stages: 0 seed mound, 1 sprout, 2 leafy, 3 ripe (fruit showing, sparkle ring).
export const CROPS = [
  { id: 'turnip',  name: 'Turnip',  cost: 5,  sell: 11, grow: 9,  leaf: '#57b24a', fruit: '#f2f0e4', accent: '#b388ff' },
  { id: 'tomato',  name: 'Tomato',  cost: 12, sell: 27, grow: 16, leaf: '#3f9e4d', fruit: '#ff5040', accent: '#ff5040' },
  { id: 'pumpkin', name: 'Pumpkin', cost: 25, sell: 62, grow: 26, leaf: '#2f8f3e', fruit: '#ff8c1a', accent: '#ff8c1a' },
];

export function drawPlant(ctx, x, y, w, h, p, now) {
  const cx = x + w / 2;
  const base = y + h - 18;
  const c = CROPS[p.type];
  if (p.stage === 0) {
    // Seed mound with the seed just visible.
    ctx.fillStyle = '#5a4028';
    ctx.beginPath(); ctx.ellipse(cx, base, 26, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9c9a8';
    ctx.beginPath(); ctx.ellipse(cx, base - 3, 8, 5, 0, 0, 7); ctx.fill();
    return;
  }
  const hgt = [0, 26, 54, 74][p.stage];
  const sway = Math.sin(now / 700 + cx) * (p.stage >= 2 ? 2.2 : 0.8);
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway, base - hgt / 2, cx + sway * 1.6, base - hgt);
  ctx.stroke();
  const leaf = (lx, ly, s, a) => {
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.45, 0, 0, 7); ctx.fill(); ctx.restore();
  };
  ctx.fillStyle = c.leaf;
  leaf(cx - 14 + sway, base - hgt * 0.55, 16 + p.stage * 3, -0.6);
  leaf(cx + 14 + sway, base - hgt * 0.72, 16 + p.stage * 3, 0.6);
  leaf(cx + sway * 1.6, base - hgt - 3, 14 + p.stage * 3, 0);
  if (p.stage === 2) {
    // Buds: the promise of fruit, one per crop colour.
    ctx.fillStyle = c.fruit;
    [[-12, -hgt + 6], [12, -hgt + 12], [0, -hgt - 8]].forEach(o => {
      ctx.beginPath(); ctx.arc(cx + o[0] + sway, base + o[1], 5, 0, 7); ctx.fill();
    });
  }
  if (p.stage === 3) {
    ctx.fillStyle = c.fruit;
    if (p.type === 2) { // pumpkin: one big ribbed fruit at the base
      ctx.beginPath(); ctx.ellipse(cx, base - 16, 34, 24, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#d96f00'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(cx, base - 16, 15, 23, 0, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, base - 16, 28, 23, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, base - 38); ctx.lineTo(cx + 3, base - 46); ctx.stroke();
    } else if (p.type === 1) { // tomato: a cluster of three
      [[-18, -44], [16, -54], [0, -28]].forEach(o => {
        ctx.beginPath(); ctx.arc(cx + o[0] + sway, base + o[1], 12.5, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(cx + o[0] - 4 + sway, base + o[1] - 4, 4, 0, 7); ctx.fill();
        ctx.fillStyle = c.fruit;
      });
    } else { // turnip: white root shouldering out of the soil, violet cap
      ctx.beginPath(); ctx.ellipse(cx, base - 12, 22, 16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = c.accent;
      ctx.beginPath(); ctx.ellipse(cx, base - 16, 22, 7, 0, 0, 7); ctx.fill();
    }
    // Ripe sparkle ring, pulsing so a screenshot still reads "ready!".
    const pulse = 1 + Math.sin(now / 240) * 0.05;
    ctx.strokeStyle = 'rgba(255,235,150,0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, base - 30, 48 * pulse, 42 * pulse, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#fff6b0';
    [[-44, -58], [46, -50], [6, -76]].forEach((o, i) => {
      const s = 3.4 + Math.sin(now / 200 + i * 2.1) * 1.4;
      ctx.beginPath(); ctx.arc(cx + o[0], base + o[1], Math.max(1.2, s), 0, 7); ctx.fill();
    });
  }
  if (p.thirsty && p.stage < 3) {
    // Water-drop badge: the universal "water me" sign, bobbing over the plant.
    const bx = cx + 40, by = base - hgt - 22 + Math.sin(now / 300) * 3;
    ctx.fillStyle = '#39a7ff';
    ctx.beginPath();
    ctx.moveTo(bx, by - 13);
    ctx.quadraticCurveTo(bx + 9, by + 3, bx, by + 4);
    ctx.quadraticCurveTo(bx - 9, by + 3, bx, by - 13);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(bx - 3, by - 1, 2.6, 0, 7); ctx.fill();
  }
}

export function drawWeed(ctx, x, y, w, h, now) {
  const cx = x + w - 40, base = y + h - 16;
  const sway = Math.sin(now / 500 + cx) * 2;
  ctx.strokeStyle = '#6d8f3f';
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx + i * 8 + sway, base - 22, cx + i * 13 + sway, base - 36 - Math.abs(i) * 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe082';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WEED', cx, base + 14);
}
