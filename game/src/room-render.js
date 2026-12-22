// The room itself: one hand-drawn Canvas frame — a clockmaker's study at
// midnight. Cool moonlight from the window, warm lamplight on the desk,
// and the vault door with its three physical locks centre-right. Every
// clue is in plain sight in this single frame: the stopped clock (11:47),
// the note on the painting, and the three symbol-marked books.

import { DOOR, HOTSPOTS, LAMPS, LOCK_SPOTS, STAGE } from './layout.js';
import { SYMBOLS } from './puzzles.js';

/* ---------- small drawing helpers (shared with ui.js) ---------- */

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function poly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}

export function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

export function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function text(ctx, str, x, y, { size = 16, color = '#f3e9d2', align = 'center', weight = 600, font = 'Georgia, serif', alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Deterministic pseudo-random so the room looks identical every frame. */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* ---------- architecture ---------- */

function drawShell(ctx) {
  // Back wall
  ctx.fillStyle = vgrad(ctx, 54, 524, [[0, '#314d5e'], [0.45, '#273f4f'], [0.8, '#203544'], [1, '#182a38']]);
  ctx.fillRect(248, 54, 784, 470);
  // Damask wallpaper diamonds on the back wall
  ctx.save();
  ctx.beginPath(); ctx.rect(248, 54, 784, 470); ctx.clip();
  ctx.fillStyle = 'rgba(214,178,106,0.07)';
  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 15; col += 1) {
      const x = 272 + col * 54 + (row % 2) * 27;
      const y = 86 + row * 54;
      poly(ctx, [[x, y - 9], [x + 7, y], [x, y + 9], [x - 7, y]]);
      ctx.fill();
    }
  }
  ctx.restore();
  // Side walls
  ctx.fillStyle = vgrad(ctx, 54, 648, [[0, '#22363f'], [1, '#16242e']]);
  poly(ctx, [[0, 54], [248, 90], [248, 524], [0, 648]]); ctx.fill();
  ctx.fillStyle = vgrad(ctx, 54, 648, [[0, '#263b47'], [1, '#182832']]);
  poly(ctx, [[1032, 90], [1280, 54], [1280, 648], [1032, 524]]); ctx.fill();
  // Ceiling + beams
  ctx.fillStyle = '#141e28';
  poly(ctx, [[0, 54], [1280, 54], [1032, 90], [248, 90]]); ctx.fill();
  ctx.fillStyle = '#2a1d12';
  for (const bx of [180, 470, 760, 1050]) {
    const topX = bx;
    const botX = 248 + (bx / 1280) * 784;
    poly(ctx, [[topX - 26, 54], [topX + 26, 54], [botX + 16, 92], [botX - 16, 92]]);
    ctx.fill();
  }
  // Wainscot + chair rail on the back wall
  ctx.fillStyle = '#1a2b36';
  ctx.fillRect(248, 452, 784, 72);
  ctx.fillStyle = '#3d2c1a';
  ctx.fillRect(248, 448, 784, 7);
  ctx.strokeStyle = 'rgba(214,178,106,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(272 + i * 110, 466, 84, 46);
    ctx.strokeRect(272 + i * 110, 466, 84, 46);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.strokeRect(275 + i * 110, 469, 78, 40);
    ctx.strokeStyle = 'rgba(214,178,106,0.16)';
  }
  // Warm pool where the lamp light lands on the back wall
  glow(ctx, 540, 420, 330, 'rgba(255,176,92,0.13)');
  glow(ctx, 810, 300, 300, 'rgba(150,190,255,0.05)');
  // Crown moulding
  ctx.fillStyle = '#3d2c1a';
  ctx.fillRect(248, 86, 784, 8);
}

function drawFloor(ctx) {
  ctx.fillStyle = vgrad(ctx, 524, 648, [[0, '#4a3421'], [1, '#2e1f13']]);
  poly(ctx, [[0, 648], [248, 524], [1032, 524], [1280, 648]]); ctx.fill();
  // Planks converging to a vanishing point
  ctx.save();
  poly(ctx, [[0, 648], [248, 524], [1032, 524], [1280, 648]]); ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i += 1) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 58, 524);
    ctx.lineTo(640 + i * 150, 648);
    ctx.stroke();
  }
  for (const [y, a] of [[544, 0.18], [572, 0.24], [606, 0.3]]) {
    ctx.strokeStyle = `rgba(0,0,0,${a})`;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  // Wood grain streaks along the planks
  const grain = seeded(5);
  ctx.strokeStyle = 'rgba(20,12,6,0.28)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 46; i += 1) {
    const gx = grain() * 1280;
    const gy = 532 + grain() * 108;
    const gl = 26 + grain() * 70;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + gl / 2, gy + (grain() - 0.5) * 5, gx + gl, gy);
    ctx.stroke();
  }
  // Warm sheen near the desk, cool sheen near the window
  glow(ctx, 430, 610, 300, 'rgba(255,176,92,0.10)');
  glow(ctx, 1080, 600, 320, 'rgba(150,190,255,0.10)');
  ctx.restore();
}

function drawRug(ctx) {
  const rug = [[330, 648], [470, 540], [880, 540], [1010, 648]];
  // Contact shadow under the rug
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  poly(ctx, [[322, 648], [466, 536], [884, 536], [1018, 648]]);
  ctx.fill();
  ctx.save();
  poly(ctx, rug); ctx.clip();
  ctx.fillStyle = vgrad(ctx, 540, 648, [[0, '#772834'], [0.55, '#5e1d28'], [1, '#47141f']]);
  ctx.fillRect(320, 536, 700, 116);
  // Woven texture: fine horizontal ribs
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 1.4;
  for (let y = 546; y < 648; y += 7) {
    ctx.beginPath(); ctx.moveTo(320, y); ctx.lineTo(1020, y); ctx.stroke();
  }
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
  poly(ctx, [[352, 644], [482, 548], [868, 548], [988, 644]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,164,92,0.55)'; ctx.lineWidth = 2;
  poly(ctx, [[378, 640], [494, 556], [856, 556], [962, 640]]); ctx.stroke();
  // Diamond medallions, two rows shrinking with perspective
  for (const [rowY, rowH, step, x0] of [[576, 11, 54, 540], [612, 17, 66, 512]]) {
    for (let i = 0; i < 6; i += 1) {
      const x = x0 + i * step;
      ctx.fillStyle = 'rgba(233,201,140,0.55)';
      poly(ctx, [[x, rowY - rowH], [x + rowH * 1.25, rowY], [x, rowY + rowH], [x - rowH * 1.25, rowY]]);
      ctx.fill();
      ctx.fillStyle = 'rgba(110,36,48,0.9)';
      poly(ctx, [[x, rowY - rowH * 0.45], [x + rowH * 0.55, rowY], [x, rowY + rowH * 0.45], [x - rowH * 0.55, rowY]]);
      ctx.fill();
    }
  }
  ctx.restore();
}

/* ---------- window, moonlight ---------- */

function drawWindow(ctx, state) {
  const x = 1064; const y = 126; const w = 172; const h = 248;
  // Frame
  ctx.fillStyle = '#2e2013';
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 70); ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 62); ctx.clip();
  ctx.fillStyle = vgrad(ctx, y, y + h, [[0, '#0d1b33'], [0.7, '#1d3355'], [1, '#2a4468']]);
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(42);
  ctx.fillStyle = '#e8f1ff';
  for (let i = 0; i < 46; i += 1) {
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    circle(ctx, x + rnd() * w, y + rnd() * h * 0.85, rnd() * 1.6 + 0.5); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon with halo
  glow(ctx, x + 118, y + 62, 104, 'rgba(190,216,255,0.62)');
  circle(ctx, x + 118, y + 62, 30); ctx.fillStyle = '#f4ecd4'; ctx.fill();
  circle(ctx, x + 106, y + 54, 26); ctx.fillStyle = '#16283f'; ctx.fill();
  // Rooftops silhouette
  ctx.fillStyle = '#0a1424';
  poly(ctx, [[x, y + h], [x, y + h - 44], [x + 44, y + h - 70], [x + 84, y + h - 44], [x + 120, y + h - 62], [x + w, y + h - 40], [x + w, y + h]]);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,196,96,0.9)';
  for (const [wx, wy] of [[x + 26, y + h - 34], [x + 96, y + h - 40], [x + 140, y + h - 28]]) ctx.fillRect(wx, wy, 7, 9);
  ctx.restore();
  // Muntins
  ctx.strokeStyle = '#2e2013'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + h * 0.42); ctx.lineTo(x + w - 4, y + h * 0.42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + h * 0.72); ctx.lineTo(x + w - 4, y + h * 0.72); ctx.stroke();
  rr(ctx, x, y, w, h, 62); ctx.lineWidth = 5; ctx.stroke();
  // Curtains
  for (const side of [0, 1]) {
    const cx = side === 0 ? x - 16 : x + w + 16;
    const dir = side === 0 ? 1 : -1;
    ctx.fillStyle = vgrad(ctx, y, y + h + 30, [[0, '#5c1f2b'], [1, '#3c1220']]);
    poly(ctx, [
      [cx, y - 22], [cx + dir * 40, y - 10], [cx + dir * 26, y + 120],
      [cx + dir * 38, y + h + 26], [cx + dir * 4, y + h + 34], [cx - dir * 6, y + 120],
    ]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * i * 9, y - 14);
      ctx.quadraticCurveTo(cx + dir * (i * 7), y + 130, cx + dir * (i * 10), y + h + 28);
      ctx.stroke();
    }
  }
  // Moonlight beam raking across the floor
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const beam = ctx.createLinearGradient(x, y, 620, 648);
  beam.addColorStop(0, 'rgba(160,196,255,0.20)');
  beam.addColorStop(1, 'rgba(160,196,255,0.02)');
  ctx.fillStyle = beam;
  poly(ctx, [[x + 16, y + h - 30], [x + w - 8, y + h - 60], [880, 648], [560, 648]]);
  ctx.fill();
  // Brighter core of the beam, raking past the safe to the floor
  const core = ctx.createLinearGradient(x, y, 760, 648);
  core.addColorStop(0, 'rgba(190,220,255,0.16)');
  core.addColorStop(1, 'rgba(190,220,255,0.01)');
  ctx.fillStyle = core;
  poly(ctx, [[x + 52, y + h - 44], [x + w - 24, y + h - 62], [862, 648], [700, 648]]);
  ctx.fill();
  ctx.restore();
  void state;
}

