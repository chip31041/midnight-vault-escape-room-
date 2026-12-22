// Everything drawn over the room: top bar (title, objective, timer, lock
// lamps), the inventory strip, hover tooltips, toast messages, close-up
// panels for the keypad / dial / clue objects, and the title and escape
// screens. Button geometry is exported so main.js hit-tests exactly what
// is drawn here.

import { INVENTORY_TOP, STAGE, TOP_BAR } from './layout.js';
import { ITEMS, SYMBOLS, formatTime, locksOpen, objective, starRating } from './puzzles.js';
import { circle, drawClockFace, drawGear, glow, poly, rr, text, vgrad } from './room-render.js';

const GOLD = '#e8c56a';
const PARCHMENT = '#f3e9d2';

/* ---------- button geometry (single source of truth) ---------- */

export function inventorySlots(state) {
  const slots = [];
  for (let i = 0; i < 5; i += 1) {
    slots.push({
      id: state.inventory[i] ? `inv:${state.inventory[i]}` : `empty:${i}`,
      item: state.inventory[i] ?? null,
      x: 196 + i * 118, y: INVENTORY_TOP + 9, w: 108, h: 58,
    });
  }
  return slots;
}

function panelFrame(state) {
  if (state.panel === 'dial') return { x: 380, y: 92, w: 520, h: 536 };
  if (state.panel === 'keypad') return { x: 448, y: 96, w: 384, h: 532 };
  return { x: 400, y: 104, w: 480, h: 512 };
}

export function uiButtons(state) {
  const buttons = [];
  if (state.screen === 'title') {
    buttons.push({ id: 'play', x: 520, y: 468, w: 240, h: 64, label: '\u25B6  PLAY' });
    return buttons;
  }
  if (state.screen === 'escaped') {
    buttons.push({ id: 'again', x: 552, y: 566, w: 176, h: 38, label: 'PLAY AGAIN' });
    return buttons;
  }
  buttons.push({ id: 'hint', x: 1032, y: INVENTORY_TOP + 14, w: 104, h: 48, label: 'HINT  (H)' });
  buttons.push({ id: 'restart', x: 1148, y: INVENTORY_TOP + 14, w: 116, h: 48, label: 'RESTART (R)' });
  for (const slot of inventorySlots(state)) {
    if (slot.item) buttons.push({ id: slot.id, x: slot.x, y: slot.y, w: slot.w, h: slot.h, label: ITEMS[slot.item].name });
  }
  if (state.panel) {
    const f = panelFrame(state);
    buttons.push({ id: 'close', x: f.x + f.w - 52, y: f.y + 14, w: 38, h: 38, label: '\u2715' });
    if (state.panel === 'keypad') {
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'ENTER'];
      keys.forEach((key, i) => {
        buttons.push({
          id: `key:${key}`,
          x: f.x + 52 + (i % 3) * 100,
          y: f.y + 196 + Math.floor(i / 3) * 76,
          w: 84, h: 62,
          label: key === 'ENTER' ? '\u23CE' : key,
        });
      });
    }
    if (state.panel === 'dial') {
      const cx = f.x + f.w / 2;
      const cy = f.y + 282;
      SYMBOLS.forEach((symbol, i) => {
        const a = (i / SYMBOLS.length) * Math.PI * 2 - Math.PI / 2 + state.dialAngle;
        buttons.push({
          id: `dial:${i}`,
          x: cx + Math.cos(a) * 114 - 40,
          y: cy + Math.sin(a) * 114 - 40,
          w: 80, h: 80,
          label: symbol.glyph,
        });
      });
      buttons.push({ id: 'dial-left', x: f.x + 66, y: f.y + 448, w: 72, h: 50, label: '\u25C0' });
      buttons.push({ id: 'dial-set', x: f.x + 160, y: f.y + 448, w: 200, h: 50, label: 'SET SYMBOL' });
      buttons.push({ id: 'dial-right', x: f.x + 382, y: f.y + 448, w: 72, h: 50, label: '\u25B6' });
    }
  }
  return buttons;
}

/* ---------- item icons ---------- */

