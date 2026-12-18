// Cinder & Clover — every tuning number and colour in one place.
// The table is a fixed 1280x800 logical area; the renderer letterboxes it
// into the window, so no rule or layout depends on the screen size.

export const FIELD = { width: 1280, height: 800 };

export const RULES = {
  startLife: 24,
  openingHand: 4,
  deckSize: 24,
  boardLimit: 5,
  handLimit: 7,
  emberStart: 3, // first turn's ember; grows by 1 each of your turns
  emberCap: 8,
  fatigueDamage: 2, // life lost per card you cannot draw
};

export const SUITS = {
  ember: { name: 'Ember', role: 'damage', color: '#e86a3a', deep: '#7a2d16', pale: '#f7c9a8' },
  oak: { name: 'Oak', role: 'tough creatures', color: '#7fa653', deep: '#33501f', pale: '#d7e6bd' },
  thorn: { name: 'Thorn', role: 'tricks', color: '#b0527d', deep: '#57203c', pale: '#efc3d6' },
  star: { name: 'Star', role: 'draw & heal', color: '#5b7fc4', deep: '#27355e', pale: '#c9d6f2' },
};

export const PALETTE = {
  night: '#191426',
  dusk: '#2c2140',
  moss: '#31452e',
  mossLight: '#47663f',
  stone: '#5c5a63',
  stoneDark: '#3c3a44',
  parchment: '#f3e5c3',
  parchmentDim: '#d9c69a',
  ink: '#2b2118',
  gold: '#f2c14e',
  goldDeep: '#a8741a',
  ember: '#ff9a3c',
  life: '#d64550',
  lifeDeep: '#7e1f2b',
  text: '#f7efdc',
  muted: '#c9bfa8',
  panel: 'rgba(24,18,36,0.82)',
  panelEdge: 'rgba(242,193,78,0.55)',
  glow: '#ffe27a',
  good: '#9be15d',
  bad: '#ff7a6b',
};

export const FONT = '"Avenir Next", "Segoe UI", system-ui, -apple-system, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

/** Where the best result is kept between visits (this browser only). */
export const BEST_KEY = 'cinder-and-clover.best';
