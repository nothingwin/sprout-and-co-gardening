// SPROUT & CO. — particles and floating texts: the juice a screenshot can freeze.
// Water splashes arc from the can, harvests burst into petals, coins throw sparkles,
// and every payout floats up as a little "+62" before it fades.
export class Particles {
  constructor() {
    this.list = [];   // {x,y,vx,vy,life,ttl,size,color,kind,grav,spin}
    this.texts = [];  // {x,y,text,color,size,life,ttl}
    this.rng = Math.random; // scenes swap in a seeded rng for deterministic staging
  }

  setRng(fn) { this.rng = fn || Math.random; }

  add(p) { this.list.push(p); }
  addText(x, y, text, color = '#ffe082', size = 22) {
    this.texts.push({ x, y, text, color, size, life: 0, ttl: 1.15 });
  }

  splash(x, y, n = 16) { // watering-can droplets, arcing down onto the soil
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (this.rng() - 0.5) * 1.5;
      const sp = 90 + this.rng() * 130;
      this.add({
        x: x + (this.rng() - 0.5) * 14, y,
        vx: Math.cos(a) * sp * 0.55, vy: Math.sin(a) * sp * 0.4,
        life: 0, ttl: 0.5 + this.rng() * 0.3, size: 2.4 + this.rng() * 2.4,
        color: '#5ec8ff', kind: 'drop', grav: 620,
      });
    }
  }

  petals(x, y, color, n = 18) { // harvest burst: petals and leaf bits tumbling out
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const sp = 60 + this.rng() * 190;
      this.add({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 130,
        life: 0, ttl: 0.8 + this.rng() * 0.6, size: 4 + this.rng() * 6,
        color: this.rng() < 0.45 ? color : '#7ed37e', kind: 'petal', grav: 330,
        spin: (this.rng() - 0.5) * 9,
      });
    }
  }

  sparkle(x, y, n = 12) { // coin glitter
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const sp = 40 + this.rng() * 130;
      this.add({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        life: 0, ttl: 0.45 + this.rng() * 0.4, size: 1.8 + this.rng() * 2.6,
        color: this.rng() < 0.5 ? '#ffe66d' : '#fff6b0', kind: 'spark', grav: 160,
      });
    }
  }

  poof(x, y, n = 10) { // weed pulled / crow swatted: a dull green-grey puff
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const sp = 30 + this.rng() * 90;
      this.add({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        life: 0, ttl: 0.5 + this.rng() * 0.3, size: 3 + this.rng() * 5,
        color: '#9db38a', kind: 'puff', grav: -30,
      });
    }
  }

  update(dt) {
    for (const p of this.list) {
      p.life += dt;
      p.vy += (p.grav || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.list = this.list.filter(p => p.life < p.ttl);
    for (const t of this.texts) { t.life += dt; t.y -= 44 * dt; }
    this.texts = this.texts.filter(t => t.life < t.ttl);
  }

  draw(ctx) {
    for (const p of this.list) {
      const k = 1 - p.life / p.ttl;
      ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.6));
      ctx.fillStyle = p.color;
      if (p.kind === 'drop') {
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * 0.6, p.size, 0, 0, 7); ctx.fill();
      } else if (p.kind === 'petal') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate((p.spin || 0) * p.life);
        ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, 7); ctx.fill();
        ctx.restore();
      } else { // spark / puff: plain soft circles
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (p.kind === 'puff' ? (1.6 - k * 0.6) : 1), 0, 7); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const t of this.texts) {
      const k = 1 - t.life / t.ttl;
      ctx.globalAlpha = Math.max(0, Math.min(1, k * 2));
      ctx.font = `bold ${t.size}px 'Segoe UI', sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,40,16,0.8)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}