function drawItemIcon(ctx, id, x, y) {
  // Side-chain items (screwdriver, spare gear) recede: smaller and
  // quieter than the brass key, which carries the main chain.
  const muted = id !== 'brass-key';
  ctx.save();
  if (muted) {
    ctx.globalAlpha = 0.8;
    ctx.translate(x, y);
    ctx.scale(0.88, 0.88);
    ctx.translate(-x, -y);
  }
  ctx.translate(x, y + 3);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(2, 13, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (id === 'brass-key') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.6);
    ctx.scale(1.08, 1.08);
    const brass = ctx.createLinearGradient(-22, -12, 24, 12);
    brass.addColorStop(0, '#ffe9a8');
    brass.addColorStop(0.5, '#e8c56a');
    brass.addColorStop(1, '#a97e35');
    ctx.strokeStyle = brass; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
    circle(ctx, -12, 0, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(22, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(14, 9); ctx.moveTo(22, 0); ctx.lineTo(22, 11); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(-12, 0, 10, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
    ctx.restore();
  } else if (id === 'screwdriver') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.7);
    ctx.scale(1.18, 1.18);
    const handle = vgrad(ctx, -8, 8, [[0, '#e0565e'], [0.5, '#c23b42'], [1, '#7e1f26']]);
    ctx.fillStyle = handle;
    rr(ctx, -25, -7.5, 27, 15, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    rr(ctx, -23, -6, 22, 4, 2); ctx.fill();
    const shaft = vgrad(ctx, -3.5, 3.5, [[0, '#eef4fa'], [0.5, '#c9d4de'], [1, '#7e93a8']]);
    ctx.fillStyle = shaft;
    ctx.fillRect(2, -3.2, 25, 6.4);
    poly(ctx, [[27, -3.2], [32, 0], [27, 3.2]]);
    ctx.fill();
    ctx.restore();
  } else if (id === 'gear') {
    drawGear(ctx, x, y, 17, 0.4, '#c9a45c');
    circle(ctx, x - 5, y - 6, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
  }
  ctx.restore();
}

/* ---------- HUD ---------- */

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,24,0.92)';
  ctx.fillRect(0, 0, STAGE.width, TOP_BAR);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, TOP_BAR - 2, STAGE.width, 2);
  text(ctx, 'MIDNIGHT VAULT', 22, TOP_BAR / 2, {
    size: 23, color: GOLD, align: 'left', weight: 800, font: 'Georgia, serif',
  });
  text(ctx, objective(state), 640, TOP_BAR / 2, {
    size: 19, color: PARCHMENT, weight: 600, font: 'Georgia, serif',
  });
  // Lock pips + timer, right side
  const open = locksOpen(state);
  for (let i = 0; i < 3; i += 1) {
    const x = 1052 + i * 34;
    circle(ctx, x, TOP_BAR / 2, 11);
    ctx.fillStyle = i < open ? '#57e389' : '#3a2a16';
    ctx.fill();
    ctx.strokeStyle = i < open ? '#8ff0b3' : GOLD;
    ctx.lineWidth = 2;
    circle(ctx, x, TOP_BAR / 2, 11); ctx.stroke();
    circle(ctx, x - 3.5, TOP_BAR / 2 - 4, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fill();
    text(ctx, i < open ? '\u2713' : '\u2715', x, TOP_BAR / 2 + 1, {
      size: 13, color: i < open ? '#0d2a18' : GOLD, weight: 900, font: 'Verdana, sans-serif',
    });
  }
  text(ctx, `\u23F1 ${formatTime(state.elapsed)}`, 1236, TOP_BAR / 2, {
    size: 21, color: PARCHMENT, align: 'right', weight: 700, font: 'Verdana, sans-serif',
  });
}

function drawInventory(ctx, state, hoverButton) {
  const bar = vgrad(ctx, INVENTORY_TOP, STAGE.height, [[0, 'rgba(16,24,34,0.97)'], [1, 'rgba(8,12,18,0.98)']]);
  ctx.fillStyle = bar;
  ctx.fillRect(0, INVENTORY_TOP, STAGE.width, STAGE.height - INVENTORY_TOP);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, INVENTORY_TOP, STAGE.width, 2);
  text(ctx, 'INVENTORY', 22, INVENTORY_TOP + 26, {
    size: 16, color: GOLD, align: 'left', weight: 800, font: 'Verdana, sans-serif',
  });
  // The gold ring on the slot already says what is selected; this line
  // only ever tells the player what to do next.
  text(ctx, state.selected ? 'Use it on a lock\u2026' : 'Click things to search', 22, INVENTORY_TOP + 52, {
    size: 13.5, color: '#b8c6d4', align: 'left', font: 'Verdana, sans-serif',
  });
  for (const slot of inventorySlots(state)) {
    const selected = slot.item && slot.item === state.selected;
    // Recessed slot well
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    rr(ctx, slot.x, slot.y + 2, slot.w, slot.h, 10); ctx.fill();
    ctx.fillStyle = slot.item
      ? vgrad(ctx, slot.y, slot.y + slot.h, [[0, '#2c4059'], [1, '#1b2a3d']])
      : 'rgba(255,255,255,0.035)';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    rr(ctx, slot.x + 4, slot.y + 4, slot.w - 8, 12, 6); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd977' : 'rgba(201,164,92,0.4)';
    ctx.lineWidth = selected ? 4 : 1.6;
    if (selected) { ctx.shadowColor = '#ffd977'; ctx.shadowBlur = 24; }
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.stroke();
    ctx.shadowBlur = 0;
    if (slot.item) {
      if (selected) glow(ctx, slot.x + 27, slot.y + slot.h / 2, 42, 'rgba(255,217,119,0.5)');
      // Icon owns the left of the slot, name the right — never overlapping.
      drawItemIcon(ctx, slot.item, slot.x + 25, slot.y + slot.h / 2);
      const words = slot.item === 'screwdriver' ? ['Screw', 'driver'] : ITEMS[slot.item].name.split(' ');
      const muted = slot.item !== 'brass-key';
      words.forEach((word, i) => {
        text(ctx, word, slot.x + 54, slot.y + slot.h / 2 + (i - (words.length - 1) / 2) * 18, {
          size: muted ? 13.5 : 14.5,
          color: muted ? '#c4b294' : PARCHMENT,
          align: 'left', weight: muted ? 600 : 700, font: 'Verdana, sans-serif',
        });
      });
    } else {
      // Empty slot: a faint diamond in a dark well, nothing more.
      const cx = slot.x + slot.w / 2;
      const cy = slot.y + slot.h / 2;
      ctx.strokeStyle = 'rgba(184,198,212,0.22)';
      ctx.lineWidth = 1.6;
      poly(ctx, [[cx, cy - 9], [cx + 7, cy], [cx, cy + 9], [cx - 7, cy]]);
      ctx.stroke();
    }
  }
  for (const button of uiButtons(state)) {
    if (button.id !== 'hint' && button.id !== 'restart') continue;
    drawButton(ctx, button, hoverButton === button.id, { size: 15 });
  }
}

