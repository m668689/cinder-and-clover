// Boot and the one loop. Screens: title, play, end. The Witch takes her
// turn in visible steps (one AI action every ~0.7 s) so the player can
// follow the combat log; ?selftest=1 auto-plays a whole game instantly
// with the same rules code Node tests, and ?shot=… stages screenshots.

import { BEST_KEY, PALETTE } from './config.js';
import { CARDS } from './cards.js';
import {
  aiNextStep, applyAiStep, attack, autoPlayGame, canPlay, createGame,
  endTurn, gameSummary, legalAttackTargets, playCard, YOU, WITCH,
} from './world.js';
import { createRenderer, END_AGAIN, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, TITLE_START } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import {
  boardCardRect, boardZoneRect, END_TURN, handCardRect, inCircle, inRect,
  WITCH_PORTRAIT, YOU_PORTRAIT,
} from './layout.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function bestText(best) {
  return best ? `Best: won in ${best.turns} turns with ${best.life} life to spare` : '';
}

function fixCanvasForShot() {
  // Screenshots must render at exactly 1280x800, scale 1. Without this the
  // canvas keeps its 300x150 default backing (the resize handler lives in
  // runGame) and the browser CSS-upscales it ~4.3x — a blurry shot with
  // dark side bars from the letterbox.
  canvas.width = 1280;
  canvas.height = 800;
  canvas.style.width = '1280px';
  canvas.style.height = '800px';
}

