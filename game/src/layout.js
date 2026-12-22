// Shared stage geometry: the game is drawn on a fixed 1280x720 logical
// canvas and scaled to fit the window, so every hotspot, lock and panel
// lives in the same coordinate space for rendering and for mouse hits.

export const STAGE = { width: 1280, height: 720 };
export const TOP_BAR = 54; // title / objective / timer strip
export const INVENTORY_TOP = 644; // inventory strip starts here

// The vault door, centre-right of the back wall. Its three locks are the
// whole game, so they are big, physical and impossible to miss; their
// names live in hover tooltips, not painted on the door.
export const DOOR = { x: 694, y: 132, w: 232, h: 392 };
export const LAMPS = [
  { lock: 'padlock', x: 748, y: 112 },
  { lock: 'keypad', x: 810, y: 104 },
  { lock: 'dial', x: 872, y: 112 },
];
// v3: every lock ~15% wider than v2, arranged as a triangle on the door
// (keypad high centre, padlock and dial low left/right) so the three
// mechanisms read at thumbnail size without overlapping each other.
export const LOCK_SPOTS = {
  padlock: { x: 700, y: 392, w: 97, h: 118 },
  keypad: { x: 771, y: 262, w: 78, h: 124 },
  dial: { x: 828, y: 392, w: 92, h: 118 },
};

// Clickable things in the room, back-to-front. Labels double as tooltips.
export const HOTSPOTS = [
  { id: 'bookshelf', x: 30, y: 138, w: 212, h: 408, label: 'Bookshelf — three books glow faintly' },
  { id: 'clock', x: 292, y: 140, w: 136, h: 170, label: 'Grandfather clock — stopped' },
  { id: 'painting', x: 486, y: 140, w: 172, h: 176, label: 'Painting with a pinned note' },
  { id: 'vent', x: 946, y: 158, w: 72, h: 62, label: 'Vent — screwed shut' },
  { id: 'window', x: 1052, y: 118, w: 196, h: 262, label: 'Window — full moon outside' },
  { id: 'drawer', x: 322, y: 536, w: 196, h: 62, label: 'Desk drawer' },
  { id: 'lamp', x: 512, y: 408, w: 76, h: 96, label: 'Oil lamp' },
  { id: 'desk', x: 300, y: 452, w: 286, h: 168, label: 'Clockmaker\u2019s desk' },
  { id: 'safe', x: 954, y: 436, w: 152, h: 168, label: 'Iron safe' },
  { id: 'plant', x: 1116, y: 420, w: 132, h: 196, label: 'Potted plant — soil looks disturbed' },
  { id: 'padlock', x: 698, y: 390, w: 101, h: 122, label: 'Brass padlock' },
  { id: 'keypad', x: 769, y: 260, w: 82, h: 128, label: 'Keypad lock — 4 digits' },
  { id: 'dial', x: 826, y: 390, w: 96, h: 122, label: 'Symbol dial lock' },
  { id: 'door', x: 694, y: 132, w: 232, h: 392, label: 'The vault door — three locks' },
];

export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

export function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