/* ---------- bookshelf with the three marked books ---------- */

const BOOK_COLORS = ['#7a2e35', '#2e5a4c', '#2c4a7c', '#8a6a2f', '#5b3a6e', '#93502c', '#37586b', '#6e2430', '#476b2e', '#7c4a2d'];

function drawBookRow(ctx, x, y, w, seed, special) {
  const rnd = seeded(seed);
  let bx = x;
  let placed = 0;
  while (bx < x + w - 14) {
    const isSpecial = special && placed >= 4 && placed <= 6;
    const bw = isSpecial ? 27 : 13 + rnd() * 11;
    const bh = isSpecial ? 74 : 52 + rnd() * 16;
    // Spine colour = the dial disc colour for the same symbol (SYMBOLS).
    const color = isSpecial ? SYMBOLS[placed - 4].disc : BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)];
    ctx.save();
    ctx.translate(bx + bw / 2, y);
    if (isSpecial) {
      // Halo so the clue reads even at thumbnail size
      glow(ctx, 0, -bh / 2, 48, 'rgba(255,217,119,0.46)');
    }
    const lean = !isSpecial && rnd() > 0.92 ? 0.1 : 0;
    ctx.rotate(lean);
    // Spine shading: dark edges, lit centre ridge
    const spine = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
    spine.addColorStop(0, 'rgba(0,0,0,0.45)');
    spine.addColorStop(0.35, 'rgba(255,255,255,0.10)');
    spine.addColorStop(0.55, 'rgba(0,0,0,0)');
    spine.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = color;
    rr(ctx, -bw / 2, -bh, bw, bh, 2); ctx.fill();
    ctx.fillStyle = spine;
    rr(ctx, -bw / 2, -bh, bw, bh, 2); ctx.fill();
    if (isSpecial) {
      // Double gold frame: bright outer line, fine inner line.
      ctx.strokeStyle = '#ffd977';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = '#ffd977';
      ctx.shadowBlur = 12;
      rr(ctx, -bw / 2 + 1.5, -bh + 1.5, bw - 3, bh - 3, 3);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,233,168,0.75)';
      ctx.lineWidth = 1.1;
      rr(ctx, -bw / 2 + 4.5, -bh + 4.5, bw - 9, bh - 9, 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(233,201,140,0.85)';
    ctx.fillRect(-bw / 2 + 2, -bh + 7, bw - 4, 2.4);
    ctx.fillRect(-bw / 2 + 2, -13, bw - 4, 2.4);
    if (isSpecial) {
      const symbol = SYMBOLS[placed - 4];
      // Enamel medallion in the dial-disc colour, glyph in the dial ink.
      circle(ctx, 0, -bh / 2, 12.6);
      const medallion = ctx.createRadialGradient(-4, -bh / 2 - 4, 2, 0, -bh / 2, 13.2);
      medallion.addColorStop(0, symbol.disc);
      medallion.addColorStop(1, symbol.discDark);
      ctx.fillStyle = medallion;
      ctx.fill();
      ctx.strokeStyle = '#ffd977';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#ffd977';
      ctx.shadowBlur = 12;
      circle(ctx, 0, -bh / 2, 12.6);
      ctx.stroke();
      ctx.shadowBlur = 18;
      text(ctx, symbol.glyph, 0, -bh / 2 + 1, { size: 21, color: symbol.ink, weight: 800 });
      ctx.shadowBlur = 0;
    }
    ctx.restore();
    bx += bw + 2.5;
    placed += 1;
  }
}

function drawBookshelf(ctx) {
  const x = 34; const y = 140; const w = 204; const h = 404;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, x + 8, y + 10, w, h, 8); ctx.fill();
  ctx.fillStyle = vgrad(ctx, y, y + h, [[0, '#4a3120'], [1, '#33200f']]);
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#1d130a';
  rr(ctx, x + 12, y + 14, w - 24, h - 28, 5); ctx.fill();
  const shelfYs = [y + 104, y + 202, y + 300, y + 392];
  drawBookRow(ctx, x + 18, shelfYs[0], w - 36, 11, false);
  drawBookRow(ctx, x + 18, shelfYs[1], w - 36, 23, true);
  drawBookRow(ctx, x + 18, shelfYs[2], w - 60, 37, false);
  // A small globe and stacked books on the third shelf
  circle(ctx, x + w - 44, shelfYs[2] - 30, 24);
  ctx.fillStyle = '#2c5a73'; ctx.fill();
  ctx.fillStyle = '#c9a45c';
  circle(ctx, x + w - 54, shelfYs[2] - 40, 8); ctx.fill();
  circle(ctx, x + w - 34, shelfYs[2] - 20, 6); ctx.fill();
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(x + w - 52, shelfYs[2] - 6, 16, 6);
  // Bottom shelf: boxes and a candle
  ctx.fillStyle = '#5b3a22'; rr(ctx, x + 22, shelfYs[3] - 44, 66, 44, 4); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; ctx.strokeRect(x + 30, shelfYs[3] - 36, 50, 28);
  ctx.fillStyle = '#6e2430'; rr(ctx, x + 98, shelfYs[3] - 34, 52, 34, 4); ctx.fill();
  for (const sy of shelfYs) {
    ctx.fillStyle = '#54381f';
    ctx.fillRect(x + 8, sy, w - 16, 9);
    ctx.fillStyle = 'rgba(255,214,150,0.18)';
    ctx.fillRect(x + 8, sy, w - 16, 2);
  }
  ctx.fillStyle = '#6b4a2a';
  rr(ctx, x - 4, y - 8, w + 8, 16, 6); ctx.fill();
}

/* ---------- grandfather clock, stopped at 11:47 ---------- */