function drawButton(ctx, button, hovered, { size = 17, primary = false, pressed = false, flash = null } = {}) {
  ctx.save();
  const sink = pressed ? 5 : 0;
  // Drop shadow the cap sits on; a pressed cap sinks into it.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rr(ctx, button.x, button.y + 4, button.w, button.h, 12); ctx.fill();
  if (primary || hovered) { ctx.shadowColor = 'rgba(255,201,92,0.8)'; ctx.shadowBlur = hovered ? 20 : 12; }
  if (flash === 'wrong') { ctx.shadowColor = 'rgba(255,90,78,0.9)'; ctx.shadowBlur = 22; }
  if (flash === 'ok') { ctx.shadowColor = 'rgba(87,227,137,0.9)'; ctx.shadowBlur = 22; }
  ctx.fillStyle = flash === 'wrong'
    ? vgrad(ctx, button.y, button.y + button.h, [[0, '#8c2b22'], [1, '#5c1a14']])
    : flash === 'ok'
      ? vgrad(ctx, button.y, button.y + button.h, [[0, '#2e9e5b'], [1, '#1d7a44']])
      : primary
        ? vgrad(ctx, button.y, button.y + button.h, [[0, '#f0d488'], [0.55, '#e8c56a'], [1, '#b98a34']])
        : hovered
          ? vgrad(ctx, button.y, button.y + button.h, [[0, '#44648a'], [1, '#2c4059']])
          : vgrad(ctx, button.y, button.y + button.h, [[0, '#31465e'], [0.55, '#243447'], [1, '#182636']]);
  rr(ctx, button.x, button.y + sink, button.w, button.h - sink, 12); ctx.fill();
  ctx.shadowBlur = 0;
  // Top highlight + bottom shade: a machined cap, not a flat chip.
  ctx.fillStyle = pressed ? 'rgba(0,0,0,0.38)' : 'rgba(255,255,255,0.20)';
  rr(ctx, button.x + 5, button.y + sink + 3, button.w - 10, Math.max(6, button.h * 0.2), 8); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  rr(ctx, button.x + 5, button.y + button.h - 9, button.w - 10, 6, 3); ctx.fill();
  ctx.strokeStyle = flash === 'wrong' ? '#ff8a7a' : flash === 'ok' ? '#8ff0b3' : GOLD;
  ctx.lineWidth = 2;
  rr(ctx, button.x, button.y + sink, button.w, button.h - sink, 12); ctx.stroke();
  text(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 + 1 + sink, {
    size, color: primary ? '#2a1c08' : PARCHMENT, weight: 800, font: 'Verdana, sans-serif',
  });
  ctx.restore();
}

/* ---------- close-up panels ---------- */

function drawPanelShell(ctx, state, title, caption) {
  ctx.fillStyle = 'rgba(4,8,14,0.62)';
  ctx.fillRect(0, TOP_BAR, STAGE.width, INVENTORY_TOP - TOP_BAR);
  const f = panelFrame(state);
  const shake = state.panel === 'keypad' ? state.keypadShake : state.dialShake;
  const dx = shake > 0 ? Math.sin(state.now * 46) * 9 * shake : 0;
  ctx.save();
  ctx.translate(dx, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  rr(ctx, f.x + 8, f.y + 12, f.w, f.h, 20); ctx.fill();
  ctx.fillStyle = vgrad(ctx, f.y, f.y + f.h, [[0, '#22374a'], [1, '#16242f']]);
  rr(ctx, f.x, f.y, f.w, f.h, 20); ctx.fill();
  // Same double-gold language as the door arch and the marked books.
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3.2;
  rr(ctx, f.x, f.y, f.w, f.h, 20); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,233,168,0.55)'; ctx.lineWidth = 1.4;
  rr(ctx, f.x + 6, f.y + 6, f.w - 12, f.h - 12, 15); ctx.stroke();
  ctx.fillStyle = '#e8c56a';
  for (const [rx, ry] of [[f.x + 18, f.y + 18], [f.x + 18, f.y + f.h - 18], [f.x + f.w - 18, f.y + f.h - 18]]) {
    circle(ctx, rx, ry, 3.2); ctx.fill();
  }
  text(ctx, title, f.x + f.w / 2, f.y + 36, { size: 27, color: GOLD, weight: 800 });
  if (caption) {
    text(ctx, caption, f.x + f.w / 2, f.y + f.h - 19, {
      size: 16.5, color: '#cfe0ee', font: 'italic Georgia, serif',
    });
  }
  return f;
}

