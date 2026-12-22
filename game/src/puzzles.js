// Game state and the three-lock puzzle chain.
//
//   Lock 1 (brass padlock): the brass key is buried in the plant pot.
//   Lock 2 (keypad):        the clock stopped at 11:47 and the note on the
//                           painting says "the time the moon stopped" -> 1147.
//   Lock 3 (symbol dial):   three marked book spines read Moon, Star, Sun.
//
// Side chain: screwdriver in the desk drawer opens the vent, which hides a
// spare gear (a collectible; it never blocks the main chain).

export const KEYPAD_CODE = '1147';
export const DIAL_SEQUENCE = ['moon', 'star', 'sun'];
// The three clue symbols carry one colour identity everywhere they appear:
// the marked book spine, the dial enamel disc and the books close-up all
// use the same spine/disc colour and glyph colour, so shape + colour link
// clue to mechanism at a glance. Decoys stay muted bronze.
export const SYMBOLS = [
  { id: 'moon', glyph: '\u263E', name: 'Moon', disc: '#274b73', discDark: '#16283f', ink: '#eaf2ff' },
  { id: 'star', glyph: '\u2605', name: 'Star', disc: '#6e2430', discDark: '#3c1220', ink: '#ffd977' },
  { id: 'sun', glyph: '\u2600', name: 'Sun', disc: '#8a6a2f', discDark: '#4c3a12', ink: '#fff3cf' },
  { id: 'key', glyph: '\u2699', name: 'Gear', disc: null, discDark: null, ink: null },
  { id: 'heart', glyph: '\u2665', name: 'Heart', disc: null, discDark: null, ink: null },
  { id: 'crown', glyph: '\u265E', name: 'Knight', disc: null, discDark: null, ink: null },
];

export const ITEMS = {
  'brass-key': { name: 'Brass Key', blurb: 'Heavy, warm, freshly dug up.' },
  screwdriver: { name: 'Screwdriver', blurb: 'For stubborn screws.' },
  gear: { name: 'Spare Gear', blurb: 'A clockmaker\u2019s spare. Collectible!' },
};

export function createState() {
  return {
    screen: 'title', // title | play | escaped
    panel: null, // null | keypad | dial | books | clock | note | safe
    now: 0, // seconds since boot, drives animation
    elapsed: 0, // seconds spent playing (the escape timer)
    inventory: [],
    selected: null,
    locks: { padlock: false, keypad: false, dial: false },
    found: { key: false, screwdriver: false, gear: false },
    drawerOpen: false,
    ventOpen: false,
    lampOn: true,
    keypadEntry: '',
    keypadShake: 0,
    lastKey: null, // most recent keypad key, for the pressed-key look
    keypadFlash: null, // 'wrong' | 'ok' while the display flashes
    keypadFlashUntil: 0,
    dialIndex: 0, // symbol currently under the dial pointer
    dialAngle: 0, // animated pointer angle, radians
    dialProgress: 0, // how many sequence symbols are confirmed
    dialShake: 0,
    message: '',
    messageUntil: 0,
    hintsUsed: 0,
    doorProgress: 0, // 0 shut, 1 fully open
    escapedAt: 0,
    muted: false,
  };
}

export function locksOpen(state) {
  return Object.values(state.locks).filter(Boolean).length;
}

export function say(state, text, seconds = 3.4) {
  state.message = text;
  state.messageUntil = state.now + seconds;
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  state.selected = id;
}

/** The one-line objective shown in the top bar. */
export function objective(state) {
  if (state.screen === 'escaped') return 'You escaped the clockmaker\u2019s study!';
  const open = locksOpen(state);
  if (open === 3) return 'All three locks are open — step through!';
  if (!state.found.key && !state.locks.padlock) return 'Search the room. Open all 3 locks on the vault door.';
  return `Open the vault door — ${open} of 3 locks open.`;
}

/** Progressive hints: each press of H goes one step more specific. */
export function nextHint(state) {
  const hints = [];
  if (!state.locks.padlock) {
    if (!state.found.key) {
      hints.push('Something glints where a plant grows. Search the room\u2019s corners.');
      hints.push('Dig in the potted plant\u2019s soil (bottom right) — a brass key is buried there.');
    } else {
      hints.push('Select the Brass Key in your inventory, then click the brass padlock.');
    }
  }
  if (!state.locks.keypad) {
    hints.push('The note on the painting mentions a time. Whose hands stopped?');
    hints.push('The clock stopped at 11:47. Try that on the keypad, without the colon.');
  }
  if (!state.locks.dial) {
    hints.push('Three books on the shelf are marked with glowing symbols.');
    hints.push('Click the bookshelf: the marked spines read Moon, Star, Sun. Set the dial in that order.');
  }
  if (!state.found.gear) {
    hints.push('Bonus: a drawer holds a tool; a vent holds a treasure.');
  }
  if (hints.length === 0) return 'The door is open. Walk out, clockmaker.';
  const hint = hints[Math.min(state.hintsUsed, hints.length - 1)];
  state.hintsUsed += 1;
  return hint;
}

/** Feed one keypad key ('0'..'9', 'C', 'ENTER'). Returns an event name. */
export function pressKeypad(state, key) {
  state.lastKey = key;
  if (key === 'C') {
    state.keypadEntry = '';
    return 'clear';
  }
  if (key === 'ENTER') {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.locks.keypad = true;
      state.keypadEntry = '';
      state.keypadFlash = 'ok';
      state.keypadFlashUntil = state.now + 1.2;
      return 'unlock';
    }
    state.keypadEntry = '';
    state.keypadShake = 1;
    state.keypadFlash = 'wrong';
    state.keypadFlashUntil = state.now + 0.9;
    return 'wrong';
  }
  if (/^[0-9]$/.test(key) && state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    if (state.keypadEntry.length === 4) return pressKeypad(state, 'ENTER') === 'unlock' ? 'unlock' : 'wrong';
    return 'digit';
  }
  return 'ignore';
}

/** Confirm the symbol under the dial pointer. Returns an event name. */
export function confirmDial(state) {
  const symbol = SYMBOLS[state.dialIndex].id;
  if (symbol === DIAL_SEQUENCE[state.dialProgress]) {
    state.dialProgress += 1;
    if (state.dialProgress >= DIAL_SEQUENCE.length) {
      state.locks.dial = true;
      return 'unlock';
    }
    return 'step';
  }
  state.dialProgress = 0;
  state.dialShake = 1;
  return 'wrong';
}

/** Star rating for the escape screen: fast and hint-light earns three.
 *  A clean full-chain run (search, three locks, side vent) lands around
 *  four and a half minutes, so three stars holds to five. */
export function starRating(state) {
  let stars = 3;
  if (state.elapsed > 300) stars -= 1;
  if (state.elapsed > 540) stars -= 1;
  if (state.hintsUsed >= 3) stars -= 1;
  return Math.max(1, stars);
}

export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
