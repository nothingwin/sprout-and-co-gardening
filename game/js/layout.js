// SPROUT & CO. — shared geometry for the 1024x640 landscape stage.
// Everything (HUD, plot grid, side panel) is positioned from these constants so the
// engine, renderer and staged screenshot scenes can never disagree about where things are.
export const W = 1024;
export const H = 640;

export const HUD_H = 58; // top bar: coins, season calendar, goal, best score, mute

// 3x3 bed grid on the left of the stage.
export const GX = 24;
export const GY = 84;
export const CELL_W = 232;
export const CELL_H = 176;
export const GAP = 12;
export const PLOT_W = CELL_W - GAP; // 220
export const PLOT_H = CELL_H - GAP; // 164

// Right-hand panel: seed sack, harvest basket, tool-in-hand, chain meter, event log.
export const PANEL_X = 748;
export const PANEL_Y = 74;
export const PANEL_W = 260;
export const PANEL_H = H - PANEL_Y - 16;

export function plotXY(i) {
  return { x: GX + (i % 3) * CELL_W, y: GY + Math.floor(i / 3) * CELL_H };
}
export function plotCenter(i) {
  const { x, y } = plotXY(i);
  return { x: x + PLOT_W / 2, y: y + PLOT_H / 2 };
}
export function plotIndexAt(px, py) {
  for (let i = 0; i < 9; i++) {
    const { x, y } = plotXY(i);
    if (px >= x && px <= x + PLOT_W && py >= y && py <= y + PLOT_H) return i;
  }
  return -1;
}
