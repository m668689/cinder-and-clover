// The card pool: every name, number and line of rules text is original to
// Cinder & Clover. Four suits — Ember (damage), Oak (tough creatures),
// Thorn (tricks), Star (draw & heal). Both duelists draw from the same
// 24-card deck list; only the seeded shuffle and the opening hands differ.
//
// Keywords:
//   Guard  — enemy creatures must attack this one before any other target.
//   Swift  — may attack the turn it is played.
//   Thorns — deals 1 extra damage back in combat.
// "On play" effects (onPlay) fire when the creature enters the table.

export const CARDS = {
  'cinder-imp': {
    id: 'cinder-imp', name: 'Cinder Imp', suit: 'ember', type: 'creature',
    cost: 1, attack: 2, health: 1, keywords: ['Swift'],
    text: 'Swift. A spark with opinions.',
  },
  'ember-hound': {
    id: 'ember-hound', name: 'Ember Hound', suit: 'ember', type: 'creature',
    cost: 2, attack: 3, health: 2, keywords: [],
    text: 'It fetches firewood. Lit.',
  },
  'cinder-roc': {
    id: 'cinder-roc', name: 'Cinder Roc', suit: 'ember', type: 'creature',
    cost: 4, attack: 4, health: 3, keywords: ['Swift'],
    text: 'Swift. Dusk arrives on wings.',
  },
  sparkfall: {
    id: 'sparkfall', name: 'Sparkfall', suit: 'ember', type: 'spell',
    cost: 1, target: 'any', damage: 2,
    text: 'Deal 2 damage to a creature or duelist.',
  },
  'wildfire-bloom': {
    id: 'wildfire-bloom', name: 'Wildfire Bloom', suit: 'ember', type: 'spell',
    cost: 6, target: 'none', effect: 'clear',
    text: 'Destroy ALL creatures. The garden regrows.',
  },
  'moss-sprite': {
    id: 'moss-sprite', name: 'Moss Sprite', suit: 'oak', type: 'creature',
    cost: 1, attack: 1, health: 3, keywords: [],
    text: 'Small, soft, stubbornly alive.',
  },
  'clover-keeper': {
    id: 'clover-keeper', name: 'Clover Keeper', suit: 'oak', type: 'creature',
    cost: 2, attack: 2, health: 3, keywords: [], onPlay: 'heal2',
    text: 'When played, heal your duelist for 2.',
  },
  'oak-sentinel': {
    id: 'oak-sentinel', name: 'Oak Sentinel', suit: 'oak', type: 'creature',
    cost: 3, attack: 2, health: 5, keywords: ['Guard'],
    text: 'Guard. It stood here first.',
  },
  'ancient-oakheart': {
    id: 'ancient-oakheart', name: 'Ancient Oakheart', suit: 'oak', type: 'creature',
    cost: 6, attack: 5, health: 7, keywords: ['Guard'],
    text: 'Guard. The oldest seat at the table.',
  },
  'thorn-pixie': {
    id: 'thorn-pixie', name: 'Thorn Pixie', suit: 'thorn', type: 'creature',
    cost: 2, attack: 2, health: 2, keywords: ['Thorns'],
    text: 'Thorns. Hug at your own risk.',
  },
  'briar-witchling': {
    id: 'briar-witchling', name: 'Briar Witchling', suit: 'thorn', type: 'creature',
    cost: 3, attack: 3, health: 3, keywords: ['Thorns'],
    text: 'Thorns. Her favourite pupil.',
  },
  'nightshade-cat': {
    id: 'nightshade-cat', name: 'Nightshade Cat', suit: 'thorn', type: 'creature',
    cost: 3, attack: 4, health: 2, keywords: ['Swift'],
    text: 'Swift. Nine lives, all borrowed.',
  },
  'thornmail-charm': {
    id: 'thornmail-charm', name: 'Thornmail Charm', suit: 'thorn', type: 'spell',
    cost: 2, target: 'friendly', effect: 'buff',
    text: 'Give a friendly creature +2/+2 and Thorns.',
  },
  'star-moth': {
    id: 'star-moth', name: 'Star Moth', suit: 'star', type: 'creature',
    cost: 2, attack: 2, health: 2, keywords: [], onPlay: 'draw1',
    text: 'When played, draw a card.',
  },
  'moon-hare': {
    id: 'moon-hare', name: 'Moon Hare', suit: 'star', type: 'creature',
    cost: 3, attack: 3, health: 4, keywords: [],
    text: 'It races the moon and usually wins.',
  },
  'comet-stag': {
    id: 'comet-stag', name: 'Comet Stag', suit: 'star', type: 'creature',
    cost: 5, attack: 5, health: 4, keywords: ['Swift'],
    text: 'Swift. A wish with antlers.',
  },
  'starlight-mend': {
    id: 'starlight-mend', name: 'Starlight Mend', suit: 'star', type: 'spell',
    cost: 2, target: 'none', effect: 'heal', amount: 5,
    text: 'Heal your duelist for 5.',
  },
  'clover-draw': {
    id: 'clover-draw', name: 'Four-Leaf Draw', suit: 'star', type: 'spell',
    cost: 2, target: 'none', effect: 'draw', amount: 2,
    text: 'Draw 2 cards. Luck favours the gardener.',
  },
};

/** The shared 24-card deck list (both sides). */
export const DECK_LIST = [
  'cinder-imp', 'cinder-imp',
  'ember-hound', 'ember-hound',
  'sparkfall', 'sparkfall',
  'moss-sprite', 'moss-sprite',
  'clover-keeper',
  'oak-sentinel', 'oak-sentinel',
  'thorn-pixie', 'thorn-pixie',
  'briar-witchling',
  'nightshade-cat',
  'star-moth',
  'moon-hare',
  'starlight-mend',
  'clover-draw',
  'thornmail-charm',
  'cinder-roc',
  'comet-stag',
  'ancient-oakheart',
  'wildfire-bloom',
];

export function cardById(id) {
  return CARDS[id];
}