export function drawClockFace(ctx, cx, cy, r, { plaque = true } = {}) {
  circle(ctx, cx, cy, r + 8);
  ctx.fillStyle = '#3a2716'; ctx.fill();
  const bezel = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bezel.addColorStop(0, '#e8c56a');
  bezel.addColorStop(0.5, '#a97e35');
  bezel.addColorStop(1, '#7c5a22');
  circle(ctx, cx, cy, r + 3);
  ctx.fillStyle = bezel; ctx.fill();
  const face = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  face.addColorStop(0, '#fffaf0');
  face.addColorStop(0.8, '#f6e7bc');
  face.addColorStop(1, '#e2cb96');
  circle(ctx, cx, cy, r);
  ctx.fillStyle = face; ctx.fill();
  // Minute ticks + roman numerals (IIII for 4, as clockmakers cut it)
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    ctx.strokeStyle = '#33220e';
    ctx.lineWidth = big ? 3.6 : 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * r * (big ? 0.85 : 0.9), cy - Math.cos(a) * r * (big ? 0.85 : 0.9));
    ctx.lineTo(cx + Math.sin(a) * r * 0.96, cy - Math.cos(a) * r * 0.96);
    ctx.stroke();
  }
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2;
    text(ctx, n, cx + Math.sin(a) * r * 0.7, cy - Math.cos(a) * r * 0.7, {
      size: Math.max(11.5, r * 0.21), color: '#241806', weight: 900,
    });
  });
  // Hands frozen at exactly 11:47 — the keypad clue, in plain sight.
  // Minute hand on the 47th tick (between IX and X), hour hand a breath
  // before XII, so the dial and the plaque tell the same time.
  const minuteAngle = (47 / 60) * Math.PI * 2;
  const hourAngle = ((11 + 47 / 60) / 12) * Math.PI * 2;
  const hand = (angle, len, width) => {
    const dx = Math.sin(angle);
    const dy = -Math.cos(angle);
    const px = -dy;
    const py = dx;
    ctx.fillStyle = '#241806';
    poly(ctx, [
      [cx + px * width, cy + py * width],
      [cx + dx * len * 0.72 + px * width * 0.55, cy + dy * len * 0.72 + py * width * 0.55],
      [cx + dx * len, cy + dy * len],
      [cx + dx * len * 0.72 - px * width * 0.55, cy + dy * len * 0.72 - py * width * 0.55],
      [cx - px * width, cy - py * width],
      [cx - dx * len * 0.18, cy - dy * len * 0.18],
    ]);
    ctx.fill();
    // Gilt spine down the hand so it catches the light
    ctx.strokeStyle = 'rgba(232,197,106,0.85)';
    ctx.lineWidth = Math.max(1.4, width * 0.34);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dx * len * 0.86, cy + dy * len * 0.86);
    ctx.stroke();
  };
  hand(hourAngle, r * 0.54, r * 0.075);
  hand(minuteAngle, r * 0.84, r * 0.055);
  circle(ctx, cx, cy, Math.max(4.5, r * 0.1));
  const pin = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, r * 0.11);
  pin.addColorStop(0, '#ffe9a8');
  pin.addColorStop(1, '#8a6220');
  ctx.fillStyle = pin; ctx.fill();
  if (plaque) {
    const pw = r * 0.92;
    const ph = r * 0.3;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    rr(ctx, cx - pw / 2 + 2, cy + r * 0.4 + 2, pw, ph, 4); ctx.fill();
    const plate = vgrad(ctx, cy + r * 0.4, cy + r * 0.4 + ph, [[0, '#c9a45c'], [1, '#8a6220']]);
    ctx.fillStyle = plate;
    rr(ctx, cx - pw / 2, cy + r * 0.4, pw, ph, 4); ctx.fill();
    ctx.strokeStyle = '#6e4d14'; ctx.lineWidth = 1.6;
    rr(ctx, cx - pw / 2, cy + r * 0.4, pw, ph, 4); ctx.stroke();
    text(ctx, '11:47', cx, cy + r * 0.4 + ph / 2 + 1, { size: r * 0.29, color: '#1c1204', weight: 900 });
  }
}

function drawClock(ctx, state) {
  const cx = 360;
  // Case
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, cx - 56, 148, 124, 382, 10); ctx.fill();
  ctx.fillStyle = vgrad(ctx, 140, 528, [[0, '#573b23'], [1, '#31200f']]);
  rr(ctx, cx - 62, 142, 124, 386, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.14)';
  ctx.lineWidth = 2;
  rr(ctx, cx - 62, 142, 124, 386, 10); ctx.stroke();
  ctx.fillStyle = '#6b4a2a';
  rr(ctx, cx - 68, 134, 136, 18, 8); ctx.fill();
  // Glass pendulum door (pendulum still — time has stopped)
  ctx.fillStyle = 'rgba(160,196,255,0.10)';
  rr(ctx, cx - 38, 300, 76, 196, 6); ctx.fill();
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4;
  rr(ctx, cx - 38, 300, 76, 196, 6); ctx.stroke();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, 306); ctx.lineTo(cx, 436); ctx.stroke();
  circle(ctx, cx, 452, 21);
  const bob = ctx.createRadialGradient(cx - 7, 445, 3, cx, 452, 22);
  bob.addColorStop(0, '#ffe9a8'); bob.addColorStop(1, '#a97e35');
  ctx.fillStyle = bob; ctx.fill();
  // Weights
  ctx.fillStyle = '#8a6a2f';
  rr(ctx, cx - 30, 330, 11, 62, 5); ctx.fill();
  rr(ctx, cx + 19, 352, 11, 62, 5); ctx.fill();
  drawClockFace(ctx, cx, 214, 62);
  void state;
}

/* ---------- painting with the pinned note ---------- */

function drawPainting(ctx) {
  const x = 492; const y = 146; const w = 160; const h = 164;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, x + 6, y + 8, w, h, 6); ctx.fill();
  const frame = vgrad(ctx, y, y + h, [[0, '#a97e35'], [0.5, '#7c5a22'], [1, '#a97e35']]);
  ctx.fillStyle = frame;
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.save();
  rr(ctx, x + 11, y + 11, w - 22, h - 22, 3); ctx.clip();
  ctx.fillStyle = vgrad(ctx, y, y + h, [[0, '#1d3355'], [0.62, '#3a5a7c'], [1, '#16283f']]);
  ctx.fillRect(x, y, w, h);
  glow(ctx, x + 112, y + 46, 66, 'rgba(220,232,255,0.7)');
  circle(ctx, x + 112, y + 46, 19); ctx.fillStyle = '#f4ecd4'; ctx.fill();
  circle(ctx, x + 104, y + 40, 16); ctx.fillStyle = '#24405f'; ctx.fill();
  ctx.fillStyle = '#101f31';
  poly(ctx, [[x, y + h], [x, y + 104], [x + 52, y + 66], [x + 96, y + 104], [x + 126, y + 80], [x + w, y + 108], [x + w, y + h]]);
  ctx.fill();
  ctx.fillStyle = 'rgba(244,236,212,0.85)';
  poly(ctx, [[x + 42, y + 76], [x + 52, y + 66], [x + 62, y + 76], [x + 54, y + 80], [x + 48, y + 78]]);
  ctx.fill();
  ctx.restore();
  // The pinned note — the second half of the keypad clue. Big, bright
  // and high-contrast so it reads from across the room (and the thumbnail).
  ctx.save();
  ctx.translate(x + w - 36, y + h - 26);
  ctx.rotate(-0.07);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, -63, -34, 134, 76, 3); ctx.fill();
  const paper = vgrad(ctx, -40, 36, [[0, '#fff6d8'], [1, '#f2dfae']]);
  ctx.fillStyle = paper;
  rr(ctx, -67, -40, 134, 76, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(122,90,34,0.6)';
  ctx.lineWidth = 1.6;
  rr(ctx, -67, -40, 134, 76, 3); ctx.stroke();
  // Folded corner
  ctx.fillStyle = '#d9c48c';
  poly(ctx, [[67, 20], [67, 36], [51, 36]]);
  ctx.fill();
  glow(ctx, 0, -32, 20, 'rgba(255,120,110,0.45)');
  circle(ctx, 0, -32, 6); ctx.fillStyle = '#a32e35'; ctx.fill();
  circle(ctx, -2, -34, 2.2); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
  text(ctx, 'the time the', 0, -12, { size: 19.3, color: '#2e1e0a', weight: 800, font: 'italic Georgia, serif' });
  text(ctx, 'moon stopped\u2026', 0, 13, { size: 19.3, color: '#2e1e0a', weight: 800, font: 'italic Georgia, serif' });
  ctx.restore();
}

/* ---------- vent (side chain) ---------- */

