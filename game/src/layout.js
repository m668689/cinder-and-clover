// Table geometry for the 1280x800 canvas, shared by the renderer and the
// input handler so a click always lands on what was drawn.
//
//   opponent hand fan (top-left)   Witch portrait (top-centre)   her piles
//   her board row                                    combat log (right)
//   your board row                                   End Turn (right)
//   your portrait + ember   your hand (bottom-centre)   your piles

export const WITCH_PORTRAIT = { x: 640, y: 84, r: 52 };
export const YOU_PORTRAIT = { x: 108, y: 688, r: 52 };

export const BOARD_CARD = { w: 140, h: 184, gap: 10 };
export const HAND_CARD = { w: 152, h: 220, gap: 8 };
export const BACK_CARD = { w: 76, h: 106 };

export const ENEMY_BOARD_Y = 176;
export const YOUR_BOARD_Y = 368;
export const HAND_Y = 572;

export const LOG_PANEL = { x: 1014, y: 168, w: 246, h: 180 };
export const END_TURN = { x: 1014, y: 364, w: 246, h: 58 };
export const HINT_PANEL = { x: 1014, y: 438, w: 246, h: 114 };
export const SIDE_PANEL = { x: 20, y: 168, w: 230, h: 148 };

export const WITCH_PILES = { x: 1128, y: 26 };
export const YOUR_PILES = { x: 1128, y: 640 };
export const PILE = { w: 62, h: 86 };

/** Rect of board slot i (of n creatures) on a side, centred on the table. */
export function boardCardRect(side, i, n) {
  const total = n * BOARD_CARD.w + (n - 1) * BOARD_CARD.gap;
  const x = 640 - total / 2 + i * (BOARD_CARD.w + BOARD_CARD.gap);
  const y = side === 1 ? ENEMY_BOARD_Y : YOUR_BOARD_Y;
  return { x, y, w: BOARD_CARD.w, h: BOARD_CARD.h };
}

/** The empty-board zone a selected creature card would land in. */
export function boardZoneRect(side) {
  const y = side === 1 ? ENEMY_BOARD_Y : YOUR_BOARD_Y;
  return { x: 640 - 330, y: y - 8, w: 660, h: BOARD_CARD.h + 16 };
}

/** Rect of hand card i (of n); the selected card lifts and grows slightly. */
export function handCardRect(i, n, selected = false) {
  const step = HAND_CARD.w + HAND_CARD.gap;
  const total = n * HAND_CARD.w + (n - 1) * HAND_CARD.gap;
  const x = 640 - total / 2 + i * step;
  if (!selected) return { x, y: HAND_Y, w: HAND_CARD.w, h: HAND_CARD.h };
  return { x: x - 7, y: HAND_Y - 18, w: HAND_CARD.w + 14, h: HAND_CARD.h + 12 };
}

/** Opponent hand: face-down cards fanned along the top-left. */
export function opponentBackRect(i, n) {
  const spread = Math.min(64, 300 / Math.max(1, n));
  const cx = 238 + (i - (n - 1) / 2) * spread;
  const cy = 74 + Math.abs(i - (n - 1) / 2) * 5;
  const angle = (i - (n - 1) / 2) * 0.09;
  return { cx, cy, w: BACK_CARD.w, h: BACK_CARD.h, angle };
}

export function pileRect(origin, which) {
  // which: 0 = deck, 1 = discard
  return { x: origin.x + which * (PILE.w + 14), y: origin.y, w: PILE.w, h: PILE.h };
}

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function inCircle(x, y, c) {
  const dx = x - c.x;
  const dy = y - c.y;
  return dx * dx + dy * dy <= (c.r + 14) * (c.r + 14);
}
