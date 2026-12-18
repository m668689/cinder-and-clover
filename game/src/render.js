// Rendering: the whole table on one 1280x800 canvas, letterboxed.
// Card faces are drawn large and plain — cost gem, name, suit, art window,
// rule text, attack/health shields — so every value reads in a screenshot.

import { FIELD, FONT, FONT_DISPLAY, PALETTE, SUITS } from './config.js';
import { CARDS } from './cards.js';
import { legalAttackTargets, YOU, WITCH } from './world.js';
import {
  drawCardArt, drawCardBack, drawClover, drawGarden, drawGardener,
  drawSuitGlyph, drawWitch, roundRect,
} from './art.js';
import {
  boardCardRect, boardZoneRect, END_TURN, handCardRect, HINT_PANEL,
  inRect, LOG_PANEL, opponentBackRect, pileRect, PILE, SIDE_PANEL,
  WITCH_PILES, WITCH_PORTRAIT, YOU_PORTRAIT, YOUR_PILES,
} from './layout.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';
export const TITLE_START = { x: 490, y: 560, w: 300, h: 58 };
export const END_AGAIN = { x: 490, y: 520, w: 300, h: 56 };

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

function fitFont(ctx, text, maxWidth, size, weight = '700', family = FONT) {
  let s = size;
  ctx.font = `${weight} ${s}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && s > 9) {
    s -= 0.5;
    ctx.font = `${weight} ${s}px ${family}`;
  }
  return s;
}

function panel(ctx, r, fill = PALETTE.panel) {
  ctx.fillStyle = fill;
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function glowRing(ctx, r, now, color = PALETTE.glow) {
  const pulse = 0.72 + 0.28 * Math.sin(now / 260);
  ctx.save();
  // Thick bright double outline: unmistakably a legal target, not a frame.
  ctx.shadowColor = color;
  ctx.shadowBlur = 22 * pulse;
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 15);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  roundRect(ctx, r.x - 9, r.y - 9, r.w + 18, r.h + 18, 18);
  ctx.stroke();
  ctx.restore();
}

/**
 * One card face. `creature` (a board instance) overrides attack/health/
 * keywords; without it the printed card values show (hand, legend).
 * Value hierarchy first: cost and attack/health are 28px badges, the name
 * sits full-width under a large art window, and board cards (opts.board)
 * drop rule text entirely for art + name + keyword pill + stats. Hand
 * cards keep short rule text at 14.5px.
 */
export function drawCardFace(ctx, rect, card, opts = {}) {
  const { x, y, w, h } = rect;
  const board = !!opts.board;
  const suit = SUITS[card.suit];
  const attack = opts.creature ? opts.creature.attack : card.attack;
  const health = opts.creature ? opts.creature.health : card.health;
  const keywords = opts.creature ? opts.creature.keywords : (card.keywords || []);

  ctx.save();
  if (opts.shadow !== false) {
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
  }
  // Frame in the suit's deep colour, parchment face inside.
  ctx.fillStyle = suit.deep;
  roundRect(ctx, x, y, w, h, 13);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const face = ctx.createLinearGradient(x, y, x, y + h);
  face.addColorStop(0, '#f7ecd2');
  face.addColorStop(1, '#ecd9ae');
  ctx.fillStyle = face;
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, 10);
  ctx.fill();
  ctx.strokeStyle = suit.color;
  ctx.lineWidth = 2;
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, 10);
  ctx.stroke();

  // Large art window across the top; the cost gem overlaps its corner.
  const artY = y + 26;
  const artH = board ? 78 : 68;
  drawCardArt(ctx, card, x + 9, artY, w - 18, artH);

  // Suit glyph, top-right corner.
  drawSuitGlyph(ctx, card.suit, x + w - 17, y + 16, 10, suit.color);

  // Cost gem, top-left, overlapping the frame: 28px number.
  const gemR = 21;
  const gemX = x + 19;
  const gemY = y + 19;
  const gemGrad = ctx.createRadialGradient(gemX - 6, gemY - 7, 2, gemX, gemY, gemR);
  gemGrad.addColorStop(0, opts.unaffordable ? '#c9a0a0' : '#ffd98a');
  gemGrad.addColorStop(0.55, opts.unaffordable ? '#9a5a5a' : '#f59a3c');
  gemGrad.addColorStop(1, opts.unaffordable ? '#6e3434' : '#b85c14');
  ctx.fillStyle = gemGrad;
  ctx.beginPath(); ctx.arc(gemX, gemY, gemR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a3410';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff8ea';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 28px ${FONT}`;
  ctx.fillText(String(card.cost), gemX, gemY + 1);

  // Name, full width under the art (shrinks only for the longest names).
  ctx.fillStyle = PALETTE.ink;
  fitFont(ctx, card.name, w - 16, board ? 18.5 : 20, '800');
  ctx.fillText(card.name, x + w / 2, artY + artH + 15);

  if (!board) {
    // Suit + type line, then rule text at a readable size.
    ctx.fillStyle = suit.deep;
    ctx.font = `700 13px ${FONT}`;
    ctx.fillText(`${suit.name} ${card.type === 'creature' ? 'Creature' : 'Spell'}`, x + w / 2, artY + artH + 32);
    ctx.fillStyle = '#43331f';
    ctx.font = `600 14.5px ${FONT}`;
    const lines = wrapText(ctx, card.text, w - 24).slice(0, 3);
    lines.forEach((line, i) => {
      ctx.fillText(line, x + w / 2, artY + artH + 50 + i * 16.5);
    });
    if (card.type !== 'creature') {
      ctx.fillStyle = suit.deep;
      ctx.font = `italic 700 13.5px ${FONT}`;
      ctx.fillText(card.target === 'none' ? 'cast at once' : 'choose a target', x + w / 2, y + h - 18);
    }
  }

  // Attack / health badges for creatures: 28px numbers in corner discs.
  if (card.type === 'creature') {
    const badge = (cx, value, fill, label) => {
      const cy = y + h - 21;
      const grad = ctx.createRadialGradient(cx - 6, cy - 8, 2, cx, cy, 23);
      grad.addColorStop(0, fill);
      grad.addColorStop(1, 'rgba(30,20,14,0.9)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(43,33,24,0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff8ea';
      ctx.textAlign = 'center';
      ctx.font = `800 28px ${FONT}`;
      ctx.fillText(String(value), cx, cy + 1);
      ctx.font = `800 8.5px ${FONT}`;
      ctx.fillText(label, cx, cy - 15);
    };
    badge(x + 21, attack, '#d96c33', 'ATK');
    const hurt = opts.creature && health < opts.creature.maxHealth;
    badge(x + w - 21, health, hurt ? '#c23a47' : '#5d9448', 'HP');
  }

  // Keyword pills, large, centred between the badges (drawn on top).
  if (keywords.length > 0) {
    ctx.font = `800 ${board ? 15.5 : 14}px ${FONT}`;
    const pillH = board ? 27 : 24;
    const pillWidths = keywords.map((kw) => ctx.measureText(kw).width + 20);
    const pillsTotal = pillWidths.reduce((a, b) => a + b, 0) + Math.max(0, keywords.length - 1) * 5;
    let pillX = x + (w - pillsTotal) / 2;
    const pillY = y + h - 21 - pillH / 2;
    keywords.forEach((kw, i) => {
      const pw = pillWidths[i];
      ctx.fillStyle = suit.color;
      roundRect(ctx, pillX, pillY, pw, pillH, pillH / 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(43,33,24,0.65)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#fff8ea';
      ctx.textAlign = 'center';
      ctx.fillText(kw, pillX + pw / 2, pillY + pillH / 2 + 0.5);
      pillX += pw + 5;
    });
  }

  if (opts.dim) {
    ctx.fillStyle = 'rgba(24,18,36,0.42)';
    roundRect(ctx, x, y, w, h, 13);
    ctx.fill();
  }
  ctx.restore();
}

function drawPortrait(ctx, centre, side, state, now, glow) {
  const p = state.players[side];
  const { x, y, r } = centre;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = side === WITCH ? '#3d2b52' : '#31452e';
  ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  const bg = ctx.createLinearGradient(x, y - r, x, y + r);
  bg.addColorStop(0, side === WITCH ? '#57406e' : '#5d7a4a');
  bg.addColorStop(1, side === WITCH ? '#2c1f3f' : '#2e4423');
  ctx.fillStyle = bg;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  if (side === WITCH) drawWitch(ctx, x, y + 8, r * 0.92, p.life <= 8);
  else drawGardener(ctx, x, y + 8, r * 0.92);
  ctx.restore();
  ctx.strokeStyle = state.active === side && state.winner === null ? PALETTE.glow : PALETTE.gold;
  ctx.lineWidth = state.active === side && state.winner === null ? 4 : 2.6;
  ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke();
  if (glow) {
    ctx.save();
    ctx.shadowColor = PALETTE.bad;
    ctx.shadowBlur = 20;
    ctx.strokeStyle = PALETTE.bad;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y, r + 9, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r + 14, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // Life badge: a big disc with a 44px number, clamped at 0 (never -1).
  // The Witch's sits upper-right (clear of her name plate), yours lower-right.
  const lx = x + r * 0.84;
  const ly = side === WITCH ? y - r * 0.72 : y + r * 0.78;
  const grad = ctx.createRadialGradient(lx - 9, ly - 11, 3, lx, ly, 38);
  grad.addColorStop(0, '#ff9a92');
  grad.addColorStop(0.55, PALETTE.life);
  grad.addColorStop(1, PALETTE.lifeDeep);
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(lx, ly, 37, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4d1420';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 44px ${FONT}`;
  ctx.fillText(String(Math.max(0, p.life)), lx, ly - 5);
  ctx.font = `800 10px ${FONT}`;
  ctx.fillText('LIFE', lx, ly + 24);
  ctx.restore();
}

function drawNamePlate(ctx, x, y, text, active) {
  ctx.save();
  ctx.font = `700 17px ${FONT_DISPLAY}`;
  const w = ctx.measureText(text).width + 34;
  panel(ctx, { x: x - w / 2, y, w, h: 30 }, active ? 'rgba(90,62,20,0.9)' : PALETTE.panel);
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 16);
  ctx.restore();
}

function drawEmber(ctx, x, y, player, alignRight = false) {
  ctx.save();
  ctx.textBaseline = 'middle';
  // The count as a big number first ("4/6"), pips beside it.
  ctx.font = `800 26px ${FONT}`;
  const count = `${player.ember}/${player.maxEmber}`;
  const countW = ctx.measureText(count).width;
  ctx.font = `700 14px ${FONT}`;
  const labelW = ctx.measureText('Ember').width;
  const pipGap = 20;
  const pipsW = player.maxEmber * pipGap;
  const totalW = labelW + 8 + countW + 12 + pipsW + 20;
  let startX = alignRight ? x - totalW : x;
  // Dark backing pill so the pips read over hedge and table alike.
  ctx.fillStyle = 'rgba(24,18,36,0.82)';
  roundRect(ctx, startX, y - 20, totalW, 40, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,154,60,0.45)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 14px ${FONT}`;
  ctx.fillText('Ember', startX + 12, y);
  ctx.fillStyle = PALETTE.ember;
  ctx.font = `800 26px ${FONT}`;
  ctx.fillText(count, startX + 12 + labelW + 8, y + 1);
  const pipX = startX + 12 + labelW + 8 + countW + 12;
  for (let i = 0; i < player.maxEmber; i += 1) {
    const px = pipX + i * pipGap + 8;
    if (i < player.ember) {
      drawSuitGlyph(ctx, 'ember', px, y, 9.5, PALETTE.ember);
    } else {
      ctx.strokeStyle = 'rgba(255,154,60,0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, y - 9.5);
      ctx.quadraticCurveTo(px + 7, y, px, y + 9.5);
      ctx.quadraticCurveTo(px - 7, y, px, y - 9.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPiles(ctx, origin, player) {
  ctx.save();
  const deck = pileRect(origin, 0);
  const discard = pileRect(origin, 1);
  if (player.deck.length > 0) {
    drawCardBack(ctx, deck.x + 3, deck.y + 3, PILE.w, PILE.h);
    drawCardBack(ctx, deck.x, deck.y, PILE.w, PILE.h);
  } else {
    ctx.strokeStyle = 'rgba(247,239,220,0.5)';
    ctx.setLineDash([5, 5]);
    roundRect(ctx, deck.x, deck.y, PILE.w, PILE.h, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = 'rgba(60,54,48,0.92)';
  roundRect(ctx, discard.x, discard.y, PILE.w, PILE.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(247,239,220,0.4)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  drawClover(ctx, discard.x + PILE.w / 2, discard.y + 30, 11, 'rgba(217,198,154,0.8)');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [rect, count, name] of [[deck, player.deck.length, 'Deck'], [discard, player.discard, 'Discard']]) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.arc(rect.x + rect.w - 4, rect.y + 4, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a3410';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#2b2118';
    ctx.font = `800 17px ${FONT}`;
    ctx.fillText(String(count), rect.x + rect.w - 4, rect.y + 5);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 12px ${FONT}`;
    ctx.fillText(name, rect.x + rect.w / 2, rect.y + rect.h + 11);
  }
  ctx.restore();
}

function drawLog(ctx, state) {
  panel(ctx, LOG_PANEL);
  ctx.save();
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText('Combat log', LOG_PANEL.x + 14, LOG_PANEL.y + 20);
  ctx.strokeStyle = 'rgba(242,193,78,0.35)';
  ctx.beginPath();
  ctx.moveTo(LOG_PANEL.x + 14, LOG_PANEL.y + 34);
  ctx.lineTo(LOG_PANEL.x + LOG_PANEL.w - 14, LOG_PANEL.y + 34);
  ctx.stroke();
  const entries = state.log.slice(-3);
  let y = LOG_PANEL.y + 54;
  entries.forEach((entry, i) => {
    const latest = i === entries.length - 1;
    ctx.font = `${latest ? '700' : '500'} 14.5px ${FONT}`;
    const lines = wrapText(ctx, entry, LOG_PANEL.w - 28).slice(0, 2);
    if (latest) {
      ctx.fillStyle = 'rgba(242,193,78,0.16)';
      roundRect(ctx, LOG_PANEL.x + 7, y - 12, LOG_PANEL.w - 14, lines.length * 18 + 8, 8);
      ctx.fill();
    }
    ctx.fillStyle = latest ? PALETTE.text : PALETTE.muted;
    for (const line of lines) {
      ctx.fillText(line, LOG_PANEL.x + 14, y);
      y += 18;
    }
    y += 7;
  });
  ctx.restore();
}

function drawSidePanel(ctx, state) {
  panel(ctx, SIDE_PANEL);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `800 19px ${FONT}`;
  ctx.fillText(`Turn ${state.turn}`, SIDE_PANEL.x + 14, SIDE_PANEL.y + 22);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 14.5px ${FONT}`;
  const whose = state.winner !== null
    ? (state.winner === YOU ? 'You win the duel' : 'The Witch wins')
    : (state.active === YOU ? 'Your move' : 'The Witch is thinking…');
  ctx.fillText(whose, SIDE_PANEL.x + 14, SIDE_PANEL.y + 46);
  ctx.strokeStyle = 'rgba(242,193,78,0.35)';
  ctx.beginPath();
  ctx.moveTo(SIDE_PANEL.x + 14, SIDE_PANEL.y + 60);
  ctx.lineTo(SIDE_PANEL.x + SIDE_PANEL.w - 14, SIDE_PANEL.y + 60);
  ctx.stroke();
  ctx.font = `600 13px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  const lines = [
    'Guard — attack it first',
    'Swift — attacks at once',
    'Thorns — 1 damage back',
  ];
  lines.forEach((line, i) => ctx.fillText(line, SIDE_PANEL.x + 14, SIDE_PANEL.y + 79 + i * 21));
  ctx.restore();
}

function drawButton(ctx, rect, label, enabled, now, primary = true) {
  ctx.save();
  const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  if (enabled && primary) {
    grad.addColorStop(0, '#a8d97e');
    grad.addColorStop(1, '#5d8a3a');
  } else if (enabled) {
    grad.addColorStop(0, '#57406e');
    grad.addColorStop(1, '#3d2b52');
  } else {
    grad.addColorStop(0, '#4a4652');
    grad.addColorStop(1, '#33303c');
  }
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = grad;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = enabled ? PALETTE.gold : 'rgba(247,239,220,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = enabled ? '#fff8ea' : 'rgba(247,239,220,0.55)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.min(24, rect.h * 0.42)}px ${FONT}`;
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
}

/** Which rects glow for the current selection — exactly the legal targets. */
function glowTargets(state, ui) {
  const glows = { creatures: new Set(), witch: false, you: false, zone: false };
  if (state.winner !== null || state.active !== YOU) return glows;
  if (ui.selectedAttackerUid != null) {
    for (const t of legalAttackTargets(state, YOU)) {
      if (t.kind === 'creature') glows.creatures.add(t.uid);
      else glows.witch = true;
    }
  } else if (ui.selectedHand != null) {
    const card = CARDS[state.players[YOU].hand[ui.selectedHand]];
    if (!card) return glows;
    if (card.type === 'creature') glows.zone = true;
    else if (card.target === 'any') {
      // "a creature or duelist": every creature on both boards and both
      // duelists are legal, so all of them glow.
      for (const side of [YOU, WITCH]) {
        for (const c of state.players[side].board) glows.creatures.add(c.uid);
      }
      glows.witch = true;
      glows.you = true;
    } else if (card.target === 'friendly') {
      for (const c of state.players[YOU].board) glows.creatures.add(c.uid);
    }
  }
  return glows;
}

/** A bold curved arrow from the selected card toward its target row.
 *  Long upward arrows bow through the garden channel on the left, and the
 *  caller draws the arrow under the cards, so it never crosses a card
 *  name or stat badge. */
function drawTargetArrow(ctx, from, to, now) {
  const pulse = 0.8 + 0.2 * Math.sin(now / 260);
  const long = from.y - to.y > 200;
  const c1 = long ? { x: 300, y: from.y - 70 } : { x: (from.x + to.x) / 2 + 90, y: (from.y + to.y) / 2 };
  const c2 = long ? { x: 300, y: to.y + 90 } : c1;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [width, color] of [[8, 'rgba(24,18,36,0.65)'], [4.5, PALETTE.glow]]) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = color === PALETTE.glow ? pulse : 1;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, to.x, to.y);
    ctx.stroke();
  }
  const angle = Math.atan2(to.y - c2.y, to.x - c2.x);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.glow;
  ctx.beginPath();
  ctx.moveTo(to.x + Math.cos(angle) * 15, to.y + Math.sin(angle) * 15);
  ctx.lineTo(to.x + Math.cos(angle + 2.55) * 19, to.y + Math.sin(angle + 2.55) * 19);
  ctx.lineTo(to.x + Math.cos(angle - 2.55) * 19, to.y + Math.sin(angle - 2.55) * 19);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function draw(state, ui, now = 0) {
    const { width: W, height: H } = FIELD;
    // Letterbox: fit 1280x800 into the window, centred, dark surround.
    const scale = Math.min(canvas.width / W, canvas.height / H);
    const ox = (canvas.width - W * scale) / 2;
    const oy = (canvas.height - H * scale) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#120e1e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, ox, oy);

    drawGarden(ctx, state.seed);
    const glows = glowTargets(state, ui);
    const you = state.players[YOU];
    const witch = state.players[WITCH];

    // Opponent hand, face-down fan.
    const oppN = witch.hand.length;
    for (let i = 0; i < oppN; i += 1) {
      const b = opponentBackRect(i, oppN);
      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate(b.angle);
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 7;
      ctx.shadowOffsetY = 3;
      drawCardBack(ctx, -b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 14.5px ${FONT}`;
    ctx.fillText(`Witch's hand · ${oppN} cards`, 238, 142);

    // Portraits, names, ember, piles.
    drawPortrait(ctx, WITCH_PORTRAIT, WITCH, state, now, glows.witch);
    drawEmber(ctx, 782, 84, witch);
    drawPiles(ctx, WITCH_PILES, witch);
    drawPortrait(ctx, YOU_PORTRAIT, YOU, state, now, glows.you);
    drawNamePlate(ctx, 108, 600, 'You, the Gardener', state.active === YOU);
    drawEmber(ctx, 14, 566, you);
    drawPiles(ctx, YOUR_PILES, you);

    drawSidePanel(ctx, state);
    drawLog(ctx, state);

    // Arrow from the selection toward its target row / the Witch, drawn
    // UNDER the board and hand cards so it never crosses a card name or
    // stat badge; it shows in the garden channels and between rows.
    if (state.winner === null && state.active === YOU && ui.screen === SCREEN_PLAY) {
      let from = null;
      let to = null;
      if (ui.selectedHand != null && you.hand[ui.selectedHand]) {
        const r = handCardRect(ui.selectedHand, you.hand.length, true);
        from = { x: r.x + r.w / 2, y: r.y + 6 };
        const card = CARDS[you.hand[ui.selectedHand]];
        if (card.type === 'creature') to = { x: 640, y: 460 };
        else if (card.target === 'any') to = { x: WITCH_PORTRAIT.x - 42, y: WITCH_PORTRAIT.y + 34 };
        else if (card.target === 'friendly') to = { x: 640, y: 460 };
      } else if (ui.selectedAttackerUid != null) {
        const idx = you.board.findIndex((c) => c.uid === ui.selectedAttackerUid);
        if (idx >= 0) {
          const r = boardCardRect(YOU, idx, you.board.length);
          from = { x: r.x + r.w / 2, y: r.y + 4 };
          to = glows.witch
            ? { x: WITCH_PORTRAIT.x - 42, y: WITCH_PORTRAIT.y + 34 }
            : { x: 640, y: 268 };
        }
      }
      if (from && to) drawTargetArrow(ctx, from, to, now);
    }

    // Board rows.
    if (glows.zone) {
      const zone = boardZoneRect(YOU);
      ctx.save();
      ctx.strokeStyle = PALETTE.glow;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 7]);
      ctx.shadowColor = PALETTE.glow;
      ctx.shadowBlur = 14;
      roundRect(ctx, zone.x, zone.y, zone.w, zone.h, 16);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = PALETTE.glow;
      ctx.textAlign = 'center';
      ctx.font = `700 15px ${FONT}`;
      ctx.fillText('click your side of the table to play it', 640, zone.y + zone.h + 18);
    }
    for (const side of [WITCH, YOU]) {
      const board = state.players[side].board;
      if (board.length === 0 && !(side === YOU && glows.zone)) {
        const zone = boardZoneRect(side);
        ctx.save();
        ctx.strokeStyle = 'rgba(247,239,220,0.16)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([7, 8]);
        roundRect(ctx, zone.x + 90, zone.y, zone.w - 180, zone.h, 16);
        ctx.stroke();
        ctx.restore();
      }
      board.forEach((creature, i) => {
        const rect = boardCardRect(side, i, board.length);
        const card = CARDS[creature.cardId];
        const exhausted = side === YOU && !creature.ready && state.active === YOU;
        drawCardFace(ctx, rect, card, { creature, dim: exhausted, board: true });
        if (glows.creatures.has(creature.uid)) glowRing(ctx, rect, now, PALETTE.bad);
        if (ui.selectedAttackerUid === creature.uid) glowRing(ctx, rect, now);
        if (side === YOU && creature.ready && state.active === YOU && state.winner === null
          && ui.selectedAttackerUid !== creature.uid) {
          // Ready to attack: a slim gold outline (no marker dots).
          ctx.save();
          ctx.strokeStyle = 'rgba(242,193,78,0.85)';
          ctx.lineWidth = 2.6;
          roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 14);
          ctx.stroke();
          ctx.restore();
        }
      });
    }

    // Turn banner across the middle.
    if (ui.banner) {
      ctx.save();
      ctx.font = `700 21px ${FONT_DISPLAY}`;
      const w = ctx.measureText(ui.banner).width + 52;
      panel(ctx, { x: 640 - w / 2, y: 338, w, h: 38 }, 'rgba(58,38,16,0.92)');
      ctx.fillStyle = PALETTE.glow;
      ctx.textAlign = 'center';
      ctx.fillText(ui.banner, 640, 358);
      ctx.restore();
    }

    // End Turn + contextual hint.
    const canEnd = state.active === YOU && state.winner === null && ui.screen === SCREEN_PLAY;
    drawButton(ctx, END_TURN, state.winner !== null ? 'Duel Over'
      : (state.active === YOU ? 'End Turn  (Space)' : 'Witch\'s turn…'), canEnd, now);
    panel(ctx, HINT_PANEL);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.font = `600 14.5px ${FONT}`;
    let hy = HINT_PANEL.y + 24;
    for (const line of wrapText(ctx, ui.hint || '', HINT_PANEL.w - 28).slice(0, 4)) {
      ctx.fillText(line, HINT_PANEL.x + 14, hy);
      hy += 20;
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 11.5px ${FONT}`;
    ctx.fillText('1-7 select · Enter play · Tab cycle', HINT_PANEL.x + 14, HINT_PANEL.y + HINT_PANEL.h - 12);

    drawNamePlate(ctx, 640, 144, 'The Bramble Witch', state.active === WITCH);

    // Your hand, face-up and readable; selected card lifted.
    const n = you.hand.length;
    you.hand.forEach((id, i) => {
      const card = CARDS[id];
      const selected = ui.selectedHand === i;
      let rect = handCardRect(i, n, selected);
      if (!selected && ui.hoverHand === i && state.active === YOU) rect = { ...rect, y: rect.y - 14 };
      const affordable = card.cost <= you.ember && state.active === YOU;
      drawCardFace(ctx, rect, card, { unaffordable: !affordable, dim: state.active !== YOU });
      if (selected) glowRing(ctx, rect, now);
      // Hand position number for keyboard play, on the frame corner.
      ctx.fillStyle = 'rgba(24,18,36,0.9)';
      ctx.beginPath(); ctx.arc(rect.x + rect.w - 3, rect.y + 3, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = PALETTE.text;
      ctx.font = `700 12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(String(i + 1), rect.x + rect.w - 3, rect.y + 4);
    });
    if (n === 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.textAlign = 'center';
      ctx.font = `italic 600 16px ${FONT}`;
      ctx.fillText('Your hand is empty — the garden provides next turn.', 640, 680);
    }

    // Floating damage / heal numbers.
    for (const f of ui.floaters || []) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - f.age / 1.15);
      ctx.font = `800 30px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(24,18,36,0.85)';
      const fy = f.y - f.age * 52;
      ctx.strokeText(f.text, f.x, fy);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, fy);
      ctx.restore();
    }

    if (ui.screen === SCREEN_TITLE) drawTitle(ctx, ui, now);
    if (ui.screen === SCREEN_END) drawEnd(ctx, state, ui, now);
  }

  function drawTitle(ctx, ui, now) {
    ctx.fillStyle = 'rgba(14,10,26,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const box = { x: 270, y: 104, w: 740, h: 528 };
    panel(ctx, box, 'rgba(30,22,46,0.96)');
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawClover(ctx, 640, 146, 20, '#a8d97e');
    drawSuitGlyph(ctx, 'ember', 592, 146, 16, PALETTE.ember);
    drawSuitGlyph(ctx, 'star', 688, 146, 15, '#c9d6f2');
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 60px ${FONT_DISPLAY}`;
    ctx.fillText('Cinder & Clover', 640, 202);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `italic 600 21px ${FONT_DISPLAY}`;
    ctx.fillText('a turn-based card duel at the Bramble Witch\'s garden table', 640, 242);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `500 16.5px ${FONT}`;
    const how = [
      'Both duelists start at 24 life. Each turn your ember grows (3 → 8),',
      'you draw a card, play creatures and spells, then attack.',
      'Reduce the Witch to 0 life before the brambles take you.',
    ];
    how.forEach((line, i) => ctx.fillText(line, 640, 278 + i * 24));

    // Suit legend.
    const suits = Object.entries(SUITS);
    suits.forEach(([key, suit], i) => {
      const cx = 368 + i * 182;
      ctx.fillStyle = 'rgba(247,239,220,0.07)';
      roundRect(ctx, cx - 82, 356, 164, 98, 12);
      ctx.fill();
      ctx.strokeStyle = suit.color;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      drawSuitGlyph(ctx, key, cx, 386, 18, suit.color);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `700 17px ${FONT}`;
      ctx.fillText(suit.name, cx, 418);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `500 13px ${FONT}`;
      ctx.fillText(suit.role, cx, 439);
    });

    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 14.5px ${FONT}`;
    ctx.fillText('Click a card, then a glowing target · click a ready creature to attack', 640, 482);
    ctx.fillText('Keys: 1-7 select · Enter play · Tab cycle · Space end turn · R restart · M mute', 640, 506);
    if (ui.best) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `600 14px ${FONT}`;
      ctx.fillText(ui.best, 640, 532);
    }
    drawButton(ctx, TITLE_START, 'Start the Duel', true, now);
    ctx.restore();
  }

  function drawEnd(ctx, state, ui, now) {
    const won = state.winner === YOU;
    // Light veil only: the real final board stays visible around the card.
    ctx.fillStyle = won ? 'rgba(20,34,16,0.42)' : 'rgba(26,10,20,0.48)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const box = { x: 360, y: 196, w: 560, h: 384 };
    panel(ctx, box, won ? 'rgba(34,48,28,0.97)' : 'rgba(46,26,42,0.97)');
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (won) {
      drawClover(ctx, 640, 252, 30, '#a8d97e');
      drawSuitGlyph(ctx, 'ember', 566, 252, 20, PALETTE.ember);
      drawSuitGlyph(ctx, 'star', 714, 252, 19, '#c9d6f2');
    } else {
      drawWitch(ctx, 640, 256, 46, false);
    }
    ctx.fillStyle = won ? PALETTE.glow : '#efc3d6';
    ctx.font = `700 52px ${FONT_DISPLAY}`;
    ctx.fillText(won ? 'You Win!' : 'The Witch Wins', 640, 322);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 600 17px ${FONT_DISPLAY}`;
    ctx.fillText(
      won ? 'Her lantern gutters out; the clover is yours.' : 'The brambles close over the table… this time.',
      640, 358,
    );
    // Final numbers, large: turns and both life totals (clamped at 0).
    const you = state.players[YOU];
    const witch = state.players[WITCH];
    ctx.font = `800 28px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(
      `Turns ${state.turn}   ·   You ${Math.max(0, you.life)} life   ·   Witch ${Math.max(0, witch.life)} life`,
      640, 402,
    );
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 15px ${FONT}`;
    ctx.fillText(
      won ? 'A four-leaf evening. Play again for a new shuffle.' : 'Every gardener loses a bed or two. Shuffle and retry.',
      640, 440,
    );
    if (ui.best) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `600 14px ${FONT}`;
      ctx.fillText(ui.best, 640, 468);
    }
    drawButton(ctx, END_AGAIN, 'Play Again  (R)', true, now);
    ctx.restore();
  }

  return { draw, inRect };
}