function drawVent(ctx, state) {
  const x = 948; const y = 160; const w = 68; const h = 58;
  // Recessed frame with a bevelled lip
  ctx.fillStyle = '#0d141c';
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 7); ctx.fill();
  const frameGrad = vgrad(ctx, y, y + h, [[0, '#54687a'], [0.5, '#3c4c5a'], [1, '#28363f']]);
  ctx.fillStyle = frameGrad;
  rr(ctx, x, y, w, h, 5); ctx.fill();
  if (state.ventOpen) {
    // Duct interior: lit back panel, side walls, a pipe — not a black hole
    const duct = vgrad(ctx, y + 5, y + h - 5, [[0, '#1d2c38'], [0.6, '#14212c'], [1, '#0c161f']]);
    ctx.fillStyle = duct;
    rr(ctx, x + 5, y + 5, w - 10, h - 10, 4); ctx.fill();
    ctx.save();
    rr(ctx, x + 5, y + 5, w - 10, h - 10, 4); ctx.clip();
    ctx.fillStyle = 'rgba(160,196,255,0.10)';
    poly(ctx, [[x + 5, y + 5], [x + 20, y + 13], [x + 20, y + h - 13], [x + 5, y + h - 5]]);
    ctx.fill();
    poly(ctx, [[x + w - 5, y + 5], [x + w - 20, y + 13], [x + w - 20, y + h - 13], [x + w - 5, y + h - 5]]);
    ctx.fill();
    ctx.fillStyle = '#22333f';
    ctx.fillRect(x + 20, y + 13, w - 40, h - 26);
    // Horizontal pipe across the back
    const pipe = vgrad(ctx, y + 16, y + 28, [[0, '#6c8296'], [0.45, '#42566a'], [1, '#24343f']]);
    ctx.fillStyle = pipe;
    ctx.fillRect(x + 5, y + 16, w - 10, 11);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(x + 5, y + 17.5, w - 10, 2.4);
    // Dusty floor of the duct catching a little light
    ctx.fillStyle = 'rgba(214,178,106,0.16)';
    poly(ctx, [[x + 5, y + h - 5], [x + 20, y + h - 13], [x + w - 20, y + h - 13], [x + w - 5, y + h - 5]]);
    ctx.fill();
    ctx.restore();
    if (!state.found.gear) {
      glow(ctx, x + w / 2, y + h / 2 + 6, 30, 'rgba(255,217,119,0.4)');
      drawGear(ctx, x + w / 2, y + h / 2 + 6, 16, state.now * 0.4, '#e8c56a');
    }
    // Cover swung open on its left hinge, slats in perspective
    ctx.save();
    ctx.translate(x - 2, y);
    ctx.transform(0.34, 0.06, 0, 1, 0, 0);
    ctx.fillStyle = '#26333f';
    rr(ctx, -w, 0, w, h, 5); ctx.fill();
    ctx.fillStyle = '#3c4c5a';
    for (let i = 0; i < 4; i += 1) rr(ctx, -w + 7, 8 + i * 13, w - 14, 7, 3), ctx.fill();
    ctx.strokeStyle = '#6c8296'; ctx.lineWidth = 2.5;
    rr(ctx, -w, 0, w, h, 5); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#9fb2c2';
    for (const hy of [y + 10, y + h - 10]) { circle(ctx, x - 2, hy, 3.6); ctx.fill(); }
  } else {
    ctx.fillStyle = '#141d26';
    rr(ctx, x + 5, y + 5, w - 10, h - 10, 4); ctx.fill();
    for (let i = 0; i < 4; i += 1) {
      const sy = y + 8 + i * 13;
      const slat = vgrad(ctx, sy, sy + 7, [[0, '#5f7488'], [0.5, '#3c4c5a'], [1, '#1c2733']]);
      ctx.fillStyle = slat;
      rr(ctx, x + 7, sy, w - 14, 7, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(x + 9, sy + 1, w - 18, 1.8);
    }
    ctx.fillStyle = '#c9d4de';
    for (const [sx, sy] of [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]]) {
      circle(ctx, sx, sy, 3.4); ctx.fill();
      ctx.strokeStyle = '#42566a'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(sx - 2.2, sy); ctx.lineTo(sx + 2.2, sy); ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(159,178,194,0.75)'; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 5); ctx.stroke();
}

export function drawGear(ctx, x, y, r, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  for (let i = 0; i < 8; i += 1) {
    ctx.save();
    ctx.rotate((i / 8) * Math.PI * 2);
    rr(ctx, -r * 0.18, -r * 1.18, r * 0.36, r * 0.42, 2);
    ctx.fill();
    ctx.restore();
  }
  circle(ctx, 0, 0, r); ctx.fill();
  circle(ctx, 0, 0, r * 0.42);
  ctx.fillStyle = '#241a0e'; ctx.fill();
  ctx.restore();
}

/* ---------- the vault door and its three locks ---------- */

function drawLamps(ctx, state) {
  for (const lamp of LAMPS) {
    const open = state.locks[lamp.lock];
    // Cast-metal bezel screwed to the arch
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    rr(ctx, lamp.x - 14, lamp.y - 12, 30, 30, 9); ctx.fill();
    const bezel = vgrad(ctx, lamp.y - 15, lamp.y + 15, [[0, '#5a4630'], [0.5, '#33241a'], [1, '#1e150c']]);
    ctx.fillStyle = bezel;
    rr(ctx, lamp.x - 15, lamp.y - 15, 30, 30, 9); ctx.fill();
    ctx.strokeStyle = '#a97e35'; ctx.lineWidth = 2;
    rr(ctx, lamp.x - 15, lamp.y - 15, 30, 30, 9); ctx.stroke();
    ctx.fillStyle = '#c9d4de';
    for (const [sx, sy] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) {
      circle(ctx, lamp.x + sx, lamp.y + sy, 1.9); ctx.fill();
    }
    const color = open ? '#57e389' : '#ff5a4e';
    glow(ctx, lamp.x, lamp.y, 34, open ? 'rgba(87,227,137,0.55)' : 'rgba(255,90,78,0.45)');
    // Glass dome: bright core, coloured body, dark rim, specular dot
    circle(ctx, lamp.x, lamp.y, 10);
    const g = ctx.createRadialGradient(lamp.x - 3.5, lamp.y - 4, 1, lamp.x, lamp.y, 11);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, color);
    g.addColorStop(0.8, open ? '#27a35c' : '#c22e22');
    g.addColorStop(1, open ? '#14532e' : '#6e140d');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.6;
    circle(ctx, lamp.x, lamp.y, 10); ctx.stroke();
    circle(ctx, lamp.x - 3.6, lamp.y - 4.2, 2.4);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
  }
}