function drawKeypadPanel(ctx, state, hoverButton) {
  const f = drawPanelShell(ctx, state, 'KEYPAD LOCK', 'Four digits. The room remembers the time\u2026');
  const flashing = state.keypadFlash && state.now < state.keypadFlashUntil ? state.keypadFlash : null;
  // Display: recessed glass with inner shadow and scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  rr(ctx, f.x + 52, f.y + 70, f.w - 104, 92, 12); ctx.fill();
  ctx.fillStyle = '#07202a';
  rr(ctx, f.x + 52, f.y + 66, f.w - 104, 92, 12); ctx.fill();
  ctx.save();
  rr(ctx, f.x + 52, f.y + 66, f.w - 104, 92, 12); ctx.clip();
  ctx.fillStyle = flashing === 'wrong'
    ? 'rgba(255,90,78,0.22)'
    : state.locks.keypad || flashing === 'ok'
      ? 'rgba(87,227,137,0.18)'
      : 'rgba(127,231,255,0.10)';
  ctx.fillRect(f.x + 52, f.y + 66, f.w - 104, 92);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let ly = f.y + 69; ly < f.y + 158; ly += 5) ctx.fillRect(f.x + 52, ly, f.w - 104, 2);
  const innerShade = vgrad(ctx, f.y + 66, f.y + 158, [
    [0, 'rgba(0,0,0,0.65)'], [0.3, 'rgba(0,0,0,0)'], [0.85, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.45)'],
  ]);
  ctx.fillStyle = innerShade;
  ctx.fillRect(f.x + 52, f.y + 66, f.w - 104, 92);
  ctx.restore();
  ctx.strokeStyle = flashing === 'wrong' ? '#ff5a4e' : state.locks.keypad ? '#57e389' : '#2e7d99';
  ctx.lineWidth = 2.5;
  rr(ctx, f.x + 52, f.y + 66, f.w - 104, 92, 12); ctx.stroke();
  if (state.locks.keypad || flashing === 'wrong') {
    ctx.save();
    ctx.shadowColor = flashing === 'wrong' ? '#ff5a4e' : '#57e389';
    ctx.shadowBlur = 16;
    text(ctx, flashing === 'wrong' ? 'ERROR' : 'OPEN \u2713', f.x + f.w / 2, f.y + 113, {
      size: 46,
      color: flashing === 'wrong' ? '#ff9a8a' : '#57e389',
      weight: 800, font: 'Verdana, sans-serif',
    });
    ctx.restore();
  } else {
    // Four blank slots that fill as digits land — the display never
    // pre-shows placeholder dashes or half a code.
    const slotW = 52;
    const slotH = 62;
    const gap = 14;
    const slotsX = f.x + f.w / 2 - (slotW * 4 + gap * 3) / 2;
    for (let i = 0; i < 4; i += 1) {
      const sx = slotsX + i * (slotW + gap);
      const sy = f.y + 82;
      const digit = state.keypadEntry[i];
      const active = i === state.keypadEntry.length;
      ctx.fillStyle = digit ? 'rgba(127,231,255,0.14)' : 'rgba(0,0,0,0.35)';
      rr(ctx, sx, sy, slotW, slotH, 9); ctx.fill();
      ctx.strokeStyle = digit
        ? 'rgba(174,241,255,0.9)'
        : active
          ? `rgba(127,231,255,${0.55 + Math.sin(state.now * 5) * 0.3})`
          : 'rgba(127,231,255,0.28)';
      ctx.lineWidth = digit || active ? 2.6 : 1.8;
      if (active) { ctx.shadowColor = '#7fe7ff'; ctx.shadowBlur = 12; }
      rr(ctx, sx, sy, slotW, slotH, 9); ctx.stroke();
      ctx.shadowBlur = 0;
      if (digit) {
        ctx.save();
        ctx.shadowColor = '#7fe7ff';
        ctx.shadowBlur = 14;
        text(ctx, digit, sx + slotW / 2, sy + slotH / 2 + 2, {
          size: 42, color: '#aef1ff', weight: 800, font: 'Verdana, sans-serif',
        });
        ctx.restore();
      }
      // Cyan-blue underline under every slot: the display reads as a
      // time waiting to be written in, tying it to the stopped clock
      // without showing a single digit of the code.
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = digit
        ? 'rgba(174,241,255,0.95)'
        : active
          ? `rgba(127,231,255,${0.75 + Math.sin(state.now * 5) * 0.25})`
          : 'rgba(127,231,255,0.45)';
      ctx.lineWidth = 3.4;
      ctx.shadowColor = '#38b6d9';
      ctx.shadowBlur = active || digit ? 12 : 6;
      ctx.beginPath();
      ctx.moveTo(sx + 7, sy + slotH - 7);
      ctx.lineTo(sx + slotW - 7, sy + slotH - 7);
      ctx.stroke();
      ctx.restore();
    }
    // Two faint colon dots between the slot pairs — a clock face's
    // punctuation, hinting where the four digits come from.
    ctx.save();
    ctx.fillStyle = 'rgba(127,231,255,0.55)';
    ctx.shadowColor = '#38b6d9';
    ctx.shadowBlur = 8;
    for (const dy of [-13, 13]) {
      circle(ctx, f.x + f.w / 2, f.y + 113 + dy, 3.4);
      ctx.fill();
    }
    ctx.restore();
  }
  text(ctx, state.locks.keypad ? 'The bolt slides back with a clunk.' : 'Enter the code, then \u23CE', f.x + f.w / 2, f.y + 178, {
    size: 16, color: '#b8c6d4', font: 'Verdana, sans-serif',
  });
  for (const button of uiButtons(state)) {
    if (button.id.startsWith('key:')) {
      const key = button.id.slice(4);
      drawButton(ctx, button, hoverButton === button.id, {
        size: 26,
        primary: button.id === 'key:ENTER',
        pressed: state.lastKey === key && (state.keypadEntry.length > 0 || flashing !== null || state.locks.keypad),
        flash: flashing && key === 'ENTER' ? flashing : null,
      });
    }
  }
  ctx.restore();
}

