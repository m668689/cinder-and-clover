// The rules of Cinder & Clover as pure logic: no DOM, no canvas, no clock.
// The browser UI, the Node logic test and ?selftest=1 all drive this same
// code, so a seed plays out identically everywhere.
//
// Sides: 0 = you, 1 = the Bramble Witch. A turn is: ember grows by 1
// (cap 8) and refills, draw a card, play cards paying ember, ready
// creatures attack. Combat damage is simultaneous. Running out of deck
// costs 2 life per missing draw (fatigue), so every game ends.

import { RULES } from './config.js';
import { CARDS, DECK_LIST } from './cards.js';
import { createRandom, shuffled } from './random.js';

export const YOU = 0;
export const WITCH = 1;
export const SIDE_NAMES = ['You', 'Bramble Witch'];

let nextUid = 1;

function makePlayer(deckIds) {
  return {
    life: RULES.startLife,
    deck: deckIds.slice(), // top of deck is the END of the array
    hand: [],
    board: [],
    discard: 0,
    ember: 0,
    maxEmber: RULES.emberStart - 1, // first startTurn grows it to emberStart
    fatigue: 0,
  };
}

export function createGame(seed) {
  nextUid = 1; // uids restart with the game: same seed, same everything
  const random = createRandom(seed);
  const state = {
    seed,
    random,
    players: [
      makePlayer(shuffled(DECK_LIST, random)),
      makePlayer(shuffled(DECK_LIST, random)),
    ],
    active: YOU,
    turn: 1, // round number; increments when play returns to you
    winner: null,
    log: [],
    events: [], // transient cues for the UI (floaters, sounds); Node ignores them
    lastAction: '',
  };
  for (let i = 0; i < RULES.openingHand; i += 1) {
    drawCard(state, YOU, true);
    drawCard(state, WITCH, true);
  }
  startTurn(state, YOU);
  log(state, 'The Bramble Witch deals. Your move.');
  return state;
}

export function log(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
  state.lastAction = text;
}

function emit(state, event) {
  state.events.push(event);
}

export function drawCard(state, side, opening = false) {
  const p = state.players[side];
  if (p.deck.length === 0) {
    p.fatigue += 1;
    p.life -= RULES.fatigueDamage;
    log(state, `${SIDE_NAMES[side]}: deck empty — fatigue, -${RULES.fatigueDamage} life.`);
    emit(state, { type: 'fatigue', side, amount: RULES.fatigueDamage });
    checkWinner(state);
    return null;
  }
  const id = p.deck.pop();
  if (p.hand.length >= RULES.handLimit) {
    p.discard += 1;
    log(state, `${SIDE_NAMES[side]}: hand full, ${CARDS[id].name} discarded.`);
    return null;
  }
  p.hand.push(id);
  if (!opening) emit(state, { type: 'draw', side });
  return id;
}

export function startTurn(state, side) {
  const p = state.players[side];
  state.active = side;
  p.maxEmber = Math.min(RULES.emberCap, p.maxEmber + 1);
  p.ember = p.maxEmber;
  for (const c of p.board) c.ready = true;
  drawCard(state, side);
}

export function endTurn(state) {
  if (state.winner !== null) return false;
  const next = state.active === YOU ? WITCH : YOU;
  if (next === YOU) state.turn += 1;
  log(state, next === YOU ? `— Turn ${state.turn}: your move —` : '— The Witch stirs —');
  startTurn(state, next);
  emit(state, { type: 'turn', side: next });
  return true;
}

function checkWinner(state) {
  if (state.winner !== null) return;
  const [you, witch] = state.players;
  if (witch.life <= 0 && you.life > 0) state.winner = YOU;
  else if (you.life <= 0 && witch.life > 0) state.winner = WITCH;
  else if (you.life <= 0 && witch.life <= 0) state.winner = WITCH; // mutual ruin favours the Witch
  if (state.winner !== null) {
    log(state, state.winner === YOU ? 'The Witch\'s lantern gutters out. You win!' : 'The brambles close over the table. The Witch wins.');
    emit(state, { type: 'end', winner: state.winner });
  }
}

function sweepDeaths(state) {
  for (let side = 0; side < 2; side += 1) {
    const p = state.players[side];
    const dead = p.board.filter((c) => c.health <= 0);
    if (dead.length === 0) continue;
    p.board = p.board.filter((c) => c.health > 0);
    for (const c of dead) {
      p.discard += 1;
      log(state, `${CARDS[c.cardId].name} withers away.`);
      emit(state, { type: 'death', side, uid: c.uid, cardId: c.cardId });
    }
  }
}

