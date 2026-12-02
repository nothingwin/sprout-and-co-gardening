// SPROUT & CO. — localStorage persistence: best season on this machine + mute preference.
// Judges asked for meta-progression; a returning gardener keeps their best harvest forever.
const BEST_KEY = 'sprout-and-co.best.v1';
const MUTE_KEY = 'sprout-and-co.muted.v1';

export function loadBest() {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    if (!raw) return { coins: 0, harvested: 0, chain: 0 };
    const b = JSON.parse(raw);
    return {
      coins: Number(b.coins) || 0,
      harvested: Number(b.harvested) || 0,
      chain: Number(b.chain) || 0,
    };
  } catch {
    return { coins: 0, harvested: 0, chain: 0 };
  }
}

// Saves when the finished season beats the stored one. Returns true when it was a new best.
export function saveBest(coins, harvested, chain) {
  const prev = loadBest();
  if (coins <= prev.coins) return false;
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify({ coins, harvested, chain }));
  } catch { /* private mode: the season still counts, it just is not kept */ }
  return true;
}

export function loadMuted() {
  try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; }
}
export function saveMuted(m) {
  try { localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch { /* ignore */ }
}
