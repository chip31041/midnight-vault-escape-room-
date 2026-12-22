// Screenshot scenes behind ?shot=room|keypad|dial|escape. Each one puts the
// real game state into a moment a player actually reaches — same renderer,
// same UI — so the four screenshots are honest frames of the game:
//   room   the cover: whole room at the opening moment, three locks shut,
//          clues in plain sight, inventory still empty slots
//   keypad the keypad close-up, blank slots waiting for the code
//   dial   the symbol dial close-up, one symbol of the sequence confirmed
//   escape the door open at dawn, clean three-star escape summary
//
// No toast spoilers in any frame: the cover must not give away where the
// key was hidden, the keypad must not show half the code, and the escape
// frame is a clean full-marks run. The four timers run forward like one
// playthrough: 00:47 -> 03:06 -> 04:12 -> 04:34.

export function stageShot(name, state) {
  state.screen = 'play';
  state.now = 10;
  state.inventory = [];
  state.selected = null;
  state.found = { key: false, screwdriver: false, gear: false };
  state.drawerOpen = false;
  state.ventOpen = false;
  state.elapsed = 47;
  state.message = '';
  state.messageUntil = 0;

  if (name === 'keypad' || name === 'dial' || name === 'escape') {
    state.inventory = ['brass-key', 'screwdriver'];
    state.found.key = true;
    state.found.screwdriver = true;
    state.drawerOpen = true;
    state.locks.padlock = true;
  }
  if (name === 'keypad') {
    state.panel = 'keypad';
    state.keypadEntry = ''; // blank slots — no digits given away
    state.lastKey = null;
    state.elapsed = 186;
  } else if (name === 'dial') {
    state.locks.keypad = true;
    state.inventory = ['brass-key', 'screwdriver', 'gear'];
    state.found.gear = true;
    state.ventOpen = true;
    state.panel = 'dial';
    state.dialProgress = 1;
    state.dialIndex = 1; // Star under the pointer, Moon already confirmed
    state.dialAngle = -Math.PI / 3;
    state.elapsed = 252;
  } else if (name === 'escape') {
    state.locks = { padlock: true, keypad: true, dial: true };
    state.inventory = ['brass-key', 'screwdriver', 'gear'];
    state.found.gear = true;
    state.ventOpen = true;
    state.doorProgress = 1;
    state.screen = 'escaped';
    state.elapsed = 274; // 04:34 — after the dial frame, still a clean run
    state.hintsUsed = 0;
  }
  return state;
}