function drawDialPanel(ctx, state, hoverButton) {
  const f = drawPanelShell(ctx, state, 'SYMBOL DIAL', 'Click a symbol, or use \u2190 \u2192 and Enter.');
  const cx = f.x + f.w / 2;
  const cy = f.y + 282;
  // Progress pips
  for (let i = 0; i < 3; i += 1) {
    const x = cx - 44 + i * 44;
    circle(ctx, x, f.y + 80, 13);
    ctx.fillStyle = i < state.dialProgress || state.locks.dial ? '#57e389' : '#243447';
    ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
    circle(ctx, x, f.y + 80, 13); ctx.stroke();
    if (i < state.dialProgress || state.locks.dial) {
      text(ctx, '\u2713', x, f.y + 81, { size: 15, color: '#0d2a18', weight: 900, font: 'Verdana, sans-serif' });
    }
  }
  text(ctx, state.locks.dial ? 'The dial lock springs open!' : 'Three marked books know the order.', cx, f.y + 100, {
    size: 16.5, color: '#b8c6d4', font: 'italic Georgia, serif',
  });
  // Antique-copper dial with a knurled rim (same metal as the door dial)
  ctx.strokeStyle = '#4a2a14';
  ctx.lineWidth = 5;
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 149, cy + Math.sin(a) * 149);
    ctx.lineTo(cx + Math.cos(a) * 157, cy + Math.sin(a) * 157);
    ctx.stroke();
  }
  circle(ctx, cx, cy, 154);
  ctx.fillStyle = '#241206'; ctx.fill();
  const copper = ctx.createRadialGradient(cx - 50, cy - 50, 20, cx, cy, 154);
  copper.addColorStop(0, '#e8b07a');
  copper.addColorStop(0.5, '#b87333');
  copper.addColorStop(0.82, '#8a4f22');
  copper.addColorStop(1, '#5c3312');
  circle(ctx, cx, cy, 148);
  ctx.fillStyle = copper; ctx.fill();
  // Detent ticks the pointer clicks past, one per symbol step
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    const major = i % 4 === 0;
    ctx.strokeStyle = major ? 'rgba(255,240,200,0.75)' : 'rgba(58,32,10,0.5)';
    ctx.lineWidth = major ? 3.4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (major ? 134 : 139), cy + Math.sin(a) * (major ? 134 : 139));
    ctx.lineTo(cx + Math.cos(a) * 146, cy + Math.sin(a) * 146);
    ctx.stroke();
  }
  // Six bolt heads screwed through the rim — machined, not painted.
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const bx = cx + Math.cos(a) * 141;
    const by = cy + Math.sin(a) * 141;
    circle(ctx, bx, by, 6);
    const bolt = ctx.createRadialGradient(bx - 2, by - 2, 1, bx, by, 6.5);
    bolt.addColorStop(0, '#f0d488');
    bolt.addColorStop(1, '#6e4d14');
    ctx.fillStyle = bolt;
    ctx.fill();
    ctx.strokeStyle = 'rgba(58,32,10,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx - 3.6, by);
    ctx.lineTo(bx + 3.6, by);
    ctx.stroke();
  }
  // Brushed-metal arcs catching the light across the copper face
  ctx.save();
  ctx.lineCap = 'round';
  for (const [r, a0, a1, alpha] of [[128, -2.4, -1.2, 0.2], [104, 0.4, 1.5, 0.13], [92, -0.6, 0.5, 0.1]]) {
    ctx.strokeStyle = `rgba(255,240,200,${alpha})`;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1);
    ctx.stroke();
  }
  ctx.restore();
  circle(ctx, cx, cy, 84);
  ctx.fillStyle = 'rgba(74,42,20,0.4)'; ctx.fill();
  ctx.strokeStyle = 'rgba(58,32,10,0.65)'; ctx.lineWidth = 2.5;
  circle(ctx, cx, cy, 84); ctx.stroke();
  // Rotation feedback: while the ring is still travelling to its detent,
  // motion arcs trail behind it and the chosen disc pulses.
  let travel = (-state.dialIndex * (Math.PI / 3) - state.dialAngle) % (Math.PI * 2);
  if (travel > Math.PI) travel -= Math.PI * 2;
  if (travel < -Math.PI) travel += Math.PI * 2;
  if (Math.abs(travel) > 0.02) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      const r = 128 - i * 17;
      ctx.strokeStyle = `rgba(255,233,168,${0.5 - i * 0.13})`;
      ctx.lineWidth = 5 - i;
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2 - travel * (1.6 + i * 0.5), -Math.PI / 2 - travel * 0.25, travel > 0);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Rotating symbol ring (dialAngle animates toward the chosen symbol).
  // Clue symbols sit on enamel discs in their book-spine colours with the
  // shared glyph ink; no text labels — icon plus red pointer only.
  SYMBOLS.forEach((symbol, i) => {
    const a = (i / SYMBOLS.length) * Math.PI * 2 - Math.PI / 2 + state.dialAngle;
    const sx = cx + Math.cos(a) * 114;
    const sy = cy + Math.sin(a) * 114;
    const chosen = i === state.dialIndex;
    const pulse = chosen ? 1 + Math.sin(state.now * 6) * 0.045 : 1;
    // One symbol lit gold under the pointer; the rest sit back in
    // shadow so the eye lands on the choice being made.
    if (chosen) glow(ctx, sx, sy, 58, 'rgba(255,217,119,0.75)');
    else if (symbol.disc) glow(ctx, sx, sy, 34, 'rgba(255,233,168,0.18)');
    ctx.save();
    if (!chosen) ctx.globalAlpha = symbol.disc ? 0.62 : 0.5;
    if (symbol.disc) {
      circle(ctx, sx, sy, 33 * pulse);
      const enamel = ctx.createRadialGradient(sx - 11, sy - 11, 4, sx, sy, 34 * pulse);
      enamel.addColorStop(0, symbol.disc);
      enamel.addColorStop(1, symbol.discDark);
      ctx.fillStyle = enamel;
      ctx.fill();
      ctx.strokeStyle = chosen ? '#ffd977' : 'rgba(255,217,119,0.7)';
      ctx.lineWidth = chosen ? 4.6 : 2.2;
      if (chosen) { ctx.shadowColor = '#ffd977'; ctx.shadowBlur = 24; }
      circle(ctx, sx, sy, 33 * pulse);
      ctx.stroke();
      ctx.shadowBlur = chosen ? 18 : 0;
      text(ctx, symbol.glyph, sx, sy + 2, {
        size: 44 * pulse, color: symbol.ink, weight: 800,
      });
      ctx.shadowBlur = 0;
    } else {
      if (chosen) {
        circle(ctx, sx, sy, 33 * pulse);
        ctx.fillStyle = '#fff3cf'; ctx.fill();
        ctx.strokeStyle = '#ffd977'; ctx.lineWidth = 4;
        ctx.shadowColor = '#ffd977'; ctx.shadowBlur = 20;
        circle(ctx, sx, sy, 33 * pulse); ctx.stroke();
        ctx.shadowBlur = 0;
      }
      text(ctx, symbol.glyph, sx, sy + 2, {
        size: 44 * pulse, color: chosen ? '#3a2a08' : 'rgba(58,32,10,0.6)', weight: 800,
      });
    }
    ctx.restore();
  });
  // Hub + pointer: a bold red triangle is the only marker needed.
  circle(ctx, cx, cy, 40);
  const hub = ctx.createRadialGradient(cx - 12, cy - 12, 4, cx, cy, 42);
  hub.addColorStop(0, '#f0c488'); hub.addColorStop(1, '#7c4a1e');
  ctx.fillStyle = hub; ctx.fill();
  drawGear(ctx, cx, cy, 24, state.dialAngle, 'rgba(58,32,10,0.8)');
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  poly(ctx, [[cx - 16, cy - 163], [cx + 16, cy - 163], [cx, cy - 131]]);
  ctx.fill();
  poly(ctx, [[cx - 16, cy - 168], [cx + 16, cy - 168], [cx, cy - 136]]);
  ctx.fillStyle = state.locks.dial ? '#57e389' : '#ff5a4e';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,207,0.9)';
  ctx.lineWidth = 2.2;
  poly(ctx, [[cx - 16, cy - 168], [cx + 16, cy - 168], [cx, cy - 136]]);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  poly(ctx, [[cx - 16, cy - 168], [cx, cy - 168], [cx, cy - 136]]);
  ctx.fill();
  for (const button of uiButtons(state)) {
    if (button.id === 'dial-left' || button.id === 'dial-right' || button.id === 'dial-set') {
      drawButton(ctx, button, hoverButton === button.id, { size: button.id === 'dial-set' ? 17 : 22, primary: button.id === 'dial-set' });
    }
  }
  ctx.restore();
}