function doorLeaf(ctx, x, w, flip) {
  const top = DOOR.y + 26;
  const bottom = DOOR.y + DOOR.h;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, DOOR.y, w, DOOR.h);
  ctx.clip();
  // Three-layer body: warm crown, deep mid-tones, near-black foot, so the
  // leaf reads as a thick slab rather than a flat board.
  ctx.fillStyle = vgrad(ctx, DOOR.y, bottom, [
    [0, '#6b4a2a'], [0.3, '#54381f'], [0.62, '#412a14'], [1, '#2a1a0a'],
  ]);
  ctx.fillRect(x, DOOR.y, w, DOOR.h);
  // Each plank gets its own dark-light-dark cylinder shading.
  for (let i = 0; i < 4; i += 1) {
    const px = x + (w / 4) * i;
    const pw = w / 4;
    const plank = ctx.createLinearGradient(px, 0, px + pw, 0);
    plank.addColorStop(0, 'rgba(0,0,0,0.42)');
    plank.addColorStop(0.38, 'rgba(255,214,150,0.14)');
    plank.addColorStop(0.62, 'rgba(255,214,150,0.03)');
    plank.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = plank;
    ctx.fillRect(px, DOOR.y, pw, DOOR.h);
  }
  // Recessed fielded panels between the iron bands: inset shadow on the
  // top/left, a caught highlight on the bottom/right lip.
  if (w > 60) {
    for (const py of [DOOR.y + 118, DOOR.y + 238]) {
      const px = x + 12;
      const pw = w - 24;
      const ph = 84;
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      rr(ctx, px, py, pw, ph, 8); ctx.fill();
      ctx.fillStyle = vgrad(ctx, py, py + ph, [[0, 'rgba(255,214,150,0.05)'], [1, 'rgba(0,0,0,0.22)']]);
      rr(ctx, px + 5, py + 5, pw - 10, ph - 10, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 2.4;
      rr(ctx, px, py, pw, ph, 8); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,214,150,0.22)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(px + 3, py + ph - 2);
      ctx.lineTo(px + pw - 3, py + ph - 2);
      ctx.moveTo(px + pw - 2, py + 3);
      ctx.lineTo(px + pw - 2, py + ph - 3);
      ctx.stroke();
    }
  }
  // Vertical plank seams
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    const px = x + (w / 4) * i;
    ctx.beginPath(); ctx.moveTo(px, top - 30); ctx.lineTo(px, bottom); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,214,150,0.10)';
  for (let i = 0; i < 4; i += 1) {
    const px = x + (w / 4) * i + 4;
    ctx.beginPath(); ctx.moveTo(px, top - 30); ctx.lineTo(px, bottom); ctx.stroke();
  }
  // Wood grain wandering down each plank
  const grain = seeded(flip ? 31 : 17);
  ctx.strokeStyle = 'rgba(24,14,6,0.3)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 22; i += 1) {
    const gx = x + 6 + grain() * Math.max(10, w - 12);
    const gy = top - 20 + grain() * 120;
    const gl = 90 + grain() * 190;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.bezierCurveTo(gx + (grain() - 0.5) * 9, gy + gl * 0.35, gx + (grain() - 0.5) * 9, gy + gl * 0.7, gx + (grain() - 0.5) * 6, gy + gl);
    ctx.stroke();
  }
  // Lit edge toward the centre seam, shade toward the hinge
  const shade = ctx.createLinearGradient(x, 0, x + w, 0);
  if (flip) {
    shade.addColorStop(0, 'rgba(255,214,150,0.13)');
    shade.addColorStop(0.4, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(0,0,0,0.3)');
  } else {
    shade.addColorStop(0, 'rgba(0,0,0,0.3)');
    shade.addColorStop(0.6, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(255,214,150,0.13)');
  }
  ctx.fillStyle = shade;
  ctx.fillRect(x, DOOR.y, w, DOOR.h);
  // Iron bands with rivets
  for (const by of [DOOR.y + 92, DOOR.y + 212, DOOR.y + 332]) {
    ctx.fillStyle = '#232b33';
    ctx.fillRect(x, by, w, 17);
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.fillRect(x, by, w, 3);
    ctx.fillStyle = '#9fb2c2';
    for (let i = 0; i < 4; i += 1) {
      circle(ctx, x + 14 + i * (w - 28) / 3, by + 8.5, 3.2); ctx.fill();
    }
  }
  // Ring handle near the centre seam
  const hx = flip ? x + 18 : x + w - 18;
  circle(ctx, hx, DOOR.y + 196, 9);
  ctx.fillStyle = '#8a6a2f'; ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4.5;
  circle(ctx, hx, DOOR.y + 216, 14); ctx.stroke();
  ctx.restore();
}

function drawDoor(ctx, state) {
  const { x, y, w, h } = DOOR;
  // Stone arch surround
  ctx.fillStyle = '#39434e';
  ctx.beginPath();
  ctx.moveTo(x - 22, y + h);
  ctx.lineTo(x - 22, y + 70);
  ctx.quadraticCurveTo(x - 22, y - 34, x + w / 2, y - 34);
  ctx.quadraticCurveTo(x + w + 22, y - 34, x + w + 22, y + 70);
  ctx.lineTo(x + w + 22, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const yy = y + 40 + i * 54;
    ctx.beginPath(); ctx.moveTo(x - 22, yy); ctx.lineTo(x - 4, yy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w + 4, yy); ctx.lineTo(x + w + 22, yy); ctx.stroke();
  }
  // Double gold trim tracing the arch opening: a broad gilt band with a
  // fine pale line inside it, riveted along both jambs.
  const archPath = (inset) => {
    ctx.beginPath();
    ctx.moveTo(x - inset, y + h);
    ctx.lineTo(x - inset, y + 68);
    ctx.quadraticCurveTo(x - inset, y - 14 - inset, x + w / 2, y - 14 - inset);
    ctx.quadraticCurveTo(x + w + inset, y - 14 - inset, x + w + inset, y + 68);
    ctx.lineTo(x + w + inset, y + h);
  };
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 9;
  archPath(9); ctx.stroke();
  const gilt = ctx.createLinearGradient(x, y, x + w, y + h);
  gilt.addColorStop(0, '#f0d488');
  gilt.addColorStop(0.5, '#a97e35');
  gilt.addColorStop(1, '#e8c56a');
  ctx.strokeStyle = gilt;
  ctx.lineWidth = 5;
  archPath(9); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,0.85)';
  ctx.lineWidth = 1.8;
  archPath(3.5); ctx.stroke();
  // Rivets down both jambs of the gilt band
  for (const jx of [x - 9, x + w + 9]) {
    for (let i = 0; i < 7; i += 1) {
      const ry = y + 92 + i * 56;
      circle(ctx, jx, ry, 3.4);
      const rivet = ctx.createRadialGradient(jx - 1.2, ry - 1.2, 0.6, jx, ry, 3.6);
      rivet.addColorStop(0, '#fff3cf');
      rivet.addColorStop(1, '#8a6220');
      ctx.fillStyle = rivet;
      ctx.fill();
    }
  }
  // Keystone
  ctx.fillStyle = '#4c5866';
  poly(ctx, [[x + w / 2 - 17, y - 36], [x + w / 2 + 17, y - 36], [x + w / 2 + 12, y + 4], [x + w / 2 - 12, y + 4]]);
  ctx.fill();
  text(ctx, '\u263E', x + w / 2, y - 16, { size: 21, color: '#ffe9a8', weight: 700 });

  const open = state.doorProgress;
  // Interior: darkness, then dawn light as the door opens
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 64);
  ctx.quadraticCurveTo(x, y - 12, x + w / 2, y - 12);
  ctx.quadraticCurveTo(x + w, y - 12, x + w, y + 64);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  if (open > 0.01) {
    // Dawn held ~18% under v3 exposure: cool blue morning up top
    // warming to amber at the threshold, so the doorway glows without
    // blowing out against the midnight room.
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#9db6d2');
    dawn.addColorStop(0.38, '#e0c08c');
    dawn.addColorStop(0.72, '#dda55c');
    dawn.addColorStop(1, '#d37c3c');
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y - 14, w, h + 14);
    // Rising sun, clouds and birds in the doorway
    glow(ctx, x + w / 2, y + 196, 138, 'rgba(255,240,200,0.78)');
    circle(ctx, x + w / 2, y + 196, 35);
    ctx.fillStyle = '#f7ead0'; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (const [cloudX, cloudY, cloudW] of [[x + 52, y + 84, 62], [x + w - 58, y + 118, 74], [x + 66, y + 152, 48]]) {
      ctx.beginPath();
      ctx.ellipse(cloudX, cloudY, cloudW / 2, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(cloudX + cloudW * 0.22, cloudY - 8, cloudW / 3, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(74,53,32,0.8)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (const [birdX, birdY] of [[x + 58, y + 118], [x + 88, y + 102], [x + w - 70, y + 82]]) {
      ctx.beginPath();
      ctx.moveTo(birdX - 9, birdY);
      ctx.quadraticCurveTo(birdX - 3, birdY - 6, birdX, birdY);
      ctx.quadraticCurveTo(birdX + 3, birdY - 6, birdX + 9, birdY);
      ctx.stroke();
    }
    // Distant rooftops against the dawn
    ctx.fillStyle = 'rgba(110,58,32,0.75)';
    poly(ctx, [[x, y + h], [x, y + h - 92], [x + 54, y + h - 126], [x + 108, y + h - 92], [x + 156, y + h - 118], [x + w, y + h - 84], [x + w, y + h]]);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,140,0.85)';
    for (const [winX, winY] of [[x + 34, y + h - 78], [x + 128, y + h - 88], [x + w - 42, y + h - 66]]) {
      ctx.fillRect(winX, winY, 9, 12);
    }
    // Morning mist: cool bands drifting over the rooftops, warming
    // toward the threshold — the cold-to-warm handover of dawn.
    for (const [mistY, mistW, mistAlpha, warm] of [
      [y + 150, 150, 0.16, 0], [y + 236, 190, 0.2, 0.35],
      [y + h - 108, 210, 0.24, 0.7], [y + h - 52, 230, 0.28, 1],
    ]) {
      const mist = ctx.createRadialGradient(x + w / 2, mistY, 8, x + w / 2, mistY, mistW / 2);
      const cool = `rgba(205,224,242,${mistAlpha})`;
      const warmC = `rgba(255,222,168,${mistAlpha})`;
      mist.addColorStop(0, warm > 0.5 ? warmC : cool);
      mist.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.translate(x + w / 2, mistY);
      ctx.scale(1, 0.22);
      ctx.translate(-(x + w / 2), -mistY);
      ctx.fillStyle = mist;
      circle(ctx, x + w / 2, mistY, mistW / 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#120c06';
    ctx.fillRect(x, y - 14, w, h + 14);
  }
  // Leaves swing inward: each shrinks toward its hinge with a skew.
  const leafW = (w / 2) * (1 - open * 0.87);
  if (leafW > 2) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.transform(1, -open * 0.05, 0, 1, 0, 0);
    doorLeaf(ctx, 0, leafW, false);
    ctx.restore();
    ctx.save();
    ctx.translate(x + w, 0);
    ctx.transform(1, open * 0.05, 0, 1, 0, 0);
    doorLeaf(ctx, -leafW, leafW, true);
    ctx.restore();
    // Centre seam shadow
    if (open < 0.05) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(x + w / 2 - 2, y + 10, 4, h - 10);
    }
  }
  ctx.restore();

  // Dawn light spilling out: a bright threshold, a floor pool, and rays
  // fanning from the doorway so inside and outside share one light.
  if (open > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const spill = ctx.createLinearGradient(0, y + h, 0, 648);
    spill.addColorStop(0, `rgba(255,214,140,${0.5 * open})`);
    spill.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = spill;
    poly(ctx, [[x + 8, y + h], [x + w - 8, y + h], [x + w + 130, 648], [x - 130, 648]]);
    ctx.fill();
    // Sun rays raking into the room
    for (const [rx, rw, alpha] of [[x + 40, 26, 0.13], [x + w / 2 - 12, 34, 0.16], [x + w - 66, 24, 0.11]]) {
      const ray = ctx.createLinearGradient(rx, y + 180, rx - 190, 648);
      ray.addColorStop(0, `rgba(255,230,170,${alpha * open})`);
      ray.addColorStop(1, 'rgba(255,230,170,0)');
      ctx.fillStyle = ray;
      poly(ctx, [[rx, y + 170], [rx + rw, y + 170], [rx + rw - 230, 648], [rx - 260, 648]]);
      ctx.fill();
    }
    ctx.restore();
    // Lit threshold stone
    ctx.fillStyle = `rgba(255,236,190,${0.62 * open})`;
    ctx.fillRect(x - 4, y + h - 5, w + 8, 5);
  }
  drawLamps(ctx, state);
  if (open < 0.35) drawLocks(ctx, state);
}

/** Recessed mounting plate every lock sits in: shadow, iron, brass rim,
 *  corner rivets and a red/green halo that says locked or open. */
