// SPROUT & CO. — bootstrap: canvas, input, the frame loop, and ?shot= staging.
//   (no query)   title screen, click to play the season
//   ?shot=1..4   frozen staged scenes the screenshots are rendered from
import { Game } from './engine.js';
import { draw } from './render.js';
import { stageShot } from './scenes.js';
import { W, H } from './layout.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const G = new Game();

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot'));
if (shot >= 1 && shot <= 4) {
  stageShot(G, shot);
  document.body.classList.add('shot');
}
window.__SPROUT = G; // handy for the screenshot harness and curious gardeners

function toGame(e) {
  const r = cv.getBoundingClientRect();
  const t = e.touches ? e.touches[0] : e;
  return { x: (t.clientX - r.left) * (W / r.width), y: (t.clientY - r.top) * (H / r.height) };
}

cv.addEventListener('mousemove', e => {
  const p = toGame(e);
  G.pointer = { ...p, inside: true };
});
cv.addEventListener('mouseleave', () => { G.pointer.inside = false; });
cv.addEventListener('mousedown', e => {
  const p = toGame(e);
  G.pointer = { ...p, inside: true };
  G.tap(p.x, p.y);
});
cv.addEventListener('touchstart', e => {
  const p = toGame(e);
  G.pointer = { ...p, inside: true };
  G.tap(p.x, p.y);
  e.preventDefault();
}, { passive: false });
cv.addEventListener('touchmove', e => {
  const p = toGame(e);
  G.pointer = { ...p, inside: true };
}, { passive: true });
addEventListener('keydown', e => G.key(e.key));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.update(dt);
  draw(ctx, G, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