function drawBooksPanel(ctx, state) {
  const f = drawPanelShell(ctx, state, 'THE MARKED BOOKS', 'Three spines glow, left to right. The dial will understand.');
  const books = [
    { symbol: SYMBOLS[0], title: 'Lunar', sub: 'Hours' },
    { symbol: SYMBOLS[1], title: 'Star', sub: 'Charts' },
    { symbol: SYMBOLS[2], title: 'Solar', sub: 'Almanac' },
  ];
  books.forEach((book, i) => {
    const x = f.x + 66 + i * 128;
    const y = f.y + 110;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    rr(ctx, x + 6, y + 8, 104, 300, 8); ctx.fill();
    ctx.fillStyle = vgrad(ctx, y, y + 300, [[0, book.symbol.disc], [1, book.symbol.discDark]]);
    rr(ctx, x, y, 104, 300, 8); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5;
    rr(ctx, x, y, 104, 300, 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,233,168,0.6)'; ctx.lineWidth = 1.2;
    rr(ctx, x + 5, y + 5, 94, 290, 6); ctx.stroke();
    ctx.fillStyle = 'rgba(233,201,140,0.85)';
    ctx.fillRect(x + 10, y + 26, 84, 4);
    ctx.fillRect(x + 10, y + 268, 84, 4);
    // Enamel medallion identical in colour to the dial disc for this symbol
    glow(ctx, x + 52, y + 112, 62, 'rgba(255,217,119,0.4)');
    circle(ctx, x + 52, y + 112, 42);
    const enamel = ctx.createRadialGradient(x + 38, y + 98, 6, x + 52, y + 112, 44);
    enamel.addColorStop(0, book.symbol.disc);
    enamel.addColorStop(1, book.symbol.discDark);
    ctx.fillStyle = enamel;
    ctx.fill();
    ctx.strokeStyle = '#ffd977'; ctx.lineWidth = 3;
    ctx.shadowColor = '#ffd977'; ctx.shadowBlur = 16;
    circle(ctx, x + 52, y + 112, 42);
    ctx.stroke();
    ctx.shadowBlur = 22;
    text(ctx, book.symbol.glyph, x + 52, y + 114, { size: 56, color: book.symbol.ink, weight: 800 });
    ctx.shadowBlur = 0;
    text(ctx, book.title, x + 52, y + 186, { size: 23, color: PARCHMENT, weight: 700 });
    text(ctx, book.sub, x + 52, y + 214, { size: 23, color: PARCHMENT, weight: 700 });
    if (i < 2) text(ctx, '\u2192', x + 116, y + 150, { size: 34, color: GOLD, weight: 800 });
  });
  text(ctx, 'Moon  \u2192  Star  \u2192  Sun', f.x + f.w / 2, f.y + 452, {
    size: 26, color: '#ffe9a8', weight: 800,
  });
  ctx.restore();
}

