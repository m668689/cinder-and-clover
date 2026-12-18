// All art is procedural canvas paths: the dusk garden, the mossy stone
// table, both portraits, suit glyphs and a small emblem per card. No image
// files, no fonts beyond the system stack, no network.

import { FIELD, PALETTE, SUITS } from './config.js';
import { createRandom } from './random.js';

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** The dusk garden behind the table: sky, moon, hedges, fireflies, table. */
export function drawGarden(ctx, seed = 7) {
  const { width: W, height: H } = FIELD;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#241a3d');
  sky.addColorStop(0.42, '#3d2a4d');
  sky.addColorStop(0.72, '#4a3a3a');
  sky.addColorStop(1, '#2c2f22');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Stars and a low crescent moon.
  const rng = createRandom(seed * 977 + 13);
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  for (let i = 0; i < 90; i += 1) {
    const x = rng() * W;
    const y = rng() * 300;
    const r = 0.7 + rng() * 1.5;
    ctx.globalAlpha = 0.25 + rng() * 0.65;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f7e7bd';
  ctx.beginPath(); ctx.arc(1168, 74, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1e42';
  ctx.beginPath(); ctx.arc(1184, 64, 26, 0, Math.PI * 2); ctx.fill();

  // Hedge silhouettes left and right, with bramble arcs.
  for (const side of [0, 1]) {
    const baseX = side === 0 ? 0 : W;
    const dir = side === 0 ? 1 : -1;
    ctx.fillStyle = '#22301f';
    ctx.beginPath();
    ctx.moveTo(baseX, H);
    for (let y = H; y >= 120; y -= 46) {
      const bulge = 46 + rng() * 58;
      ctx.quadraticCurveTo(baseX + dir * bulge, y - 23, baseX + dir * (30 + rng() * 34), y - 46);
    }
    ctx.lineTo(baseX, 90);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,120,70,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i += 1) {
      const x = baseX + dir * (8 + rng() * 52);
      const y = 140 + rng() * 560;
      ctx.beginPath();
      ctx.arc(x, y, 9 + rng() * 16, rng() * 3, rng() * 3 + 2.4);
      ctx.stroke();
    }
    // Clover flecks in the hedge.
    for (let i = 0; i < 10; i += 1) {
      const x = baseX + dir * (14 + rng() * 46);
      const y = 170 + rng() * 540;
      drawClover(ctx, x, y, 5 + rng() * 4, 'rgba(140,190,110,0.75)');
    }
  }

  // The mossy stone table: a broad ellipse the duel is played on.
  const table = ctx.createRadialGradient(640, 420, 80, 640, 420, 620);
  table.addColorStop(0, '#5d6650');
  table.addColorStop(0.55, '#48523e');
  table.addColorStop(1, '#313a2a');
  ctx.fillStyle = table;
  ctx.beginPath();
  ctx.ellipse(640, 428, 618, 356, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,26,16,0.85)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190,200,160,0.20)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 428, 596, 338, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Stone seams and moss patches on the table.
  ctx.strokeStyle = 'rgba(28,34,22,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const y = 150 + i * 92;
    ctx.beginPath();
    ctx.moveTo(150 + rng() * 60, y);
    ctx.quadraticCurveTo(640, y + 26 - rng() * 52, 1130 - rng() * 60, y);
    ctx.stroke();
  }
  for (let i = 0; i < 46; i += 1) {
    const x = 130 + rng() * 1020;
    const y = 130 + rng() * 600;
    ctx.fillStyle = `rgba(${90 + rng() * 50 | 0},${130 + rng() * 50 | 0},70,${0.10 + rng() * 0.16})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 14 + rng() * 34, 7 + rng() * 15, rng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fireflies drifting over the table (positions fixed by seed).
  for (let i = 0; i < 26; i += 1) {
    const x = 90 + rng() * 1100;
    const y = 90 + rng() * 620;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 13);
    glow.addColorStop(0, 'rgba(255,230,150,0.9)');
    glow.addColorStop(0.35, 'rgba(255,214,110,0.35)');
    glow.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffedb0';
    ctx.beginPath(); ctx.arc(x, y, 1.9, 0, Math.PI * 2); ctx.fill();
  }

  // A lantern at each near corner of the table.
  drawLantern(ctx, 62, 742);
  drawLantern(ctx, 1218, 742);
}

function drawLantern(ctx, x, y) {
  const glow = ctx.createRadialGradient(x, y - 26, 2, x, y - 26, 74);
  glow.addColorStop(0, 'rgba(255,176,84,0.55)');
  glow.addColorStop(1, 'rgba(255,176,84,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y - 26, 74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e2620';
  roundRect(ctx, x - 15, y - 52, 30, 44, 6); ctx.fill();
  ctx.fillStyle = '#ffb054';
  roundRect(ctx, x - 10, y - 47, 20, 34, 4); ctx.fill();
  ctx.fillStyle = '#ffe2a8';
  ctx.beginPath(); ctx.ellipse(x, y - 30, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e2620';
  ctx.fillRect(x - 18, y - 58, 36, 7);
  ctx.fillRect(x - 18, y - 10, 36, 6);
}

/** A three-leaf clover centred on (x, y). */
export function drawClover(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.4, r * 0.28);
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.4);
  ctx.quadraticCurveTo(x + r * 0.5, y + r * 1.2, x + r * 0.9, y + r * 1.7);
  ctx.stroke();
}

/** Suit glyph: flame / oak leaf / thorn / star. */
export function drawSuitGlyph(ctx, suit, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (suit === 'ember') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.85, -r * 0.1, r * 0.55, r * 0.55);
    ctx.quadraticCurveTo(r * 0.3, r, 0, r);
    ctx.quadraticCurveTo(-r * 0.3, r, -r * 0.55, r * 0.55);
    ctx.quadraticCurveTo(-r * 0.85, -r * 0.1, 0, -r);
    ctx.fill();
  } else if (suit === 'oak') {
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.15, r * 0.62, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = r * 0.22;
    ctx.beginPath(); ctx.moveTo(0, r * 0.5); ctx.lineTo(0, r * 1.05); ctx.stroke();
  } else if (suit === 'thorn') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.3, 0, r * 0.75, r * 0.8);
    ctx.quadraticCurveTo(0, r * 0.45, -r * 0.75, r * 0.8);
    ctx.quadraticCurveTo(-r * 0.3, 0, 0, -r);
    ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The Bramble Witch: hooded, thorn-crowned, lantern-eyed. */
export function drawWitch(ctx, x, y, r, hurt = false) {
  ctx.save();
  ctx.translate(x, y);
  // Hood and shoulders.
  ctx.fillStyle = '#3d2b52';
  ctx.beginPath();
  ctx.moveTo(-r * 0.95, r);
  ctx.quadraticCurveTo(-r * 1.05, -r * 0.4, 0, -r * 1.12);
  ctx.quadraticCurveTo(r * 1.05, -r * 0.4, r * 0.95, r);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c1f3f';
  ctx.beginPath();
  ctx.moveTo(-r * 0.62, r);
  ctx.quadraticCurveTo(-r * 0.7, -r * 0.35, 0, -r * 0.86);
  ctx.quadraticCurveTo(r * 0.7, -r * 0.35, r * 0.62, r);
  ctx.closePath(); ctx.fill();
  // Face.
  ctx.fillStyle = hurt ? '#e8b7a0' : '#eec39f';
  ctx.beginPath(); ctx.ellipse(0, -r * 0.08, r * 0.42, r * 0.52, 0, 0, Math.PI * 2); ctx.fill();
  // Hair strands.
  ctx.strokeStyle = '#5a3a63';
  ctx.lineWidth = r * 0.09;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * r * 0.34, -r * 0.5);
    ctx.quadraticCurveTo(s * r * 0.55, 0, s * r * 0.42, r * 0.62);
    ctx.stroke();
  }
  // Eyes: amber, unimpressed.
  ctx.fillStyle = '#ffb054';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(s * r * 0.17, -r * 0.16, r * 0.075, r * 0.05, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#4a2c3a';
  ctx.lineWidth = r * 0.045;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * r * 0.27, -r * 0.3);
    ctx.lineTo(s * r * 0.07, -r * 0.24);
    ctx.stroke();
  }
  // Small crooked smile.
  ctx.beginPath();
  ctx.arc(r * 0.04, r * 0.14, r * 0.16, 0.25, Math.PI - 0.7);
  ctx.stroke();
  // Thorn crown.
  ctx.strokeStyle = '#4a5d33';
  ctx.lineWidth = r * 0.07;
  ctx.beginPath(); ctx.arc(0, -r * 0.52, r * 0.46, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.fillStyle = '#6d8a4a';
  for (let i = 0; i < 5; i += 1) {
    const a = Math.PI * (1.14 + i * 0.18);
    const bx = Math.cos(a) * r * 0.46;
    const by = -r * 0.52 + Math.sin(a) * r * 0.46;
    ctx.beginPath();
    ctx.moveTo(bx - r * 0.05, by);
    ctx.lineTo(bx + Math.cos(a) * r * 0.22, by + Math.sin(a) * r * 0.22);
    ctx.lineTo(bx + r * 0.05, by);
    ctx.closePath(); ctx.fill();
  }
  drawClover(ctx, -r * 0.55, r * 0.55, r * 0.16, '#8fbf6a');
  ctx.restore();
}

/** You, the gardener: straw hat, green coat, clover pin. */
export function drawGardener(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3f5a34';
  ctx.beginPath();
  ctx.moveTo(-r * 0.9, r);
  ctx.quadraticCurveTo(-r * 0.85, r * 0.1, -r * 0.4, -r * 0.05);
  ctx.lineTo(r * 0.4, -r * 0.05);
  ctx.quadraticCurveTo(r * 0.85, r * 0.1, r * 0.9, r);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.ellipse(0, -r * 0.28, r * 0.4, r * 0.48, 0, 0, Math.PI * 2); ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e3c078';
  ctx.beginPath(); ctx.ellipse(0, -r * 0.62, r * 0.86, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -r * 0.74, r * 0.46, r * 0.34, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(-r * 0.46, -r * 0.72, r * 0.92, r * 0.12);
  // Eyes and a determined grin.
  ctx.fillStyle = '#33241a';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.arc(s * r * 0.16, -r * 0.3, r * 0.045, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = r * 0.045;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -r * 0.08, r * 0.17, 0.35, Math.PI - 0.35); ctx.stroke();
  // Scarf and clover pin.
  ctx.fillStyle = '#b0527d';
  ctx.beginPath(); ctx.ellipse(0, r * 0.16, r * 0.42, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  drawClover(ctx, r * 0.42, r * 0.48, r * 0.17, '#a8d97e');
  ctx.restore();
}

/**
 * Card art: one distinct procedural scene per card (18), drawn as bold
 * silhouettes with a second detail colour over a suit-tinted sky. No two
 * cards share a figure — the moss sprite is a sprouting blob, the sentinel
 * an armoured tree with a shield, the oakheart a hollow-hearted giant.
 */
export function drawCardArt(ctx, card, x, y, w, h) {
  const suit = SUITS[card.suit];
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, suit.deep);
  grad.addColorStop(1, suit.color);
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.save();
  roundRect(ctx, x, y, w, h, 8);
  ctx.clip();
  const cx = x + w / 2;
  const ground = y + h * 0.92;
  // Low hill the figure stands on (colour varies by suit, shape by card).
  ctx.fillStyle = 'rgba(20,16,34,0.38)';
  ctx.beginPath();
  ctx.ellipse(cx, y + h * 1.04, w * 0.62, h * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  const s = h; // figure scale: the window height
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const id = card.id;
  const ink = '#fdf6e3';
  const dark = 'rgba(24,16,30,0.85)';

  const eyes = (ex, ey, gap, r, color = dark) => {
    ctx.fillStyle = color;
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.arc(ex + d * gap, ey, r, 0, Math.PI * 2); ctx.fill();
    }
  };
  const star4 = (sx, sy, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(sx, sy - r);
    ctx.quadraticCurveTo(sx, sy, sx + r, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy + r);
    ctx.quadraticCurveTo(sx, sy, sx - r, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy - r);
    ctx.fill();
  };

  if (id === 'cinder-imp') {
    // Horned imp: round body, bat wings, curling tail, grin.
    ctx.fillStyle = '#ffb054';
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + d * s * 0.12, ground - s * 0.52);
      ctx.quadraticCurveTo(cx + d * s * 0.52, ground - s * 0.78, cx + d * s * 0.46, ground - s * 0.34);
      ctx.quadraticCurveTo(cx + d * s * 0.3, ground - s * 0.44, cx + d * s * 0.14, ground - s * 0.34);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = s * 0.055;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.14, ground - s * 0.1);
    ctx.quadraticCurveTo(cx + s * 0.44, ground - s * 0.02, cx + s * 0.4, ground - s * 0.3);
    ctx.stroke();
    drawSuitGlyph(ctx, 'ember', cx + s * 0.4, ground - s * 0.38, s * 0.09, '#ffd9a0');
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath(); ctx.ellipse(cx, ground - s * 0.34, s * 0.21, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    for (const d of [-1, 1]) { // horns
      ctx.beginPath();
      ctx.moveTo(cx + d * s * 0.1, ground - s * 0.58);
      ctx.quadraticCurveTo(cx + d * s * 0.26, ground - s * 0.72, cx + d * s * 0.3, ground - s * 0.88);
      ctx.quadraticCurveTo(cx + d * s * 0.16, ground - s * 0.74, cx + d * s * 0.02, ground - s * 0.62);
      ctx.closePath(); ctx.fill();
    }
    eyes(cx, ground - s * 0.42, s * 0.08, s * 0.032);
    ctx.strokeStyle = dark; ctx.lineWidth = s * 0.03;
    ctx.beginPath(); ctx.arc(cx, ground - s * 0.3, s * 0.09, 0.3, Math.PI - 0.3); ctx.stroke();
  } else if (id === 'ember-hound') {
    // Hound in profile: body, head with snout and ear, legs, flame tail.
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath(); ctx.ellipse(cx - s * 0.05, ground - s * 0.34, s * 0.34, s * 0.19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + s * 0.3, ground - s * 0.52, s * 0.16, s * 0.15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); // snout
    ctx.moveTo(cx + s * 0.38, ground - s * 0.56);
    ctx.lineTo(cx + s * 0.56, ground - s * 0.46);
    ctx.lineTo(cx + s * 0.38, ground - s * 0.4);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); // ear
    ctx.moveTo(cx + s * 0.22, ground - s * 0.62);
    ctx.lineTo(cx + s * 0.3, ground - s * 0.86);
    ctx.lineTo(cx + s * 0.38, ground - s * 0.6);
    ctx.closePath(); ctx.fill();
    for (const lx of [-0.3, -0.16, 0.14, 0.26]) ctx.fillRect(cx + lx * s, ground - s * 0.24, s * 0.07, s * 0.24);
    drawSuitGlyph(ctx, 'ember', cx - s * 0.44, ground - s * 0.52, s * 0.16, '#ffb054');
    ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = s * 0.06;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.36, ground - s * 0.4);
    ctx.quadraticCurveTo(cx - s * 0.48, ground - s * 0.42, cx - s * 0.44, ground - s * 0.62);
    ctx.stroke();
    eyes(cx + s * 0.32, ground - s * 0.55, 0, s * 0.03);
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(cx + s * 0.54, ground - s * 0.47, s * 0.028, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'cinder-roc') {
    // Great bird: swept wings, hooked beak, tail streamers.
    ctx.fillStyle = '#ffb054';
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, ground - s * 0.5);
      ctx.quadraticCurveTo(cx + d * s * 0.5, ground - s * 0.95, cx + d * s * 0.62, ground - s * 0.55);
      ctx.quadraticCurveTo(cx + d * s * 0.38, ground - s * 0.62, cx + d * s * 0.3, ground - s * 0.42);
      ctx.quadraticCurveTo(cx + d * s * 0.16, ground - s * 0.5, cx, ground - s * 0.38);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = s * 0.05;
    for (const d of [-1, 0, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + d * s * 0.06, ground - s * 0.3);
      ctx.quadraticCurveTo(cx + d * s * 0.16, ground - s * 0.12, cx + d * s * 0.2, ground - s * 0.02);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath(); ctx.ellipse(cx, ground - s * 0.48, s * 0.15, s * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, ground - s * 0.74, s * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e86a3a';
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.07, ground - s * 0.78);
    ctx.quadraticCurveTo(cx + s * 0.24, ground - s * 0.74, cx + s * 0.16, ground - s * 0.62);
    ctx.quadraticCurveTo(cx + s * 0.08, ground - s * 0.68, cx + s * 0.05, ground - s * 0.7);
    ctx.closePath(); ctx.fill();
    eyes(cx, ground - s * 0.76, s * 0.05, s * 0.026);
  } else if (id === 'sparkfall') {
    // Sparks raining down in streaks.
    ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = s * 0.045;
    const drops = [[-0.42, 0.1], [-0.24, 0.3], [-0.05, 0.06], [0.14, 0.34], [0.32, 0.14], [0.46, 0.4], [-0.34, 0.55], [0.02, 0.52], [0.24, 0.62]];
    for (const [dx, dy] of drops) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * s + s * 0.1, y + h * dy);
      ctx.lineTo(cx + dx * s, y + h * dy + s * 0.2);
      ctx.stroke();
      drawSuitGlyph(ctx, 'ember', cx + dx * s, y + h * dy + s * 0.26, s * 0.07, '#ffb054');
    }
    star4(cx - s * 0.44, y + h * 0.82, s * 0.07, ink);
    star4(cx + s * 0.44, y + h * 0.86, s * 0.06, ink);
  } else if (id === 'wildfire-bloom') {
    // A flower made of flame, petals open, sparks rising.
    ctx.strokeStyle = '#7fa653'; ctx.lineWidth = s * 0.07;
    ctx.beginPath();
    ctx.moveTo(cx, ground);
    ctx.quadraticCurveTo(cx - s * 0.06, ground - s * 0.3, cx, ground - s * 0.44);
    ctx.stroke();
    ctx.fillStyle = '#7fa653';
    ctx.beginPath(); ctx.ellipse(cx - s * 0.18, ground - s * 0.16, s * 0.16, s * 0.07, -0.6, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 7; i += 1) {
      const a = -Math.PI / 2 + (i - 3) * 0.52;
      const px = cx + Math.cos(a) * s * 0.3;
      const py = ground - s * 0.52 + Math.sin(a) * s * 0.3;
      drawSuitGlyph(ctx, 'ember', px, py, s * 0.17, i % 2 ? '#ffb054' : '#e86a3a');
    }
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath(); ctx.arc(cx, ground - s * 0.52, s * 0.13, 0, Math.PI * 2); ctx.fill();
    star4(cx - s * 0.48, y + h * 0.2, s * 0.06, ink);
    star4(cx + s * 0.5, y + h * 0.3, s * 0.07, ink);
  } else if (id === 'moss-sprite') {
    // Small round moss blob with a sprout — no trunk, no tree.
    ctx.fillStyle = '#a8d97e';
    ctx.beginPath(); ctx.ellipse(cx, ground - s * 0.26, s * 0.3, s * 0.27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fa653';
    for (const [dx, dy, r] of [[-0.18, -0.42, 0.13], [0.16, -0.46, 0.11], [0, -0.5, 0.14], [-0.26, -0.24, 0.1], [0.27, -0.22, 0.1]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, ground + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#5d8a3a'; ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.moveTo(cx, ground - s * 0.55);
    ctx.quadraticCurveTo(cx + s * 0.02, ground - s * 0.68, cx + s * 0.06, ground - s * 0.74);
    ctx.stroke();
    ctx.fillStyle = '#cfe6ae';
    ctx.beginPath(); ctx.ellipse(cx - s * 0.06, ground - s * 0.76, s * 0.13, s * 0.06, -0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + s * 0.16, ground - s * 0.8, s * 0.13, s * 0.06, 0.7, 0, Math.PI * 2); ctx.fill();
    eyes(cx, ground - s * 0.3, s * 0.1, s * 0.035);
    ctx.strokeStyle = dark; ctx.lineWidth = s * 0.028;
    ctx.beginPath(); ctx.arc(cx, ground - s * 0.2, s * 0.07, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.fillStyle = 'rgba(240,160,160,0.8)';
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.arc(cx + d * s * 0.19, ground - s * 0.2, s * 0.045, 0, Math.PI * 2); ctx.fill();
    }
  } else if (id === 'clover-keeper') {
    // Hooded keeper with a clover staff and lantern.
    ctx.fillStyle = '#cfe6ae';
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.26, ground);
    ctx.quadraticCurveTo(cx - s * 0.3, ground - s * 0.5, cx, ground - s * 0.82);
    ctx.quadraticCurveTo(cx + s * 0.3, ground - s * 0.5, cx + s * 0.26, ground);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f0c297';
    ctx.beginPath(); ctx.ellipse(cx, ground - s * 0.58, s * 0.14, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
    eyes(cx, ground - s * 0.6, s * 0.055, s * 0.026);
    ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.34, ground);
    ctx.lineTo(cx + s * 0.38, ground - s * 0.78);
    ctx.stroke();
    drawClover(ctx, cx + s * 0.39, ground - s * 0.84, s * 0.13, '#a8d97e');
    ctx.fillStyle = '#ffb054';
    roundRect(ctx, cx - s * 0.48, ground - s * 0.42, s * 0.16, s * 0.22, 3);
    ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = s * 0.03;
    ctx.stroke();
  } else if (id === 'oak-sentinel') {
    // Armoured tree: straight trunk, round canopy, shield and spear.
    ctx.fillStyle = '#5a3d22';
    ctx.fillRect(cx - s * 0.09, ground - s * 0.44, s * 0.18, s * 0.44);
    ctx.fillStyle = '#7fa653';
    ctx.beginPath(); ctx.arc(cx, ground - s * 0.62, s * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a8d97e';
    ctx.beginPath(); ctx.arc(cx - s * 0.16, ground - s * 0.72, s * 0.17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + s * 0.18, ground - s * 0.7, s * 0.15, 0, Math.PI * 2); ctx.fill();
    eyes(cx, ground - s * 0.6, s * 0.09, s * 0.032);
    // Shield with a clover boss.
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.44, ground - s * 0.44);
    ctx.lineTo(cx - s * 0.14, ground - s * 0.44);
    ctx.quadraticCurveTo(cx - s * 0.14, ground - s * 0.1, cx - s * 0.29, ground - s * 0.02);
    ctx.quadraticCurveTo(cx - s * 0.44, ground - s * 0.1, cx - s * 0.44, ground - s * 0.44);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = s * 0.035; ctx.stroke();
    drawClover(ctx, cx - s * 0.29, ground - s * 0.3, s * 0.08, '#cfe6ae');
    // Spear.
    ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.36, ground);
    ctx.lineTo(cx + s * 0.36, ground - s * 0.8);
    ctx.stroke();
    ctx.fillStyle = '#d9dee8';
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.36, ground - s * 0.96);
    ctx.lineTo(cx + s * 0.43, ground - s * 0.78);
    ctx.lineTo(cx + s * 0.29, ground - s * 0.78);
    ctx.closePath(); ctx.fill();
  } else if (id === 'ancient-oakheart') {
    // Giant gnarled oak: wide canopy, root feet, glowing heart hollow.
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = s * 0.09;
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + d * s * 0.08, ground - s * 0.18);
      ctx.quadraticCurveTo(cx + d * s * 0.34, ground - s * 0.1, cx + d * s * 0.48, ground - s * 0.01);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + d * s * 0.06, ground - s * 0.52);
      ctx.quadraticCurveTo(cx + d * s * 0.36, ground - s * 0.66, cx + d * s * 0.52, ground - s * 0.6);
      ctx.stroke();
    }
    ctx.fillStyle = '#5a3d22';
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.17, ground);
    ctx.quadraticCurveTo(cx - s * 0.13, ground - s * 0.4, cx - s * 0.1, ground - s * 0.62);
    ctx.lineTo(cx + s * 0.1, ground - s * 0.62);
    ctx.quadraticCurveTo(cx + s * 0.13, ground - s * 0.4, cx + s * 0.17, ground);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d8a3a';
    for (const [dx, dy, r] of [[0, -0.82, 0.3], [-0.34, -0.68, 0.22], [0.34, -0.68, 0.22], [-0.16, -0.94, 0.2], [0.18, -0.92, 0.19]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, ground + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    // Heart hollow.
    ctx.fillStyle = '#ffb054';
    ctx.beginPath();
    ctx.moveTo(cx, ground - s * 0.2);
    ctx.quadraticCurveTo(cx - s * 0.14, ground - s * 0.34, cx - s * 0.07, ground - s * 0.42);
    ctx.quadraticCurveTo(cx - s * 0.02, ground - s * 0.47, cx, ground - s * 0.42);
    ctx.quadraticCurveTo(cx + s * 0.02, ground - s * 0.47, cx + s * 0.07, ground - s * 0.42);
    ctx.quadraticCurveTo(cx + s * 0.14, ground - s * 0.34, cx, ground - s * 0.2);
    ctx.fill();
    eyes(cx, ground - s * 0.56, s * 0.06, s * 0.026, '#ffd9a0');
  } else if (id === 'thorn-pixie') {
    // Pixie: dress triangle, double wings, thorn wand, hair bun.
    ctx.fillStyle = 'rgba(246,207,224,0.85)';
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx + d * s * 0.3, ground - s * 0.62, s * 0.24, s * 0.11, d * -0.55, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + d * s * 0.26, ground - s * 0.44, s * 0.18, s * 0.09, d * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f6cfe0';
    ctx.beginPath();
    ctx.moveTo(cx, ground - s * 0.56);
    ctx.lineTo(cx + s * 0.2, ground - s * 0.08);
    ctx.quadraticCurveTo(cx, ground - s * 0.18, cx - s * 0.2, ground - s * 0.08);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f6d7b8';
    ctx.beginPath(); ctx.arc(cx, ground - s * 0.68, s * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#57203c';
    ctx.beginPath(); ctx.arc(cx, ground - s * 0.82, s * 0.09, 0, Math.PI * 2); ctx.fill();
    eyes(cx, ground - s * 0.68, s * 0.05, s * 0.024);
    ctx.strokeStyle = '#57203c'; ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.1, ground - s * 0.5);
    ctx.lineTo(cx + s * 0.36, ground - s * 0.72);
    ctx.stroke();
    drawSuitGlyph(ctx, 'thorn', cx + s * 0.42, ground - s * 0.78, s * 0.11, '#f6cfe0');
    star4(cx - s * 0.44, ground - s * 0.3, s * 0.06, ink);
  } else if (id === 'briar-witchling') {
    // Small witch: pointed hat, cloak, bramble staff.
    ctx.fillStyle = '#e8c8dc';
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.28, ground);
    ctx.quadraticCurveTo(cx - s * 0.24, ground - s * 0.42, cx, ground - s * 0.52);
    ctx.quadraticCurveTo(cx + s * 0.24, ground - s * 0.42, cx + s * 0.28, ground);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f0c297';
    ctx.beginPath(); ctx.ellipse(cx, ground - s * 0.56, s * 0.14, s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    eyes(cx, ground - s * 0.57, s * 0.055, s * 0.026);
    ctx.fillStyle = '#3d2b52';
    ctx.beginPath(); ctx.ellipse(cx, ground - s * 0.7, s * 0.3, s * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.17, ground - s * 0.7);
    ctx.quadraticCurveTo(cx - s * 0.05, ground - s * 1.0, cx + s * 0.14, ground - s * 1.04);
    ctx.quadraticCurveTo(cx + s * 0.1, ground - s * 0.86, cx + s * 0.17, ground - s * 0.7);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a5d33'; ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.38, ground);
    ctx.quadraticCurveTo(cx - s * 0.42, ground - s * 0.4, cx - s * 0.34, ground - s * 0.72);
    ctx.stroke();
    drawSuitGlyph(ctx, 'thorn', cx - s * 0.33, ground - s * 0.8, s * 0.1, '#a8d97e');
  } else if (id === 'nightshade-cat') {
    // Sitting cat silhouette: ears, curled tail, bell, nightshade berries.
    ctx.fillStyle = '#2c1f3f';
    ctx.beginPath(); ctx.ellipse(cx, ground - s * 0.26, s * 0.26, s * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, ground - s * 0.62, s * 0.19, 0, Math.PI * 2); ctx.fill();
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + d * s * 0.08, ground - s * 0.74);
      ctx.lineTo(cx + d * s * 0.17, ground - s * 0.98);
      ctx.lineTo(cx + d * s * 0.2, ground - s * 0.68);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#2c1f3f'; ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.22, ground - s * 0.08);
    ctx.quadraticCurveTo(cx + s * 0.52, ground - s * 0.04, cx + s * 0.48, ground - s * 0.36);
    ctx.stroke();
    eyes(cx, ground - s * 0.63, s * 0.075, s * 0.032, '#ffb054');
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(cx, ground - s * 0.42, s * 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b0527d';
    for (const [dx, dy] of [[-0.42, -0.14], [-0.34, -0.26], [-0.48, -0.3]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, ground + dy * s, s * 0.05, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#4a5d33'; ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.4, ground);
    ctx.quadraticCurveTo(cx - s * 0.44, ground - s * 0.2, cx - s * 0.4, ground - s * 0.36);
    ctx.stroke();
  } else if (id === 'thornmail-charm') {
    // Thorn-rimmed shield charm on a cord.
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.34, y + h * 0.06);
    ctx.quadraticCurveTo(cx, ground - s * 0.52, cx + s * 0.34, y + h * 0.06);
    ctx.stroke();
    ctx.fillStyle = '#e8c8dc';
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.3, ground - s * 0.62);
    ctx.lineTo(cx + s * 0.3, ground - s * 0.62);
    ctx.quadraticCurveTo(cx + s * 0.3, ground - s * 0.16, cx, ground - s * 0.04);
    ctx.quadraticCurveTo(cx - s * 0.3, ground - s * 0.16, cx - s * 0.3, ground - s * 0.62);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#57203c'; ctx.lineWidth = s * 0.04; ctx.stroke();
    drawSuitGlyph(ctx, 'thorn', cx, ground - s * 0.38, s * 0.18, '#b0527d');
    ctx.fillStyle = '#57203c';
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const px = cx + Math.cos(a) * s * 0.36;
      const py = ground - s * 0.38 + Math.sin(a) * s * 0.34;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(a) * s * 0.12, py + Math.sin(a) * s * 0.12);
      ctx.lineTo(px + Math.cos(a + 0.5) * s * 0.06, py + Math.sin(a + 0.5) * s * 0.06);
      ctx.closePath(); ctx.fill();
    }
  } else if (id === 'star-moth') {
    // Moth: patterned double wings, fuzzy body, feathery antennae.
    ctx.fillStyle = 'rgba(230,238,255,0.92)';
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx + d * s * 0.32, ground - s * 0.62, s * 0.28, s * 0.15, d * -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + d * s * 0.27, ground - s * 0.34, s * 0.21, s * 0.12, d * 0.55, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#5b7fc4';
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.arc(cx + d * s * 0.38, ground - s * 0.66, s * 0.06, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + d * s * 0.3, ground - s * 0.36, s * 0.045, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e6eeff';
    ctx.beginPath(); ctx.ellipse(cx, ground - s * 0.48, s * 0.1, s * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e6eeff'; ctx.lineWidth = s * 0.035;
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + d * s * 0.04, ground - s * 0.72);
      ctx.quadraticCurveTo(cx + d * s * 0.2, ground - s * 0.9, cx + d * s * 0.3, ground - s * 0.88);
      ctx.stroke();
    }
    eyes(cx, ground - s * 0.66, s * 0.045, s * 0.024);
    star4(cx - s * 0.52, y + h * 0.18, s * 0.06, ink);
    star4(cx + s * 0.52, y + h * 0.24, s * 0.05, ink);
  } else if (id === 'moon-hare') {
    // Hare sitting under a crescent moon, long ears up.
    ctx.fillStyle = '#f7e7bd';
    ctx.beginPath(); ctx.arc(cx + s * 0.42, y + h * 0.24, s * 0.17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = suit.deep;
    ctx.beginPath(); ctx.arc(cx + s * 0.5, y + h * 0.19, s * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e6eeff';
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx - s * 0.08 + d * s * 0.09, ground - s * 0.82, s * 0.06, s * 0.24, d * 0.16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx - s * 0.08, ground - s * 0.24, s * 0.27, s * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx - s * 0.08, ground - s * 0.56, s * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + s * 0.12, ground - s * 0.05, s * 0.18, s * 0.06, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx - s * 0.36, ground - s * 0.2, s * 0.09, 0, Math.PI * 2); ctx.fill();
    eyes(cx - s * 0.08, ground - s * 0.58, s * 0.06, s * 0.028);
    ctx.fillStyle = '#e8a0b4';
    ctx.beginPath(); ctx.arc(cx - s * 0.08, ground - s * 0.5, s * 0.025, 0, Math.PI * 2); ctx.fill();
    star4(cx - s * 0.5, y + h * 0.2, s * 0.06, ink);
  } else if (id === 'comet-stag') {
    // Stag head and shoulders, antlers trailing comet sparks.
    ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = s * 0.04;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.3 - i * s * 0.02, y + h * (0.14 + i * 0.09));
      ctx.lineTo(cx - s * 0.58, y + h * (0.2 + i * 0.09));
      ctx.stroke();
    }
    ctx.fillStyle = '#e6eeff';
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.24, ground);
    ctx.quadraticCurveTo(cx - s * 0.2, ground - s * 0.34, cx - s * 0.1, ground - s * 0.52);
    ctx.lineTo(cx + s * 0.22, ground - s * 0.52);
    ctx.quadraticCurveTo(cx + s * 0.3, ground - s * 0.3, cx + s * 0.34, ground);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + s * 0.06, ground - s * 0.62, s * 0.17, s * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + s * 0.06, ground - s * 0.44, s * 0.1, s * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e6eeff'; ctx.lineWidth = s * 0.055;
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.06 + d * s * 0.1, ground - s * 0.78);
      ctx.quadraticCurveTo(cx + s * 0.06 + d * s * 0.34, ground - s * 0.98, cx + s * 0.06 + d * s * 0.44, ground - s * 0.82);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.06 + d * s * 0.24, ground - s * 0.9);
      ctx.lineTo(cx + s * 0.06 + d * s * 0.3, ground - s * 1.02);
      ctx.stroke();
    }
    eyes(cx + s * 0.06, ground - s * 0.64, s * 0.07, s * 0.028);
    star4(cx + s * 0.5, y + h * 0.18, s * 0.07, '#ffd9a0');
  } else if (id === 'starlight-mend') {
    // A bright star pouring light into cupped hands / a leaf bowl.
    star4(cx, ground - s * 0.66, s * 0.3, '#fdf6e3');
    star4(cx, ground - s * 0.66, s * 0.16, '#ffd9a0');
    ctx.strokeStyle = 'rgba(253,246,227,0.8)'; ctx.lineWidth = s * 0.035;
    for (const d of [-1, 0, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + d * s * 0.12, ground - s * 0.44);
      ctx.lineTo(cx + d * s * 0.2, ground - s * 0.24);
      ctx.stroke();
    }
    ctx.fillStyle = '#7fa653';
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.42, ground - s * 0.2);
    ctx.quadraticCurveTo(cx, ground + s * 0.04, cx + s * 0.42, ground - s * 0.2);
    ctx.quadraticCurveTo(cx, ground - s * 0.3, cx - s * 0.42, ground - s * 0.2);
    ctx.closePath(); ctx.fill();
    star4(cx - s * 0.48, y + h * 0.24, s * 0.06, ink);
    star4(cx + s * 0.48, y + h * 0.34, s * 0.05, ink);
  } else if (id === 'clover-draw') {
    // Four-leaf clover rising from a fanned pair of cards.
    for (const d of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + d * s * 0.2, ground - s * 0.2);
      ctx.rotate(d * 0.32);
      ctx.fillStyle = '#fdf6e3';
      roundRect(ctx, -s * 0.17, -s * 0.26, s * 0.34, s * 0.46, 5);
      ctx.fill();
      ctx.strokeStyle = suit.deep; ctx.lineWidth = s * 0.03; ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#a8d97e';
    for (let i = 0; i < 4; i += 1) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * s * 0.17, ground - s * 0.62 + Math.sin(a) * s * 0.17, s * 0.17, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#7fa653'; ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(cx, ground - s * 0.5);
    ctx.quadraticCurveTo(cx + s * 0.08, ground - s * 0.3, cx + s * 0.16, ground - s * 0.2);
    ctx.stroke();
    star4(cx - s * 0.5, y + h * 0.22, s * 0.06, ink);
    star4(cx + s * 0.52, y + h * 0.3, s * 0.05, ink);
  } else {
    drawSuitGlyph(ctx, card.suit, cx, ground - s * 0.45, s * 0.3, ink);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(43,33,24,0.55)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
}

/** Card back: deep violet, gold clover-and-ember seal. */
export function drawCardBack(ctx, x, y, w, h) {
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#3d2b52');
  grad.addColorStop(1, '#241a3d');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, Math.min(10, w * 0.12));
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, Math.min(8, w * 0.1));
  ctx.stroke();
  drawClover(ctx, x + w / 2, y + h / 2 - h * 0.06, Math.min(w, h) * 0.2, '#a8d97e');
  drawSuitGlyph(ctx, 'ember', x + w / 2, y + h * 0.78, Math.min(w, h) * 0.13, '#ffb054');
}