function lockPlate(ctx, x, y, w, h, open) {
  // Red locked / green open halo, strong enough to read at thumbnail size.
  glow(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 0.95,
    open ? 'rgba(87,227,137,0.42)' : 'rgba(255,90,78,0.34)');
  ctx.save();
  ctx.strokeStyle = open ? 'rgba(87,227,137,0.55)' : 'rgba(255,90,78,0.45)';
  ctx.lineWidth = 2.4;
  ctx.shadowColor = open ? '#57e389' : '#ff5a4e';
  ctx.shadowBlur = 14;
  rr(ctx, x - 2.5, y - 2.5, w + 5, h + 5, 14);
  ctx.stroke();
  ctx.restore();
  // Same soft base shadow under every plate, whatever the mechanism.
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 7, w * 0.46, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rr(ctx, x + 4, y + 6, w, h, 12); ctx.fill();
  const iron = vgrad(ctx, y, y + h, [[0, '#3a4653'], [0.5, '#232d38'], [1, '#161f28']]);
  ctx.fillStyle = iron;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  // Recess: dark inner well the mechanism sits down into
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1.6;
  rr(ctx, x + 6, y + h - 8, w - 12, 2, 1); ctx.stroke();
  const rim = ctx.createLinearGradient(x, y, x + w, y + h);
  rim.addColorStop(0, '#e8c56a');
  rim.addColorStop(0.5, '#8a6220');
  rim.addColorStop(1, open ? '#57e389' : '#c9a45c');
  ctx.strokeStyle = rim;
  ctx.lineWidth = 3;
  rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 11); ctx.stroke();
  // Identical gilt corner brackets on all three plates: one family,
  // one visual weight, three different mechanisms.
  ctx.strokeStyle = 'rgba(255,217,119,0.85)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (const [cx2, cy2, sx2, sy2] of [
    [x + 5, y + 5, 1, 1], [x + w - 5, y + 5, -1, 1],
    [x + 5, y + h - 5, 1, -1], [x + w - 5, y + h - 5, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx2 + sx2 * 13, cy2);
    ctx.lineTo(cx2, cy2);
    ctx.lineTo(cx2, cy2 + sy2 * 13);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9d4de';
  for (const [rx, ry] of [[x + 11, y + 11], [x + w - 11, y + 11], [x + 11, y + h - 11], [x + w - 11, y + h - 11]]) {
    circle(ctx, rx, ry, 3.1); ctx.fill();
    ctx.strokeStyle = '#42566a'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(rx - 2, ry); ctx.lineTo(rx + 2, ry); ctx.stroke();
  }
  // Status LED in the plate's top-centre: red sealed, green open.
  const ledX = x + w / 2;
  const ledY = y + 1;
  glow(ctx, ledX, ledY, 17, open ? 'rgba(87,227,137,0.65)' : 'rgba(255,90,78,0.55)');
  circle(ctx, ledX, ledY, 5.2);
  const led = ctx.createRadialGradient(ledX - 1.8, ledY - 2, 0.8, ledX, ledY, 5.6);
  led.addColorStop(0, '#ffffff');
  led.addColorStop(0.35, open ? '#57e389' : '#ff5a4e');
  led.addColorStop(1, open ? '#14532e' : '#6e140d');
  ctx.fillStyle = led;
  ctx.fill();
  ctx.strokeStyle = '#2a1c08';
  ctx.lineWidth = 1.6;
  circle(ctx, ledX, ledY, 5.2);
  ctx.stroke();
}