function drawClockPanel(ctx, state) {
  const f = drawPanelShell(ctx, state, 'THE STOPPED CLOCK', 'The pendulum is still. Time stopped at eleven forty-seven.');
  glow(ctx, f.x + f.w / 2, f.y + 252, 210, 'rgba(255,214,150,0.22)');
  drawClockFace(ctx, f.x + f.w / 2, f.y + 252, 148);
  ctx.restore();
}

function drawNotePanel(ctx, state) {
  const f = drawPanelShell(ctx, state, 'A PINNED NOTE', 'Pinned to the painting of the moon over the rooftops.');
  ctx.save();
  ctx.translate(f.x + f.w / 2, f.y + 252);
  ctx.rotate(-0.03);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, -176, -128, 360, 264, 6); ctx.fill();
  const paper = vgrad(ctx, -136, 136, [[0, '#f7ecc8'], [1, '#e6d3a3']]);
  ctx.fillStyle = paper;
  rr(ctx, -184, -136, 360, 264, 6); ctx.fill();
  circle(ctx, 0, -116, 11); ctx.fillStyle = '#a32e35'; ctx.fill();
  circle(ctx, -3, -120, 4); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
  text(ctx, 'the time the', 0, -52, { size: 40, color: '#4a3520', font: 'italic Georgia, serif' });
  text(ctx, 'moon stopped\u2026', 0, 4, { size: 40, color: '#4a3520', font: 'italic Georgia, serif' });
  text(ctx, '\u2014 M.', 96, 76, { size: 30, color: '#4a3520', font: 'italic Georgia, serif' });
  ctx.restore();
  ctx.restore();
}

function drawSafePanel(ctx, state) {
  const f = drawPanelShell(ctx, state, 'THE IRON SAFE', 'Sealed tight — and not one of the door\u2019s three locks. Leave it.');
  const cx = f.x + f.w / 2;
  const cy = f.y + 248;
  ctx.fillStyle = vgrad(ctx, cy - 150, cy + 150, [[0, '#39434e'], [1, '#1e2731']]);
  rr(ctx, cx - 150, cy - 150, 300, 300, 20); ctx.fill();
  ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 4;
  rr(ctx, cx - 132, cy - 132, 264, 264, 16); ctx.stroke();
  circle(ctx, cx, cy - 18, 78);
  ctx.fillStyle = '#232b33'; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  circle(ctx, cx, cy - 18, 78); ctx.stroke();
  for (let i = 0; i < 20; i += 1) {
    const a = (i / 20) * Math.PI * 2;
    ctx.strokeStyle = '#9fb2c2'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 62, cy - 18 + Math.sin(a) * 62);
    ctx.lineTo(cx + Math.cos(a) * 73, cy - 18 + Math.sin(a) * 73);
    ctx.stroke();
  }
  drawGear(ctx, cx, cy - 18, 30, 0.4, GOLD);
  text(ctx, 'VAULT Co. \u00B7 1893', cx, cy + 102, { size: 22, color: GOLD, weight: 700 });
  ctx.restore();
}

/* ---------- title & escape screens ---------- */

function drawTitle(ctx, state, hoverButton) {
  ctx.fillStyle = 'rgba(4,8,14,0.52)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  glow(ctx, 640, 240, 420, 'rgba(255,201,92,0.16)');
  text(ctx, 'MIDNIGHT VAULT', 640, 196, {
    size: 84, color: GOLD, weight: 800, font: 'Georgia, serif',
  });
  text(ctx, 'Escape the Clockmaker\u2019s Study', 640, 262, {
    size: 34, color: PARCHMENT, font: 'italic Georgia, serif',
  });
  text(ctx, 'Locked in at midnight. Three locks on the vault door: a padlock, a keypad, a symbol dial.', 640, 330, {
    size: 20.5, color: '#d7e4f0', font: 'Georgia, serif',
  });
  text(ctx, 'Every clue is hiding in plain sight. Search the room, fill your inventory, and walk out at dawn.', 640, 364, {
    size: 20.5, color: '#d7e4f0', font: 'Georgia, serif',
  });
  for (const button of uiButtons(state)) {
    if (button.id === 'play') drawButton(ctx, button, hoverButton === 'play', { size: 26, primary: true });
  }
  text(ctx, 'Mouse: search & use items  \u00B7  Keyboard: digits, arrows, H hint, R restart, Esc close', 640, 584, {
    size: 17, color: '#b8c6d4', font: 'Verdana, sans-serif',
  });
}