/** Put a creature straight onto a board (screenshot staging and tests). */
export function spawnCreature(state, side, cardId, overrides = {}) {
  const card = CARDS[cardId];
  const creature = {
    uid: nextUid++,
    cardId,
    attack: overrides.attack ?? card.attack,
    health: overrides.health ?? card.health,
    maxHealth: overrides.maxHealth ?? card.health,
    keywords: (overrides.keywords ?? card.keywords).slice(),
    ready: overrides.ready ?? true,
    justPlayed: false,
  };
  state.players[side].board.push(creature);
  return creature;
}

export function findCreature(state, uid) {
  for (let side = 0; side < 2; side += 1) {
    const c = state.players[side].board.find((x) => x.uid === uid);
    if (c) return { creature: c, side };
  }
  return null;
}

/** Legal attack targets for a ready creature: Guard creatures block all else. */
export function legalAttackTargets(state, side) {
  const foe = state.players[1 - side];
  const guards = foe.board.filter((c) => c.keywords.includes('Guard'));
  if (guards.length > 0) return guards.map((c) => ({ kind: 'creature', uid: c.uid }));
  return [
    ...foe.board.map((c) => ({ kind: 'creature', uid: c.uid })),
    { kind: 'hero', side: 1 - side },
  ];
}

export function canPlay(state, side, handIndex) {
  if (state.winner !== null || state.active !== side) return false;
  const p = state.players[side];
  const id = p.hand[handIndex];
  if (!id) return false;
  const card = CARDS[id];
  if (card.cost > p.ember) return false;
  if (card.type === 'creature' && p.board.length >= RULES.boardLimit) return false;
  if (card.type === 'spell' && card.target === 'friendly' && p.board.length === 0) return false;
  return true;
}

/**
 * Play hand[handIndex] for `side`. Target (spells only):
 *   { kind: 'creature', uid } | { kind: 'hero', side } | null.
 * Returns true when the play was legal and applied.
 */
export function playCard(state, side, handIndex, target = null) {
  if (!canPlay(state, side, handIndex)) return false;
  const p = state.players[side];
  const foe = state.players[1 - side];
  const card = CARDS[p.hand[handIndex]];

  // Validate the target before paying anything.
  let targetCreature = null;
  if (card.type === 'spell' && card.target !== 'none') {
    if (!target) return false;
    if (target.kind === 'creature') {
      const found = findCreature(state, target.uid);
      if (!found) return false;
      if (card.target === 'friendly' && found.side !== side) return false;
      targetCreature = found.creature;
    } else if (target.kind === 'hero') {
      if (card.target !== 'any') return false;
    } else return false;
  }

  p.hand.splice(handIndex, 1);
  p.ember -= card.cost;
  emit(state, { type: 'play', side, cardId: card.id });

  if (card.type === 'creature') {
    const creature = {
      uid: nextUid++,
      cardId: card.id,
      attack: card.attack,
      health: card.health,
      maxHealth: card.health,
      keywords: card.keywords.slice(),
      ready: card.keywords.includes('Swift'),
      justPlayed: true,
    };
    p.board.push(creature);
    log(state, `${SIDE_NAMES[side]} plays ${card.name} (${card.attack}/${card.health}).`);
    if (card.onPlay === 'heal2') {
      p.life = Math.min(RULES.startLife, p.life + 2);
      log(state, `${card.name} mends ${SIDE_NAMES[side]} for 2.`);
      emit(state, { type: 'heal', side, amount: 2 });
    } else if (card.onPlay === 'draw1') {
      drawCard(state, side);
      log(state, `${card.name} flutters up a card.`);
    }
    return true;
  }

  // Spells go to the discard pile once resolved.
  p.discard += 1;
  if (card.damage) {
    if (target.kind === 'hero') {
      state.players[target.side].life -= card.damage;
      log(state, `${SIDE_NAMES[side]} casts ${card.name}: ${card.damage} to ${SIDE_NAMES[target.side]}.`);
      emit(state, { type: 'damage', side: target.side, amount: card.damage, hero: true });
    } else {
      targetCreature.health -= card.damage;
      log(state, `${SIDE_NAMES[side]} casts ${card.name}: ${card.damage} to ${CARDS[targetCreature.cardId].name}.`);
      emit(state, { type: 'damage', uid: targetCreature.uid, amount: card.damage });
    }
  } else if (card.effect === 'heal') {
    p.life = Math.min(RULES.startLife, p.life + card.amount);
    log(state, `${SIDE_NAMES[side]} casts ${card.name}: heal ${card.amount}.`);
    emit(state, { type: 'heal', side, amount: card.amount });
  } else if (card.effect === 'draw') {
    log(state, `${SIDE_NAMES[side]} casts ${card.name}: draw ${card.amount}.`);
    for (let i = 0; i < card.amount; i += 1) drawCard(state, side);
  } else if (card.effect === 'buff') {
    targetCreature.attack += 2;
    targetCreature.health += 2;
    targetCreature.maxHealth += 2;
    if (!targetCreature.keywords.includes('Thorns')) targetCreature.keywords.push('Thorns');
    log(state, `${SIDE_NAMES[side]} casts ${card.name} on ${CARDS[targetCreature.cardId].name}: +2/+2, Thorns.`);
    emit(state, { type: 'buff', uid: targetCreature.uid });
  } else if (card.effect === 'clear') {
    const count = p.board.length + foe.board.length;
    log(state, `${SIDE_NAMES[side]} casts ${card.name}: ${count} creature${count === 1 ? '' : 's'} burn.`);
    for (const c of [...p.board, ...foe.board]) c.health = 0;
    emit(state, { type: 'clear', side });
  }
  sweepDeaths(state);
  checkWinner(state);
  return true;
}

