// The Lighthouse Letter: shared constants for the game.
// One place for the canvas size, the palette, the ground line and the
// hotspot rectangles, so the world, the renderer and the input agree.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

// The shore the characters stand and walk on.
export const GROUND_Y = 560;

// Layout of the lower panels (drawn over the scene, classic adventure style).
export const DIALOGUE_Y = 604;
export const DIALOGUE_HEIGHT = 96;
export const INVENTORY_Y = 704;
export const INVENTORY_HEIGHT = 96;

// How fast Wren walks, in logical pixels per second.
export const WALK_SPEED = 280;

// The dusk palette of Grey Gull island.
export const PALETTE = {
  skyTop: '#232c52',
  skyMid: '#6e4a68',
  skyLow: '#e8915a',
  seaDeep: '#1d3a44',
  seaLight: '#3f6b74',
  rockDark: '#332e3a',
  rockLight: '#4c4356',
  sand: '#8a6f52',
  towerWhite: '#f2ead8',
  towerRed: '#b8452f',
  doorWood: '#5d3a24',
  doorWoodLight: '#7a4e2e',
  brass: '#d9a441',
  cloakRed: '#c23b2e',
  cloakDark: '#8e2a20',
  catOrange: '#d98a3d',
  catDark: '#a8662a',
  panelDark: 'rgba(16, 14, 26, 0.88)',
  panelEdge: '#d9a441',
  textCream: '#f6ead2',
  textMuted: '#c9b896',
};

// Every clickable thing in the scene: its label, its rectangle on the
// canvas, and the x Wren walks to before she uses it.
export const HOTSPOTS = [
  {
    id: 'rowboat',
    label: 'Old rowboat',
    hint: 'Beached and barnacled, but its fishing rod looks sound.',
    x: 92, y: 428, width: 250, height: 128,
    standX: 216,
  },
  {
    id: 'tidepool',
    label: 'Tide pool',
    hint: 'Something silver flashes under the water.',
    x: 420, y: 478, width: 230, height: 104,
    standX: 668,
  },
  {
    id: 'cat',
    label: 'Moss the cat',
    hint: 'The lighthouse cat, sitting on her crate like a small queen.',
    x: 742, y: 462, width: 128, height: 110,
    standX: 706,
  },
  {
    id: 'door',
    label: 'Lighthouse door',
    hint: 'A round-topped door of salt-worn oak, locked tight.',
    x: 898, y: 356, width: 118, height: 204,
    standX: 940,
  },
];

// The things Wren can carry, in the order they appear in the pack.
export const ITEMS = {
  letter: {
    id: 'letter',
    name: 'Sealed letter',
    blurb: 'A sealed letter for Maren, keeper of the Grey Gull light. It has waited three tides already.',
  },
  rod: {
    id: 'rod',
    name: 'Fishing rod',
    blurb: 'An old rod from the rowboat, still sturdy. The line is knotted but true.',
  },
  fish: {
    id: 'fish',
    name: 'Silver sand-eel',
    blurb: 'A silvery sand-eel, still wriggling. Moss will smell this from the far rocks.',
  },
  key: {
    id: 'key',
    name: 'Brass key',
    blurb: 'A heavy brass key, warm from where Moss sat on it. It fits the lighthouse door.',
  },
};

// The objective line shown at the top of the screen, by story beat.
export const OBJECTIVES = {
  start: 'Deliver the letter to Maren — but the lighthouse door is locked.',
  rod: 'The door needs a brass key. Moss the cat keeps looking at the tide pool…',
  fish: 'Moss wants that fish. Give it to her and see what she does.',
  key: 'The brass key! Unlock the lighthouse door.',
  done: 'Letter delivered. The Grey Gull light is lit again.',
};