function runShot(name) {
  fixCanvasForShot();
  const { state, ui } = stageShot(name, seed);
  let painted = 0;
  function paint() {
    renderer.draw(state, ui, 1000);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runSelftest() {
  fixCanvasForShot();
  const state = autoPlayGame(seed);
  const s = gameSummary(state);
  const ui = {
    screen: SCREEN_END, selectedHand: null, selectedAttackerUid: null,
    hoverHand: null, floaters: [], banner: null, hint: '', best: '',
  };
  const verdict = s.winner === YOU || s.winner === WITCH ? 'PASS' : 'FAIL';
  const line = `SELFTEST ${verdict} winner=${s.winner === YOU ? 'you' : 'witch'} turns=${s.turns} life=${s.lifeYou} witch=${s.lifeWitch}`;
  document.title = line;
  status.textContent = line;
  let painted = 0;
  function paint() {
    renderer.draw(state, ui, 1000);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let state = createGame(seed);
  let best = readBest();
  const ui = {
    screen: SCREEN_TITLE,
    selectedHand: null,
    selectedAttackerUid: null,
    hoverHand: null,
    floaters: [],
    banner: null,
    hint: '',
    best: bestText(best),
  };
  let bannerUntil = 0;
  let aiNextAt = 0;
  let pendingEndAt = 0;
  let lastFrame = performance.now();

  function announce(text) { status.textContent = text; }

  function showBanner(text, now) {
    ui.banner = text;
    bannerUntil = now + 1500;
  }

  function clearSelection() {
    ui.selectedHand = null;
    ui.selectedAttackerUid = null;
  }

  function updateHint() {
    if (ui.screen !== SCREEN_PLAY) { ui.hint = ''; return; }
    if (state.winner !== null) { ui.hint = 'The duel is decided.'; return; }
    if (state.active === WITCH) { ui.hint = 'The Witch plays her cards — watch the log.'; return; }
    if (ui.selectedAttackerUid != null) {
      ui.hint = 'Attacker chosen — click a glowing enemy creature, or the Witch herself.';
      return;
    }
    if (ui.selectedHand != null) {
      const card = CARDS[state.players[YOU].hand[ui.selectedHand]];
      if (!card) { ui.hint = ''; return; }
      if (card.cost > state.players[YOU].ember) {
        ui.hint = `${card.name} costs ${card.cost} ember — you have ${state.players[YOU].ember}. It glows next turn.`;
      } else if (card.type === 'creature') {
        ui.hint = `${card.name} chosen — click your side of the table (or press Enter) to play it.`;
      } else if (card.target === 'any') {
        ui.hint = `${card.name} chosen — click any glowing creature, or a duelist.`;
      } else if (card.target === 'friendly') {
        ui.hint = `${card.name} chosen — click one of your glowing creatures.`;
      } else {
        ui.hint = `${card.name} chosen — click it again (or press Enter) to cast.`;
      }
      return;
    }
    const ready = state.players[YOU].board.some((c) => c.ready);
    ui.hint = ready
      ? 'Your move: play cards from hand, click a gold-outlined ready creature to attack, then End Turn.'
      : 'Your move: click a hand card to play it, then End Turn when the ember runs low.';
  }

  function boardCentres() {
    const map = new Map();
    for (const side of [YOU, WITCH]) {
      const board = state.players[side].board;
      board.forEach((c, i) => {
        const r = boardCardRect(side, i, board.length);
        map.set(c.uid, { x: r.x + r.w / 2, y: r.y + 40 });
      });
    }
    return map;
  }

  /** Turn rule events into floating numbers and sounds. */
  function consumeEvents(centres) {
    for (const e of state.events) {
      if (e.type === 'damage' && e.hero) {
        const at = e.side === WITCH ? { x: 640, y: 60 } : { x: 108, y: 650 };
        ui.floaters.push({ ...at, text: `-${e.amount}`, color: PALETTE.bad, age: 0 });
        audio.hurt();
      } else if (e.type === 'damage' && e.uid != null) {
        const at = centres.get(e.uid) || { x: 640, y: 260 };
        ui.floaters.push({ ...at, text: `-${e.amount}`, color: PALETTE.bad, age: 0 });
        audio.spell();
      } else if (e.type === 'clash') {
        const at = centres.get(e.defenderUid) || { x: 640, y: 260 };
        ui.floaters.push({ ...at, text: `-${e.amount}`, color: PALETTE.bad, age: 0 });
        const back = centres.get(e.attackerUid);
        if (back && e.back > 0) ui.floaters.push({ ...back, text: `-${e.back}`, color: '#ffb054', age: 0.12 });
        audio.clash();
      } else if (e.type === 'heal') {
        const at = e.side === WITCH ? { x: 640, y: 60 } : { x: 108, y: 650 };
        ui.floaters.push({ ...at, text: `+${e.amount}`, color: PALETTE.good, age: 0 });
        audio.heal();
      } else if (e.type === 'fatigue') {
        const at = e.side === WITCH ? { x: 640, y: 60 } : { x: 108, y: 650 };
        ui.floaters.push({ ...at, text: `fatigue -${e.amount}`, color: PALETTE.bad, age: 0 });
        audio.hurt();
      } else if (e.type === 'play') {
        audio.play();
      } else if (e.type === 'clear') {
        audio.spell();
        ui.floaters.push({ x: 640, y: 340, text: 'WILDFIRE', color: PALETTE.ember, age: 0 });
      } else if (e.type === 'draw' && e.side === YOU) {
        audio.draw();
      }
    }
    state.events = [];
    if (ui.floaters.length > 8) ui.floaters = ui.floaters.slice(-8);
  }

  function afterAction(now) {
    announce(state.lastAction);
    if (state.winner !== null && ui.screen === SCREEN_PLAY) {
      pendingEndAt = now + 1100;
      showBanner(state.winner === YOU ? 'The Witch\'s lantern gutters out!' : 'The brambles close in…', now);
    }
    updateHint();
  }

  function startDuel(newSeed) {
    state = createGame(newSeed);
    clearSelection();
    ui.floaters = [];
    ui.screen = SCREEN_PLAY;
    pendingEndAt = 0;
    showBanner('Your move — ember 3', performance.now());
    announce('Duel started. Your move.');
    updateHint();
  }

  function finishToEndScreen() {
    ui.screen = SCREEN_END;
    clearSelection();
    if (state.winner === YOU) {
      audio.win();
      const record = { turns: state.turn, life: Math.max(0, state.players[YOU].life) };
      if (!best || record.turns < best.turns
        || (record.turns === best.turns && record.life > best.life)) {
        best = record;
        try { window.localStorage.setItem(BEST_KEY, JSON.stringify(best)); } catch { /* private window */ }
      }
    } else {
      audio.loss();
    }
    ui.best = bestText(best);
    announce(state.winner === YOU ? 'You win the duel.' : 'The Witch wins the duel.');
  }

  function doEndTurn(now) {
    if (state.active !== YOU || state.winner !== null) return;
    clearSelection();
    const centres = boardCentres();
    endTurn(state);
    consumeEvents(centres);
    showBanner('The Witch stirs…', now);
    aiNextAt = now + 750;
    afterAction(now);
  }

  function tryPlaySelected(target, now) {
    const centres = boardCentres();
    if (playCard(state, YOU, ui.selectedHand, target)) {
      clearSelection();
      consumeEvents(centres);
      afterAction(now);
      return true;
    }
    audio.invalid();
    return false;
  }

  function tryAttack(target, now) {
    const centres = boardCentres();
    if (attack(state, YOU, ui.selectedAttackerUid, target)) {
      clearSelection();
      consumeEvents(centres);
      afterAction(now);
      return true;
    }
    audio.invalid();
    return false;
  }

  function onClick(x, y) {
    audio.unlock();
    const now = performance.now();
    if (ui.screen === SCREEN_TITLE) {
      if (inRect(x, y, TITLE_START)) { audio.turn(); startDuel(seed); }
      return;
    }
    if (ui.screen === SCREEN_END) {
      if (inRect(x, y, END_AGAIN)) startDuel(Math.floor(Math.random() * 4294967296));
      return;
    }
    if (state.active !== YOU || state.winner !== null) return;

    if (inRect(x, y, END_TURN)) { doEndTurn(now); return; }

    const you = state.players[YOU];
    const witch = state.players[WITCH];

    // Hand cards.
    for (let i = you.hand.length - 1; i >= 0; i -= 1) {
      if (inRect(x, y, handCardRect(i, you.hand.length, ui.selectedHand === i))) {
        const card = CARDS[you.hand[i]];
        if (ui.selectedHand === i) {
          if (card.type === 'creature' || card.target === 'none') tryPlaySelected(null, now);
          else { clearSelection(); updateHint(); }
        } else {
          ui.selectedHand = i;
          ui.selectedAttackerUid = null;
          audio.select();
          updateHint();
        }
        return;
      }
    }

    // The Witch herself.
    if (inCircle(x, y, WITCH_PORTRAIT)) {
      if (ui.selectedAttackerUid != null) tryAttack({ kind: 'hero', side: WITCH }, now);
      else if (ui.selectedHand != null) tryPlaySelected({ kind: 'hero', side: WITCH }, now);
      return;
    }

    // Your own portrait: a legal target for "any" spells (Sparkfall).
    if (inCircle(x, y, YOU_PORTRAIT)) {
      if (ui.selectedHand != null) tryPlaySelected({ kind: 'hero', side: YOU }, now);
      return;
    }

    // Enemy creatures.
    for (let i = 0; i < witch.board.length; i += 1) {
      if (inRect(x, y, boardCardRect(WITCH, i, witch.board.length))) {
        const uid = witch.board[i].uid;
        if (ui.selectedAttackerUid != null) tryAttack({ kind: 'creature', uid }, now);
        else if (ui.selectedHand != null) tryPlaySelected({ kind: 'creature', uid }, now);
        return;
      }
    }

    // Your creatures: buff target, or choose an attacker.
    for (let i = 0; i < you.board.length; i += 1) {
      if (inRect(x, y, boardCardRect(YOU, i, you.board.length))) {
        const creature = you.board[i];
        const card = ui.selectedHand != null ? CARDS[you.hand[ui.selectedHand]] : null;
        if (card && card.type === 'spell' && (card.target === 'friendly' || card.target === 'any')) {
          tryPlaySelected({ kind: 'creature', uid: creature.uid }, now);
        } else if (creature.ready) {
          ui.selectedAttackerUid = ui.selectedAttackerUid === creature.uid ? null : creature.uid;
          ui.selectedHand = null;
          audio.select();
          updateHint();
        } else {
          ui.hint = `${CARDS[creature.cardId].name} cannot attack yet — creatures rest the turn they are played (Swift excepted).`;
          audio.invalid();
        }
        return;
      }
    }

    // Your side of the table: play a selected creature there.
    if (ui.selectedHand != null && inRect(x, y, boardZoneRect(YOU))) {
      const card = CARDS[you.hand[ui.selectedHand]];
      if (card && card.type === 'creature') { tryPlaySelected(null, now); return; }
    }

    clearSelection();
    updateHint();
  }

  function onMove(x, y) {
    const you = state.players[YOU];
    ui.hoverHand = null;
    if (ui.screen !== SCREEN_PLAY || state.active !== YOU) return;
    for (let i = you.hand.length - 1; i >= 0; i -= 1) {
      if (inRect(x, y, handCardRect(i, you.hand.length, ui.selectedHand === i))) {
        ui.hoverHand = i;
        break;
      }
    }
  }

  function confirmSelection(now) {
    if (ui.selectedAttackerUid != null) {
      const targets = legalAttackTargets(state, YOU);
      const guard = targets.find((t) => t.kind === 'creature');
      tryAttack(guard || targets[targets.length - 1], now);
      return;
    }
    if (ui.selectedHand == null) return;
    const card = CARDS[state.players[YOU].hand[ui.selectedHand]];
    if (!card) return;
    if (card.type === 'creature' || card.target === 'none') { tryPlaySelected(null, now); return; }
    if (card.target === 'friendly') {
      const board = state.players[YOU].board;
      if (board.length) {
        const biggest = board.slice().sort((a, b) => b.attack - a.attack)[0];
        tryPlaySelected({ kind: 'creature', uid: biggest.uid }, now);
      }
      return;
    }
    // Damage spell: weakest enemy creature it can kill, else the Witch.
    const foe = state.players[WITCH];
    const killable = foe.board.filter((c) => c.health <= (card.damage || 0))
      .sort((a, b) => b.attack - a.attack)[0];
    if (killable) tryPlaySelected({ kind: 'creature', uid: killable.uid }, now);
    else tryPlaySelected({ kind: 'hero', side: WITCH }, now);
  }

  function cycleSelection() {
    const you = state.players[YOU];
    const options = [];
    you.hand.forEach((id, i) => { if (canPlay(state, YOU, i)) options.push({ hand: i }); });
    you.board.filter((c) => c.ready).forEach((c) => options.push({ attacker: c.uid }));
    if (options.length === 0) return;
    const current = options.findIndex((o) => (o.hand != null && o.hand === ui.selectedHand)
      || (o.attacker != null && o.attacker === ui.selectedAttackerUid));
    const next = options[(current + 1) % options.length];
    ui.selectedHand = next.hand != null ? next.hand : null;
    ui.selectedAttackerUid = next.attacker != null ? next.attacker : null;
    audio.select();
    updateHint();
  }

  function onKey(key) {
    audio.unlock();
    const now = performance.now();
    const k = key.toLowerCase();
    if (k === 'm') {
      const muted = audio.toggleMute();
      ui.hint = muted ? 'Sound off. Press M to unmute.' : 'Sound on.';
      announce(muted ? 'Muted.' : 'Sound on.');
      return;
    }
    if (ui.screen === SCREEN_TITLE) {
      if (key === 'Enter' || key === ' ') { audio.turn(); startDuel(seed); }
      return;
    }
    if (k === 'r') { startDuel(Math.floor(Math.random() * 4294967296)); return; }
    if (ui.screen === SCREEN_END) {
      if (key === 'Enter' || key === ' ') startDuel(Math.floor(Math.random() * 4294967296));
      return;
    }
    if (state.active !== YOU || state.winner !== null) return;
    if (key >= '1' && key <= '7') {
      const i = Number(key) - 1;
      if (i < state.players[YOU].hand.length) {
        ui.selectedHand = i;
        ui.selectedAttackerUid = null;
        audio.select();
        updateHint();
      }
    } else if (key === 'Enter') confirmSelection(now);
    else if (key === 'Tab') cycleSelection();
    else if (key === ' ') doEndTurn(now);
    else if (key === 'Escape') { clearSelection(); updateHint(); }
  }

  createInput(canvas, { onClick, onMove, onKey });
  announce('Cinder & Clover. Press Enter or click Start the Duel.');
  updateHint();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    for (const f of ui.floaters) f.age += dt;
    ui.floaters = ui.floaters.filter((f) => f.age < 1.2);
    if (ui.banner && now > bannerUntil) ui.banner = null;

    if (pendingEndAt && now >= pendingEndAt) {
      pendingEndAt = 0;
      finishToEndScreen();
    }

    // The Witch's turn, one visible step at a time.
    if (ui.screen === SCREEN_PLAY && state.active === WITCH
      && state.winner === null && now >= aiNextAt) {
      const centres = boardCentres();
      const step = aiNextStep(state, WITCH);
      if (step) {
        applyAiStep(state, WITCH, step);
        consumeEvents(centres);
        aiNextAt = now + 720;
        afterAction(now);
      } else {
        endTurn(state);
        consumeEvents(centres);
        clearSelection();
        showBanner(`Turn ${state.turn} — your move`, now);
        audio.turn();
        afterAction(now);
      }
    }

    renderer.draw(state, ui, now);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else if (selftest) runSelftest();
else runGame();