/**
 * Attack with creature `attackerUid` (must belong to the active side and be
 * ready) at a creature or the enemy hero. Combat damage is simultaneous;
 * Thorns deals 1 extra back. Returns true when legal and applied.
 */
export function attack(state, side, attackerUid, target) {
  if (state.winner !== null || state.active !== side) return false;
  const found = findCreature(state, attackerUid);
  if (!found || found.side !== side) return false;
  const attacker = found.creature;
  if (!attacker.ready || attacker.attack <= 0) return false;
  const legal = legalAttackTargets(state, side);
  const ok = legal.some((t) => t.kind === target.kind
    && (t.kind === 'hero' ? t.side === target.side : t.uid === target.uid));
  if (!ok) return false;

  attacker.ready = false;
  const aName = CARDS[attacker.cardId].name;
  if (target.kind === 'hero') {
    state.players[target.side].life -= attacker.attack;
    log(state, `${aName} strikes ${SIDE_NAMES[target.side]} for ${attacker.attack}.`);
    emit(state, { type: 'damage', side: target.side, amount: attacker.attack, hero: true, attackerUid });
  } else {
    const defender = findCreature(state, target.uid).creature;
    const dName = CARDS[defender.cardId].name;
    defender.health -= attacker.attack;
    attacker.health -= defender.attack;
    let extra = '';
    if (defender.keywords.includes('Thorns')) {
      attacker.health -= 1;
      extra = ' Thorns bite back for 1.';
    }
    log(state, `${aName} (${attacker.attack}) clashes with ${dName} (${defender.attack}).${extra}`);
    emit(state, { type: 'clash', attackerUid, defenderUid: defender.uid, amount: attacker.attack, back: defender.attack });
  }
  sweepDeaths(state);
  checkWinner(state);
  return true;
}

// ---------------------------------------------------------------------------
// The duelist brain. One step at a time so the UI can show the Witch thinking
// in visible beats; aiTakeTurn loops the same steps for Node/selftest.
// Priorities: lethal/removal spells, heal when low, draw, buff, biggest
// affordable creature, Wildfire only when behind; then attacks — Guard
// first, favourable trades, otherwise face. Seeded tie-breaks.
// ---------------------------------------------------------------------------

function pickBest(state, options) {
  // options: [{score, ...}] — highest score wins, seeded jitter breaks ties.
  let best = null;
  let bestScore = -Infinity;
  for (const opt of options) {
    const score = opt.score + state.random() * 0.9;
    if (score > bestScore) { bestScore = score; best = opt; }
  }
  return best;
}

