// Boot, input and the game loop. The room is one fixed 1280x720 stage
// scaled to fit the window; mouse coordinates are mapped back into stage
// space so hotspots and buttons hit-test exactly where they are drawn.
//
// Controls: mouse to search / use items / work the locks; keyboard digits
// for the keypad, arrow keys + Enter for the dial, H hint, R restart,
// M mute, Esc close a close-up. ?shot=room|keypad|dial|escape stages a
// screenshot scene (see shots.js) and sets window.__shotReady.

import { STAGE, hotspotAt, inside } from './layout.js';
import {
  ITEMS, SYMBOLS, confirmDial, createState, giveItem, locksOpen,
  nextHint, pressKeypad, say,
} from './puzzles.js';
import { drawRoom } from './room-render.js';
import { drawUI, uiButtons } from './ui.js';
import { setMuted, sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const state = createState();
const mouse = { x: 0, y: 0, inside: false };
let view = { scale: 1, ox: 0, oy: 0 };
let pendingEscape = false;

function announce(text) {
  status.textContent = text;
}

function tell(text, seconds) {
  say(state, text, seconds);
  announce(text);
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  view.scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
  view.ox = (canvas.width - STAGE.width * view.scale) / 2;
  view.oy = (canvas.height - STAGE.height * view.scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function reset(screen) {
  const muted = state.muted;
  Object.assign(state, createState(), { muted, screen, now: state.now });
  pendingEscape = false;
}

function startGame() {
  reset('play');
  tell('Locked in! Search the room — open all three locks on the vault door.', 4.5);
  sfx.click();
}

function checkAllOpen() {
  if (locksOpen(state) === 3 && !pendingEscape && state.screen === 'play') {
    pendingEscape = true;
    state.panel = null;
    tell('The last lock springs open — dawn is coming through the door!', 4);
    sfx.creak();
    window.setTimeout(() => sfx.fanfare(), 650);
  }
}

function lockOpened(name) {
  sfx.unlock();
  tell(`${name} open! ${locksOpen(state)} of 3 locks done.`, 3.6);
  checkAllOpen();
}

/* ---------- actions ---------- */

function pressKeypadKey(key) {
  const event = pressKeypad(state, key);
  if (event === 'digit' || event === 'clear') sfx.digit();
  else if (event === 'wrong') {
    sfx.wrong();
    tell('Wrong code — the keypad buzzes angrily.', 2.6);
  } else if (event === 'unlock') {
    lockOpened('Keypad lock');
    window.setTimeout(() => { if (state.panel === 'keypad') state.panel = null; }, 900);
  }
}

function setDialSymbol(index, confirm) {
  state.dialIndex = ((index % SYMBOLS.length) + SYMBOLS.length) % SYMBOLS.length;
  sfx.dialTurn();
  if (!confirm) return;
  const event = confirmDial(state);
  if (event === 'step') {
    sfx.pickup();
    tell(`${SYMBOLS[state.dialIndex].name} accepted — ${state.dialProgress} of 3 symbols set.`, 2.8);
  } else if (event === 'wrong') {
    sfx.wrong();
    tell('A harsh click — wrong symbol. The dial resets.', 2.8);
  } else if (event === 'unlock') {
    lockOpened('Symbol dial');
    window.setTimeout(() => { if (state.panel === 'dial') state.panel = null; }, 1000);
  }
}

function useHotspot(id) {
  switch (id) {
    case 'bookshelf':
      state.panel = 'books'; sfx.click(); break;
    case 'clock':
      state.panel = 'clock'; sfx.click(); break;
    case 'painting':
      state.panel = 'note'; sfx.click(); break;
    case 'safe':
      state.panel = 'safe'; sfx.click(); break;
    case 'window':
      tell('A full moon over the rooftops. Dawn is your deadline.'); sfx.click(); break;
    case 'lamp':
      state.lampOn = !state.lampOn;
      tell(state.lampOn ? 'The lamp flares back to life.' : 'You snuff the lamp. Moonlight will do.');
      sfx.click(); break;
    case 'desk':
      tell('Clock gears, sketches, cold tea. The drawer looks promising.'); sfx.click(); break;
    case 'drawer':
      if (!state.drawerOpen) {
        state.drawerOpen = true;
        if (!state.found.screwdriver) {
          state.found.screwdriver = true;
          giveItem(state, 'screwdriver');
          tell('In the drawer: a Screwdriver! Added to your inventory.', 4);
          sfx.pickup();
        } else tell('The drawer is empty now.');
      } else tell('The drawer is empty now.');
      break;
    case 'plant':
      if (!state.found.key) {
        state.found.key = true;
        giveItem(state, 'brass-key');
        tell('Buried in the soil: a Brass Key! It is selected — try the padlock.', 4.4);
        sfx.pickup();
      } else tell('Just soil and roots now. The key was the treasure.');
      break;
    case 'vent':
      if (state.ventOpen) {
        if (!state.found.gear) {
          state.found.gear = true;
          giveItem(state, 'gear');
          tell('Inside the vent: a Spare Gear! A clockmaker\u2019s keepsake.', 4);
          sfx.pickup();
        } else tell('The vent is empty, just dusty darkness.');
      } else if (state.selected === 'screwdriver') {
        state.ventOpen = true;
        tell('Four screws out — the vent cover swings open. Something glints inside!', 4);
        sfx.unlock();
      } else if (state.inventory.includes('screwdriver')) {
        tell('Screwed shut. Select the Screwdriver, then click the vent.');
        sfx.click();
      } else {
        tell('A vent, screwed shut. You need a tool for those screws.');
        sfx.click();
      }
      break;
    case 'padlock':
      if (state.locks.padlock) tell('The padlock hangs open. One down.');
      else if (state.selected === 'brass-key') {
        state.locks.padlock = true;
        state.selected = null;
        lockOpened('Brass padlock');
      } else if (state.inventory.includes('brass-key')) {
        tell('Select the Brass Key in your inventory, then click the padlock.');
        sfx.click();
      } else {
        tell('A heavy brass padlock. Its key must be hidden somewhere green\u2026');
        sfx.click();
      }
      break;
    case 'keypad':
      if (state.locks.keypad) tell('The keypad glows green: OPEN.');
      else { state.panel = 'keypad'; sfx.click(); }
      break;
    case 'dial':
      if (state.locks.dial) tell('The symbol dial rests at Sun. Open.');
      else { state.panel = 'dial'; sfx.click(); }
      break;
    case 'door': {
      const left = 3 - locksOpen(state);
      tell(left === 0 ? 'The way out is open!' : `Sealed by ${left} lock${left === 1 ? '' : 's'}: padlock, keypad and symbol dial.`);
      sfx.click();
      break;
    }
    default:
      break;
  }
}

function useButton(id) {
  if (id === 'play' || id === 'again') { startGame(); return; }
  if (id === 'restart') { startGame(); return; }
  if (id === 'hint') { tell(nextHint(state), 5); sfx.click(); return; }
  if (id === 'close') { state.panel = null; sfx.click(); return; }
  if (id.startsWith('inv:')) {
    const item = id.slice(4);
    state.selected = state.selected === item ? null : item;
    tell(state.selected ? `${ITEMS[item].name} selected. ${ITEMS[item].blurb}` : `${ITEMS[item].name} put away.`, 2.8);
    sfx.click();
    return;
  }
  if (id.startsWith('key:')) { pressKeypadKey(id.slice(4)); return; }
  if (id.startsWith('dial:')) { setDialSymbol(Number(id.slice(5)), true); return; }
  if (id === 'dial-left') { setDialSymbol(state.dialIndex - 1, false); return; }
  if (id === 'dial-right') { setDialSymbol(state.dialIndex + 1, false); return; }
  if (id === 'dial-set') { setDialSymbol(state.dialIndex, true); }
}

/* ---------- input ---------- */

canvas.addEventListener('mousemove', (event) => {
  const pos = toStage(event);
  mouse.x = pos.x; mouse.y = pos.y; mouse.inside = true;
});
canvas.addEventListener('mouseleave', () => { mouse.inside = false; });
canvas.addEventListener('click', (event) => {
  const pos = toStage(event);
  const button = uiButtons(state).find((b) => inside(pos.x, pos.y, b));
  if (button) { useButton(button.id); return; }
  if (state.screen !== 'play' || state.panel) return;
  const spot = hotspotAt(pos.x, pos.y);
  if (spot) useHotspot(spot.id);
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(key)) event.preventDefault();
  if (state.screen === 'title' && (key === 'Enter' || key === ' ')) { startGame(); return; }
  if (state.screen === 'escaped' && (key === 'Enter' || key === ' ')) { startGame(); return; }
  if (state.screen !== 'play') return;
  if (key === 'Escape') { state.panel = null; return; }
  if (key === 'h' || key === 'H') { tell(nextHint(state), 5); return; }
  if (key === 'r' || key === 'R') { startGame(); return; }
  if (key === 'm' || key === 'M') {
    state.muted = !state.muted;
    setMuted(state.muted);
    tell(state.muted ? 'Sound off.' : 'Sound on.', 1.8);
    return;
  }
  if (state.panel === 'keypad') {
    if (/^[0-9]$/.test(key)) pressKeypadKey(key);
    else if (key === 'Enter') pressKeypadKey('ENTER');
    else if (key === 'Backspace' || key === 'Delete') pressKeypadKey('C');
    return;
  }
  if (state.panel === 'dial') {
    if (key === 'ArrowLeft' || key === 'ArrowUp') setDialSymbol(state.dialIndex - 1, false);
    else if (key === 'ArrowRight' || key === 'ArrowDown') setDialSymbol(state.dialIndex + 1, false);
    else if (key === 'Enter' || key === ' ') setDialSymbol(state.dialIndex, true);
    return;
  }
  if (['1', '2', '3', '4', '5'].includes(key)) {
    const item = state.inventory[Number(key) - 1];
    if (item) useButton(`inv:${item}`);
  }
});

/* ---------- loop ---------- */

function shortestAngle(from, to) {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function update(dt) {
  state.now += dt;
  if (state.screen === 'play') state.elapsed += dt;
  state.keypadShake = Math.max(0, state.keypadShake - dt * 2.2);
  state.dialShake = Math.max(0, state.dialShake - dt * 2.2);
  // Dial ring eases so the chosen symbol sits under the pointer.
  const target = -state.dialIndex * (Math.PI / 3);
  state.dialAngle += shortestAngle(state.dialAngle, target) * Math.min(1, dt * 10);
  // Door swings once every lock is open.
  const doorTarget = locksOpen(state) === 3 ? 1 : 0;
  if (state.doorProgress < doorTarget) {
    state.doorProgress = Math.min(doorTarget, state.doorProgress + dt * 0.42);
  }
  if (pendingEscape && state.doorProgress > 0.86) {
    pendingEscape = false;
    state.screen = 'escaped';
    state.escapedAt = state.elapsed;
    announce('You escaped the clockmaker\u2019s study!');
  }
}

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a1018';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  const hoverButton = mouse.inside
    ? uiButtons(state).find((b) => inside(mouse.x, mouse.y, b))?.id ?? null
    : null;
  const hoverSpot = mouse.inside && state.screen === 'play' && !state.panel && !hoverButton
    ? hotspotAt(mouse.x, mouse.y)
    : null;
  canvas.style.cursor = hoverButton || hoverSpot ? 'pointer' : 'default';
  drawRoom(ctx, state, hoverSpot?.id ?? null);
  drawUI(ctx, state, mouse, hoverSpot, hoverButton);
}

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) stageShot(shot, state);
window.__gameState = state;
announce('Midnight Vault. Press Play, then search the room and open the three locks.');

let last = performance.now();
let painted = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else state.now += dt; // keep sparkles/dust alive in screenshot scenes
  draw();
  painted += 1;
  if (shot && painted >= 2) window.__shotReady = true;
}
requestAnimationFrame(frame);