function drawEscaped(ctx, state, hoverButton) {
  // Warm gold particles drifting up through the dawn light around the
  // doorway and the victory card (deterministic, animated by state.now).
  ctx.save();
  for (let i = 0; i < 37; i += 1) {
    const seed = Math.sin(i * 127.1) * 43758.5453;
    const frac = seed - Math.floor(seed);
    const bx = 430 + frac * 460;
    const cycle = (state.now * (14 + frac * 16) + i * 53) % 330;
    const by = 620 - cycle;
    const sway = Math.sin(state.now * 1.6 + i * 2.3) * 12;
    const alpha = Math.sin((cycle / 330) * Math.PI) * 0.85;
    const r = 1.6 + frac * 2.8;
    glow(ctx, bx + sway, by, r * 4.2, `rgba(255,205,110,${alpha * 0.5})`);
    circle(ctx, bx + sway, by, r);
    ctx.fillStyle = `rgba(255,233,168,${alpha})`;
    ctx.fill();
    if (i % 5 === 0) {
      ctx.strokeStyle = `rgba(255,217,119,${alpha * 0.8})`;
      ctx.lineWidth = 1.6;
      const s = r * 3.2;
      ctx.beginPath();
      ctx.moveTo(bx + sway - s, by); ctx.lineTo(bx + sway + s, by);
      ctx.moveTo(bx + sway, by - s); ctx.lineTo(bx + sway, by + s);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Victory card, another 5% smaller so the open door stays the hero.
  const f = { x: 401, y: 434, w: 478, h: 172 };
  glow(ctx, 640, f.y + f.h / 2, 330, 'rgba(255,190,100,0.22)');
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  rr(ctx, f.x + 5, f.y + 9, f.w, f.h, 20); ctx.fill();
  ctx.fillStyle = 'rgba(12,18,26,0.88)';
  rr(ctx, f.x, f.y, f.w, f.h, 20); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  rr(ctx, f.x, f.y, f.w, f.h, 20); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,233,168,0.55)'; ctx.lineWidth = 1.4;
  rr(ctx, f.x + 6, f.y + 6, f.w - 12, f.h - 12, 15); ctx.stroke();
  ctx.save();
  ctx.shadowColor = '#ffd977'; ctx.shadowBlur = 24;
  text(ctx, 'YOU ESCAPED!', 640, f.y + 37, { size: 41, color: '#ffe9a8', weight: 800 });
  ctx.restore();
  const stars = starRating(state);
  ctx.save();
  ctx.shadowColor = '#ffd977'; ctx.shadowBlur = 14;
  text(ctx, '\u2605'.repeat(stars) + '\u2606'.repeat(3 - stars), 640, f.y + 73, {
    size: 31, color: GOLD, weight: 800,
  });
  ctx.restore();
  // The summary is the three locks themselves, not the side collectible.
  text(ctx, 'Padlock \u2713  \u00B7  Keypad \u2713  \u00B7  Symbol Dial \u2713', 640, f.y + 99, {
    size: 16.5, color: '#ffe9a8', weight: 700, font: 'Verdana, sans-serif',
  });
  text(ctx, `Out in ${formatTime(state.elapsed)}  \u00B7  ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'} used`, 640, f.y + 121, {
    size: 16.5, color: PARCHMENT, font: 'Verdana, sans-serif',
  });
  for (const button of uiButtons(state)) {
    if (button.id === 'again') drawButton(ctx, button, hoverButton === 'again', { size: 16.5, primary: true });
  }
}

/* ---------- compose ---------- */

export function drawUI(ctx, state, mouse, hoverSpot, hoverButton) {
  if (state.screen === 'title') {
    drawTitle(ctx, state, hoverButton);
    return;
  }
  drawTopBar(ctx, state);
  drawInventory(ctx, state, hoverButton);

  if (state.panel === 'keypad') drawKeypadPanel(ctx, state, hoverButton);
  else if (state.panel === 'dial') drawDialPanel(ctx, state, hoverButton);
  else if (state.panel === 'books') drawBooksPanel(ctx, state);
  else if (state.panel === 'clock') drawClockPanel(ctx, state);
  else if (state.panel === 'note') drawNotePanel(ctx, state);
  else if (state.panel === 'safe') drawSafePanel(ctx, state);
  if (state.panel) {
    for (const button of uiButtons(state)) {
      if (button.id === 'close') drawButton(ctx, button, hoverButton === 'close', { size: 19 });
    }
  }

  if (state.screen === 'escaped') drawEscaped(ctx, state, hoverButton);

  // Toast: a compact card in the top-right, clear of the room's centre.
  if (state.message && state.now < state.messageUntil && state.screen === 'play') {
    ctx.font = '600 17px Georgia, serif';
    const w = Math.min(520, ctx.measureText(state.message).width + 58);
    const tx = STAGE.width - w - 18;
    const ty = TOP_BAR + 14;
    const age = state.messageUntil - state.now;
    ctx.save();
    ctx.globalAlpha = Math.min(1, age / 0.5);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    rr(ctx, tx + 3, ty + 5, w, 42, 14); ctx.fill();
    ctx.fillStyle = 'rgba(12,20,30,0.94)';
    rr(ctx, tx, ty, w, 42, 14); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.8;
    rr(ctx, tx, ty, w, 42, 14); ctx.stroke();
    circle(ctx, tx + 22, ty + 21, 7);
    ctx.fillStyle = GOLD; ctx.fill();
    text(ctx, '\u2726', tx + 22, ty + 21.5, { size: 12, color: '#2a1c08', weight: 900 });
    text(ctx, state.message, tx + 40, ty + 21.5, {
      size: 17, color: PARCHMENT, align: 'left',
    });
    ctx.restore();
  }

  // Hover tooltip follows the cursor
  if (hoverSpot && state.screen === 'play' && !state.panel && mouse.inside) {
    ctx.font = '600 16px Verdana, sans-serif';
    const w = ctx.measureText(hoverSpot.label).width + 28;
    const x = Math.max(8, Math.min(STAGE.width - w - 8, mouse.x - w / 2));
    const y = Math.max(TOP_BAR + 6, mouse.y - 52);
    ctx.fillStyle = 'rgba(10,16,24,0.92)';
    rr(ctx, x, y, w, 34, 17); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6;
    rr(ctx, x, y, w, 34, 17); ctx.stroke();
    text(ctx, hoverSpot.label, x + w / 2, y + 17.5, {
      size: 16, color: '#ffe9a8', font: 'Verdana, sans-serif',
    });
  }
}
