// Deterministic screenshot staging (?shot=battle|title|win|loss&seed=7).
// Every shot is a real game state reached by playing the seeded game with
// the same AI brain Node tests use — nothing is hand-staged, so deck +
// discard + hand + board always sums to the 24-card deck on each side.
// Battle is the start of your turn 4 in seed 4394 (boards 3v4, five-card
// hand with Sparkfall selected, life 17 vs 10, ember a full 6/6); title
// is a real fresh deal, and win/loss are real finished games (win: seed
// 7; loss: seed 28, found in the 40-seed run) — the boards, hands, piles,
// life totals and log are whatever the game left.

import { aiTakeTurn, autoPlayGame, createGame, YOU } from './world.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function baseUi(screen) {
  return {
    screen,
    selectedHand: null,
    selectedAttackerUid: null,
    hoverHand: null,
    floaters: [],
    banner: null,
    hint: '',
    best: '',
  };
}

/**
 * The cover: a real mid-duel moment — play the seeded game (both sides on
 * the AI brain) up to the start of your turn 4, then select Sparkfall so
 * every legal target glows. Seed 4394 at that point: boards 3v4, your
 * five-card hand is Cinder Imp / Ember Hound / Thorn Pixie / Sparkfall /
 * Moon Hare, life 17 vs 10, ember 6/6 (just refilled) vs her spent 0/5,
 * counts you 15+1+5+3 and Witch 17+0+3+4 — 24 a side, as dealt.
 */
function stageBattle(seed) {
  const state = createGame(seed);
  let guard = 0;
  while (state.winner === null && guard < 40
    && !(state.active === YOU && state.turn >= 4)) {
    guard += 1;
    aiTakeTurn(state, state.active);
  }
  state.events = [];

  const ui = baseUi(SCREEN_PLAY);
  const you = state.players[YOU];
  const spark = you.hand.indexOf('sparkfall');
  const charm = you.hand.indexOf('thornmail-charm');
  if (spark >= 0) {
    ui.selectedHand = spark; // every creature + both duelists glow
    ui.hint = 'Sparkfall selected — click any glowing creature, or a duelist, to deal 2 damage.';
  } else if (charm >= 0 && you.board.length > 0) {
    ui.selectedHand = charm;
    ui.hint = 'Thornmail Charm selected — click one of your glowing creatures for +2/+2 and Thorns.';
  } else {
    const ready = you.board.find((c) => c.ready && c.attack > 0);
    if (ready) ui.selectedAttackerUid = ready.uid;
    ui.hint = 'Your move: play cards from hand, click a gold-outlined ready creature to attack, then End Turn.';
  }
  return { state, ui };
}

/** Title over a real fresh deal: opening hands, full life, empty boards. */
function stageTitle(seed) {
  const state = createGame(seed);
  state.events = [];
  const ui = baseUi(SCREEN_TITLE);
  ui.best = 'Best: won in 9 turns with 9 life to spare';
  return { state, ui };
}

/**
 * Win/loss over the real final board of a finished seeded game.
 * Win uses the requested seed (7: won in 9 turns, 9 life, boards 4v4,
 * both hands empty). Loss uses seed 28 from the 40-seed AI run (lost in
 * 11 turns, 0 vs 2 life, boards 3v5) unless another seed is requested.
 */
function stageEnd(seed, won) {
  const state = autoPlayGame(won ? seed : (seed === 7 ? 28 : seed));
  state.events = [];
  const ui = baseUi(SCREEN_END);
  ui.hint = 'The duel is decided.';
  ui.best = 'Best: won in 9 turns with 9 life to spare';
  return { state, ui };
}

export function stageShot(name, seed) {
  if (name === 'title') return stageTitle(seed);
  if (name === 'win') return stageEnd(seed, true);
  if (name === 'loss') return stageEnd(seed, false);
  return stageBattle(seed); // 'battle' is the cover
}