function drawLocks(ctx, state) {
  /* Padlock on a hasp bridging both leaves */
  const p = LOCK_SPOTS.padlock;
  const pcx = p.x + p.w / 2;
  lockPlate(ctx, p.x, p.y, p.w, p.h, state.locks.padlock);
  // Hasp plates screwed to each leaf, staple through the middle
  for (const hx of [pcx - 40, pcx + 10]) {
    const hasp = vgrad(ctx, p.y + 14, p.y + 48, [[0, '#6c8296'], [1, '#33434f']]);
    ctx.fillStyle = hasp;
    rr(ctx, hx, p.y + 14, 30, 34, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.6;
    rr(ctx, hx, p.y + 14, 30, 34, 5); ctx.stroke();
    ctx.fillStyle = '#d7e4f0';
    for (const [sx, sy] of [[hx + 8, p.y + 22], [hx + 22, p.y + 22], [hx + 8, p.y + 40], [hx + 22, p.y + 40]]) {
      circle(ctx, sx, sy, 2.6); ctx.fill();
    }
  }
  ctx.save();
  if (state.locks.padlock) {
    ctx.translate(pcx - 25, p.y + 44);
    ctx.rotate(-0.42);
    ctx.translate(-(pcx - 25), -(p.y + 44));
  }
  // Shackle: steel arch with a lit crown, one leg sprung when open
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#7e93a8';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(pcx, p.y + 50, 23, Math.PI, state.locks.padlock ? -0.5 : 0);
  ctx.stroke();
  ctx.strokeStyle = '#d7e4f0';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.arc(pcx, p.y + 50, 27, Math.PI * 1.12, Math.PI * 1.62);
  ctx.stroke();
  // Body: warm brushed brass — the padlock's material, distinct from the
  // gunmetal keypad and the antique-copper dial.
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  rr(ctx, pcx - 33, p.y + 52, 72, 62, 12); ctx.fill();
  const body = vgrad(ctx, p.y + 46, p.y + 110, [[0, '#f6e2a0'], [0.4, '#d9ae4e'], [0.75, '#b98a34'], [1, '#7c5a22']]);
  ctx.fillStyle = body;
  rr(ctx, pcx - 36, p.y + 46, 72, 64, 12); ctx.fill();
  ctx.save();
  rr(ctx, pcx - 36, p.y + 46, 72, 64, 12); ctx.clip();
  ctx.strokeStyle = 'rgba(110,77,20,0.18)';
  ctx.lineWidth = 1.2;
  for (let ly = p.y + 52; ly < p.y + 108; ly += 4) {
    ctx.beginPath(); ctx.moveTo(pcx - 36, ly); ctx.lineTo(pcx + 36, ly); ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(pcx - 36, 0, pcx + 36, 0);
  sheen.addColorStop(0, 'rgba(0,0,0,0.28)');
  sheen.addColorStop(0.35, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(0.6, 'rgba(0,0,0,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = sheen;
  ctx.fillRect(pcx - 36, p.y + 46, 72, 64);
  ctx.restore();
  ctx.strokeStyle = '#6e4d14'; ctx.lineWidth = 2.5;
  rr(ctx, pcx - 36, p.y + 46, 72, 64, 12); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  rr(ctx, pcx - 32, p.y + 50, 64, 10, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(110,77,20,0.65)'; ctx.lineWidth = 2;
  rr(ctx, pcx - 28, p.y + 54, 56, 48, 9); ctx.stroke();
  ctx.fillStyle = '#7c5a22';
  for (const [rx, ry] of [[pcx - 28, p.y + 54], [pcx + 28, p.y + 54], [pcx - 28, p.y + 102], [pcx + 28, p.y + 102]]) {
    circle(ctx, rx, ry, 3); ctx.fill();
  }
  if (state.locks.padlock) glow(ctx, pcx, p.y + 76, 34, 'rgba(87,227,137,0.4)');
  circle(ctx, pcx, p.y + 72, 9.5);
  ctx.fillStyle = '#241806'; ctx.fill();
  poly(ctx, [[pcx - 5, p.y + 76], [pcx + 5, p.y + 76], [pcx + 8.5, p.y + 98], [pcx - 8.5, p.y + 98]]);
  ctx.fill();
  ctx.restore();

  /* Keypad: armoured housing, lit display, real numbered keys */
  const k = LOCK_SPOTS.keypad;
  const kcx = k.x + k.w / 2;
  lockPlate(ctx, k.x, k.y, k.w, k.h, state.locks.keypad);
  // Gunmetal housing with a fine carbon weave — the keypad's material.
  const housing = vgrad(ctx, k.y + 8, k.y + k.h - 8, [[0, '#33465a'], [0.5, '#223242'], [1, '#141f2a']]);
  ctx.fillStyle = housing;
  rr(ctx, k.x + 9, k.y + 9, k.w - 18, k.h - 18, 8); ctx.fill();
  ctx.save();
  rr(ctx, k.x + 9, k.y + 9, k.w - 18, k.h - 18, 8); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let wy = k.y + 12; wy < k.y + k.h - 12; wy += 6) {
    for (let wx = k.x + 12 + ((wy / 6) % 2) * 3; wx < k.x + k.w - 12; wx += 6) {
      ctx.fillRect(wx, wy, 3, 2.4);
    }
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(159,178,194,0.55)'; ctx.lineWidth = 1.8;
  rr(ctx, k.x + 9, k.y + 9, k.w - 18, k.h - 18, 8); ctx.stroke();
  // Display with inner shadow and scanlines
  ctx.fillStyle = '#06181f';
  rr(ctx, k.x + 14, k.y + 15, k.w - 28, 26, 5); ctx.fill();
  ctx.save();
  rr(ctx, k.x + 14, k.y + 15, k.w - 28, 26, 5); ctx.clip();
  ctx.fillStyle = state.locks.keypad ? 'rgba(87,227,137,0.16)' : 'rgba(127,231,255,0.13)';
  ctx.fillRect(k.x + 14, k.y + 15, k.w - 28, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  for (let ly = k.y + 17; ly < k.y + 41; ly += 4) ctx.fillRect(k.x + 14, ly, k.w - 28, 1.6);
  const innerShade = vgrad(ctx, k.y + 15, k.y + 41, [[0, 'rgba(0,0,0,0.55)'], [0.35, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]);
  ctx.fillStyle = innerShade;
  ctx.fillRect(k.x + 14, k.y + 15, k.w - 28, 26);
  ctx.restore();
  ctx.strokeStyle = state.locks.keypad ? '#57e389' : '#2e7d99'; ctx.lineWidth = 2;
  rr(ctx, k.x + 14, k.y + 15, k.w - 28, 26, 5); ctx.stroke();
  ctx.save();
  ctx.shadowColor = state.locks.keypad ? '#57e389' : '#7fe7ff';
  ctx.shadowBlur = 9;
  text(ctx, state.locks.keypad ? 'OPEN' : '\u2022\u2022\u2022\u2022', kcx, k.y + 28.5, {
    size: state.locks.keypad ? 14 : 16,
    color: state.locks.keypad ? '#57e389' : '#aef1ff',
    weight: 800, font: 'Verdana, sans-serif',
  });
  ctx.restore();
  // Twelve keys, each a little machined cap, centred in the housing
  const keyLabels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '\u23CE'];
  const keySize = 15;
  const keyGap = 3.5;
  const keysX = kcx - (keySize * 3 + keyGap * 2) / 2;
  keyLabels.forEach((label, i) => {
    const bx = keysX + (i % 3) * (keySize + keyGap);
    const by = k.y + 50 + Math.floor(i / 3) * 17;
    const cap = vgrad(ctx, by, by + keySize, [[0, '#4c637c'], [0.5, '#2e3f4f'], [1, '#1c2733']]);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    rr(ctx, bx, by + 2, keySize, keySize, 3.5); ctx.fill();
    ctx.fillStyle = cap;
    rr(ctx, bx, by, keySize, keySize, 3.5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(bx + 2, by + 1.4, keySize - 4, 2.2);
    text(ctx, label, bx + keySize / 2, by + keySize / 2 + 0.7, {
      size: 9.5, color: '#cfe8f5', weight: 800, font: 'Verdana, sans-serif',
    });
  });

  /* Symbol dial: knurled antique-copper wheel on its plate */
  const d = LOCK_SPOTS.dial;
  const dcx = d.x + d.w / 2;
  const dcy = d.y + 58;
  lockPlate(ctx, d.x, d.y, d.w, d.h, state.locks.dial);
  // Knurling around the rim
  ctx.strokeStyle = '#4a2a14';
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 32; i += 1) {
    const a = (i / 32) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(dcx + Math.cos(a) * 40, dcy + Math.sin(a) * 40);
    ctx.lineTo(dcx + Math.cos(a) * 45, dcy + Math.sin(a) * 45);
    ctx.stroke();
  }
  circle(ctx, dcx, dcy, 42);
  ctx.fillStyle = '#241206'; ctx.fill();
  // Antique copper: redder and darker than the padlock's brass, with
  // verdigris patina freckles in the recesses.
  const copper = ctx.createRadialGradient(dcx - 15, dcy - 15, 5, dcx, dcy, 42);
  copper.addColorStop(0, '#e8b07a');
  copper.addColorStop(0.5, '#b87333');
  copper.addColorStop(0.82, '#8a4f22');
  copper.addColorStop(1, '#5c3312');
  circle(ctx, dcx, dcy, 40);
  ctx.fillStyle = copper; ctx.fill();
  ctx.save();
  circle(ctx, dcx, dcy, 40); ctx.clip();
  const patina = seeded(53);
  ctx.fillStyle = 'rgba(84,140,120,0.35)';
  for (let i = 0; i < 26; i += 1) {
    const pa = patina() * Math.PI * 2;
    const pr = 26 + patina() * 13;
    circle(ctx, dcx + Math.cos(pa) * pr, dcy + Math.sin(pa) * pr, 1 + patina() * 2.4);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(58,32,10,0.75)'; ctx.lineWidth = 2.2;
  circle(ctx, dcx, dcy, 31); ctx.stroke();
  SYMBOLS.forEach((symbol, i) => {
    const a = (i / SYMBOLS.length) * Math.PI * 2 - Math.PI / 2 + state.dialAngle;
    const sx = dcx + Math.cos(a) * 24;
    const sy = dcy + Math.sin(a) * 24;
    const chosen = i === state.dialIndex;
    ctx.save();
    if (!chosen) ctx.globalAlpha = symbol.disc ? 0.66 : 0.55;
    if (symbol.disc) {
      // Enamel disc in the book-spine colour, glyph in the shared ink.
      glow(ctx, sx, sy, chosen ? 21 : 13, chosen ? 'rgba(255,217,119,0.65)' : 'rgba(255,233,168,0.25)');
      circle(ctx, sx, sy, 10.5);
      const enamel = ctx.createRadialGradient(sx - 3.5, sy - 3.5, 1.5, sx, sy, 11);
      enamel.addColorStop(0, symbol.disc);
      enamel.addColorStop(1, symbol.discDark);
      ctx.fillStyle = enamel;
      ctx.fill();
      ctx.strokeStyle = '#ffd977';
      ctx.lineWidth = chosen ? 2.4 : 1.5;
      if (chosen) { ctx.shadowColor = '#ffd977'; ctx.shadowBlur = 10; }
      circle(ctx, sx, sy, 10.5);
      ctx.stroke();
      ctx.shadowBlur = 0;
      text(ctx, symbol.glyph, sx, sy + 1, { size: 16, color: symbol.ink, weight: 800 });
    } else {
      text(ctx, symbol.glyph, sx, sy + 1, {
        size: 17, color: 'rgba(58,32,10,0.66)', weight: 800,
      });
    }
    ctx.restore();
  });
  circle(ctx, dcx, dcy, 12.5);
  const hub = ctx.createRadialGradient(dcx - 4, dcy - 4, 1, dcx, dcy, 13);
  hub.addColorStop(0, '#f0c488');
  hub.addColorStop(1, '#7c4a1e');
  ctx.fillStyle = hub; ctx.fill();
  ctx.strokeStyle = '#4a2a14'; ctx.lineWidth = 1.8;
  circle(ctx, dcx, dcy, 12.5); ctx.stroke();
  // Pointer at the top, enamelled red until the dial opens
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  poly(ctx, [[dcx - 9, dcy - 47], [dcx + 9, dcy - 47], [dcx, dcy - 31]]);
  ctx.fill();
  poly(ctx, [[dcx - 9, dcy - 50], [dcx + 9, dcy - 50], [dcx, dcy - 34]]);
  ctx.fillStyle = state.locks.dial ? '#57e389' : '#ff5a4e';
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  poly(ctx, [[dcx - 9, dcy - 50], [dcx, dcy - 50], [dcx, dcy - 34]]);
  ctx.fill();
}

/* ---------- desk, lamp, safe, plant ---------- */

function contactShadow(ctx, cx, cy, rx, ry) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDesk(ctx, state) {
  contactShadow(ctx, 446, 626, 168, 20);
  // Desktop (perspective slab)
  ctx.fillStyle = '#54381f';
  poly(ctx, [[296, 496], [330, 456], [560, 456], [592, 496]]); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,0.14)';
  poly(ctx, [[330, 456], [560, 456], [574, 474], [314, 474]]); ctx.fill();
  // Body
  ctx.fillStyle = vgrad(ctx, 496, 620, [[0, '#46301c'], [1, '#2c1d0f']]);
  rr(ctx, 308, 496, 272, 124, 6); ctx.fill();
  // Drawer (slides out when opened)
  const slide = state.drawerOpen ? 16 : 0;
  ctx.fillStyle = '#54381f';
  rr(ctx, 326, 512 + slide * 0.3, 180, 52, 5); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2;
  rr(ctx, 334, 520 + slide * 0.3, 164, 36, 4); ctx.stroke();
  circle(ctx, 416, 538 + slide * 0.3, 7);
  ctx.fillStyle = '#c9a45c'; ctx.fill();
  if (state.drawerOpen && !state.found.screwdriver) {
    ctx.save();
    ctx.translate(416, 506);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#a32e35';
    rr(ctx, -34, -6, 34, 12, 6); ctx.fill();
    ctx.fillStyle = '#c9d4de';
    ctx.fillRect(0, -3, 38, 6);
    ctx.restore();
    sparkle(ctx, 452, 492, state.now);
  }
  // Cabinet door right
  ctx.strokeStyle = 'rgba(201,164,92,0.5)';
  rr(ctx, 520, 512, 48, 92, 5); ctx.stroke();
  circle(ctx, 530, 558, 5);
  ctx.fillStyle = '#c9a45c'; ctx.fill();
  // Papers, inkwell, stacked books, loose gears on top
  ctx.save();
  ctx.translate(392, 472); ctx.rotate(-0.06);
  ctx.fillStyle = '#f1e3bc'; ctx.fillRect(-44, -13, 88, 26);
  ctx.strokeStyle = 'rgba(74,53,32,0.6)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.moveTo(-36, -6 + i * 7); ctx.lineTo(30 - i * 9, -6 + i * 7); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#1c2733';
  rr(ctx, 452, 458, 20, 18, 4); ctx.fill();
  ctx.fillStyle = '#7a2e35'; rr(ctx, 348, 438, 62, 15, 3); ctx.fill();
  ctx.fillStyle = '#2e5a4c'; rr(ctx, 354, 424, 54, 15, 3); ctx.fill();
  ctx.fillStyle = '#e8d9b0'; ctx.fillRect(358, 428, 46, 3);
  drawGear(ctx, 486, 478, 11, 0.5, '#a97e35');
  drawGear(ctx, 508, 484, 8, 1.2, '#8a6a2f');
}

function drawLamp(ctx, state) {
  const x = 550; const baseY = 458;
  if (state.lampOn) {
    const flicker = 0.92 + Math.sin(state.now * 11) * 0.03 + Math.sin(state.now * 23 + 1.7) * 0.03;
    glow(ctx, x, 424, 300 * flicker, 'rgba(255,176,92,0.3)');
    glow(ctx, x, 424, 150 * flicker, 'rgba(255,196,110,0.36)');
    glow(ctx, x, 424, 70 * flicker, 'rgba(255,224,170,0.45)');
  }
  ctx.fillStyle = '#2a1c08';
  ctx.beginPath(); ctx.ellipse(x, baseY, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, baseY - 2); ctx.lineTo(x, 430); ctx.stroke();
  // Shade
  const shade = vgrad(ctx, 398, 436, [[0, state.lampOn ? '#ffb45e' : '#6e5a44'], [1, state.lampOn ? '#e07f2e' : '#4c3d2c']]);
  ctx.fillStyle = shade;
  poly(ctx, [[x - 15, 400], [x + 15, 400], [x + 34, 436], [x - 34, 436]]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,10,0.6)'; ctx.lineWidth = 2;
  poly(ctx, [[x - 15, 400], [x + 15, 400], [x + 34, 436], [x - 34, 436]]);
  ctx.stroke();
  if (state.lampOn) {
    circle(ctx, x, 438, 9);
    ctx.fillStyle = '#fff3cf'; ctx.fill();
  }
}

function drawSafe(ctx) {
  contactShadow(ctx, 1032, 612, 92, 16);
  const x = 960; const y = 442; const w = 140; const h = 162;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, x + 7, y + 9, w, h, 12); ctx.fill();
  ctx.fillStyle = vgrad(ctx, y, y + h, [[0, '#39434e'], [1, '#1e2731']]);
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 3;
  rr(ctx, x + 9, y + 9, w - 18, h - 18, 9); ctx.stroke();
  circle(ctx, x + w / 2, y + 62, 34);
  ctx.fillStyle = '#232b33'; ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3;
  circle(ctx, x + w / 2, y + 62, 34); ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = '#9fb2c2'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + Math.cos(a) * 27, y + 62 + Math.sin(a) * 27);
    ctx.lineTo(x + w / 2 + Math.cos(a) * 32, y + 62 + Math.sin(a) * 32);
    ctx.stroke();
  }
  circle(ctx, x + w / 2, y + 62, 9);
  ctx.fillStyle = '#c9a45c'; ctx.fill();
  // Handle wheel spokes
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 62);
    ctx.lineTo(x + w / 2 + Math.cos(a) * 24, y + 62 + Math.sin(a) * 24);
    ctx.stroke();
  }
  text(ctx, 'VAULT Co.', x + w / 2, y + 122, { size: 15, color: '#c9a45c', weight: 700 });
  ctx.fillStyle = '#141d26';
  ctx.fillRect(x + 14, y + h - 4, 22, 12);
  ctx.fillRect(x + w - 36, y + h - 4, 22, 12);
}

function sparkle(ctx, x, y, t) {
  const s = 7 + Math.sin(t * 4) * 2.4;
  ctx.save();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2.4;
  ctx.shadowColor = '#ffd977';
  ctx.shadowBlur = 9;
  ctx.beginPath();
  ctx.moveTo(x - s, y); ctx.lineTo(x + s, y);
  ctx.moveTo(x, y - s); ctx.lineTo(x, y + s);
  ctx.stroke();
  ctx.restore();
}

function drawPlant(ctx, state) {
  const cx = 1182;
  contactShadow(ctx, cx, 618, 66, 13);
  // Leaves behind the pot
  const rnd = seeded(7);
  for (let i = 0; i < 15; i += 1) {
    const a = -Math.PI / 2 + (rnd() - 0.5) * 1.9;
    const len = 74 + rnd() * 66;
    const ex = cx + Math.cos(a) * len;
    const ey = 516 + Math.sin(a) * len;
    ctx.strokeStyle = '#2e5a34'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, 520);
    ctx.quadraticCurveTo(cx + Math.cos(a) * len * 0.5, 516 + Math.sin(a) * len * 0.62, ex, ey);
    ctx.stroke();
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(a + Math.PI / 2 + (rnd() - 0.5) * 0.8);
    ctx.fillStyle = ['#3d7a44', '#2e5a34', '#4c8a50'][i % 3];
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, 22); ctx.stroke();
    ctx.restore();
  }
  // Terracotta pot
  ctx.fillStyle = vgrad(ctx, 516, 612, [[0, '#a85a38'], [1, '#74391e']]);
  poly(ctx, [[cx - 52, 516], [cx + 52, 516], [cx + 38, 612], [cx - 38, 612]]);
  ctx.fill();
  ctx.fillStyle = '#bc6a42';
  rr(ctx, cx - 58, 504, 116, 20, 7); ctx.fill();
  ctx.fillStyle = '#2c1d0f';
  ctx.beginPath(); ctx.ellipse(cx, 508, 50, 10, 0, 0, Math.PI * 2); ctx.fill();
  // The buried key glints in the soil until found
  if (!state.found.key) {
    ctx.save();
    ctx.translate(cx - 18, 502);
    ctx.rotate(-0.5);
    ctx.strokeStyle = '#e8c56a'; ctx.lineWidth = 4.5;
    circle(ctx, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, 3); ctx.lineTo(22, 9); ctx.stroke();
    ctx.restore();
    sparkle(ctx, cx - 20, 494, state.now);
  }
}