export function aiNextStep(state, side) {
  if (state.winner !== null || state.active !== side) return null;
  const p = state.players[side];
  const foe = state.players[1 - side];
  const plays = [];

  p.hand.forEach((id, index) => {
    if (!canPlay(state, side, index)) return;
    const card = CARDS[id];
    if (card.type === 'creature') {
      let score = 10 + card.cost * 2 + card.attack + card.health * 0.6;
      if (card.keywords.includes('Guard')) score += 2;
      if (card.keywords.includes('Swift')) score += 1.5;
      if (card.onPlay === 'heal2' && p.life <= 14) score += 4;
      if (card.onPlay === 'draw1') score += 2;
      plays.push({ kind: 'play', handIndex: index, target: null, score });
    } else if (card.damage) {
      // Removal on the biggest threat it can kill; face only for lethal.
      for (const c of foe.board) {
        if (c.health <= card.damage) {
          plays.push({
            kind: 'play', handIndex: index,
            target: { kind: 'creature', uid: c.uid },
            score: 16 + c.attack * 2 + (c.keywords.includes('Guard') ? 4 : 0),
          });
        }
      }
      if (foe.life <= card.damage) {
        plays.push({ kind: 'play', handIndex: index, target: { kind: 'hero', side: 1 - side }, score: 100 });
      } else if (foe.board.length === 0 && p.hand.length > 4) {
        plays.push({ kind: 'play', handIndex: index, target: { kind: 'hero', side: 1 - side }, score: 4 });
      }
    } else if (card.effect === 'heal') {
      if (p.life <= 13) plays.push({ kind: 'play', handIndex: index, target: null, score: 18 });
    } else if (card.effect === 'draw') {
      plays.push({ kind: 'play', handIndex: index, target: null, score: p.hand.length <= 3 ? 15 : 8 });
    } else if (card.effect === 'buff') {
      const ready = p.board.filter((c) => c.ready);
      const pool = ready.length ? ready : p.board;
      const biggest = pool.slice().sort((a, b) => b.attack - a.attack)[0];
      if (biggest) {
        plays.push({
          kind: 'play', handIndex: index,
          target: { kind: 'creature', uid: biggest.uid },
          score: ready.length ? 17 : 9,
        });
      }
    } else if (card.effect === 'clear') {
      if (foe.board.length >= 3 && foe.board.length > p.board.length + 1) {
        plays.push({ kind: 'play', handIndex: index, target: null, score: 20 });
      }
    }
  });

  // Play cards while anything worthwhile is affordable; hold cheap removal
  // only when nothing threatens (score floor keeps the hand moving).
  const bestPlay = pickBest(state, plays.filter((x) => x.score >= 6));
  if (bestPlay) return bestPlay;

  // Attacks.
  const attackers = p.board.filter((c) => c.ready && c.attack > 0);
  if (attackers.length === 0) return null;
  const attacker = attackers.slice().sort((a, b) => b.attack - a.attack)[0];
  const targets = legalAttackTargets(state, side);
  const guardTargets = targets.filter((t) => t.kind === 'creature'
    && findCreature(state, t.uid).creature.keywords.includes('Guard'));
  if (guardTargets.length > 0) {
    const killable = guardTargets
      .map((t) => findCreature(state, t.uid).creature)
      .sort((a, b) => a.health - b.health)[0];
    return { kind: 'attack', attackerUid: attacker.uid, target: { kind: 'creature', uid: killable.uid } };
  }
  const faceLethal = foe.life <= attacker.attack;
  if (faceLethal) {
    return { kind: 'attack', attackerUid: attacker.uid, target: { kind: 'hero', side: 1 - side } };
  }
  // Favourable trade: kill a defender and survive (counting Thorns), or
  // remove a big attacker even at the cost of a small creature.
  const trades = foe.board
    .filter((d) => d.health <= attacker.attack
      && (attacker.health > d.attack + (d.keywords.includes('Thorns') ? 1 : 0)
        || (d.attack >= 4 && attacker.attack <= 2)))
    .sort((a, b) => b.attack - a.attack);
  if (trades.length > 0 && foe.life > 8) {
    return { kind: 'attack', attackerUid: attacker.uid, target: { kind: 'creature', uid: trades[0].uid } };
  }
  return { kind: 'attack', attackerUid: attacker.uid, target: { kind: 'hero', side: 1 - side } };
}

export function applyAiStep(state, side, step) {
  if (!step) return false;
  if (step.kind === 'play') return playCard(state, side, step.handIndex, step.target);
  return attack(state, side, step.attackerUid, step.target);
}

/** Play a whole turn for `side` (cards, attacks), then end it. */
export function aiTakeTurn(state, side) {
  let guard = 0;
  while (state.winner === null && guard < 60) {
    guard += 1;
    const step = aiNextStep(state, side);
    if (!step) break;
    if (!applyAiStep(state, side, step)) break; // never loop on an illegal step
  }
  if (state.winner === null) endTurn(state);
}

/** Auto-play a full game (both sides use the same brain). For tests/selftest. */
export function autoPlayGame(seed, maxRounds = 60) {
  const state = createGame(seed);
  let guard = 0;
  while (state.winner === null && state.turn <= maxRounds && guard < 400) {
    guard += 1;
    aiTakeTurn(state, state.active);
  }
  return state;
}

export function gameSummary(state) {
  return {
    winner: state.winner,
    turns: state.turn,
    lifeYou: state.players[YOU].life,
    lifeWitch: state.players[WITCH].life,
  };
}