function drawDust(ctx, state) {
  const rnd = seeded(99);
  ctx.fillStyle = 'rgba(255,240,210,0.5)';
  for (let i = 0; i < 70; i += 1) {
    const bx = rnd() * STAGE.width;
    const by = 90 + rnd() * 520;
    const drift = Math.sin(state.now * 0.24 + i * 1.7) * 14;
    const rise = ((state.now * 6 + i * 37) % 90) - 45;
    ctx.globalAlpha = 0.12 + rnd() * 0.38;
    circle(ctx, bx + drift, by + rise * 0.4, 1 + rnd() * 1.8);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* ---------- compose the frame ---------- */

export function drawRoom(ctx, state, hoverId) {
  drawShell(ctx);
  drawFloor(ctx);
  drawRug(ctx);
  drawWindow(ctx, state);
  drawBookshelf(ctx);
  drawClock(ctx, state);
  drawPainting(ctx);
  drawVent(ctx, state);
  drawDoor(ctx, state);
  drawDesk(ctx, state);
  drawLamp(ctx, state);
  drawSafe(ctx);
  drawPlant(ctx, state);
  drawDust(ctx, state);

  // Hover highlight: a warm outline around the thing under the cursor.
  if (hoverId && state.screen === 'play' && !state.panel) {
    const spot = HOTSPOTS.find((s) => s.id === hoverId);
    if (spot) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,217,119,0.95)';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#ffd977';
      ctx.shadowBlur = 14;
      rr(ctx, spot.x + 2, spot.y + 2, spot.w - 4, spot.h - 4, 12);
      ctx.stroke();
      ctx.restore();
    }
  }

  // As the door opens, dawn washes the whole room warm so the bright
  // doorway and the midnight interior become one lit space, not two.
  if (state.doorProgress > 0.03) {
    const open = state.doorProgress;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const wash = ctx.createRadialGradient(810, 320, 60, 810, 320, 860);
    wash.addColorStop(0, `rgba(255,205,120,${0.28 * open})`);
    wash.addColorStop(0.45, `rgba(255,176,92,${0.14 * open})`);
    wash.addColorStop(1, 'rgba(255,150,70,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 54, STAGE.width, 594);
    // Warm bounce lifting the floor and rug toward the viewer
    const bounce = ctx.createLinearGradient(0, 470, 0, 648);
    bounce.addColorStop(0, 'rgba(255,190,110,0)');
    bounce.addColorStop(1, `rgba(255,190,110,${0.13 * open})`);
    ctx.fillStyle = bounce;
    ctx.fillRect(0, 470, STAGE.width, 178);
    ctx.restore();
  }

  // Vignette to pull the eye to the door and desk.
  const v = ctx.createRadialGradient(640, 360, 330, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,6,12,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
}
