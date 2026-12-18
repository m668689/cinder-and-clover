# Cinder & Clover 余烬与三叶草

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/m668689/cinder-and-clover/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/m668689/cinder-and-clover/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

[![Play offline](https://img.shields.io/badge/play-offline%20in%20your%20browser-2e6b57)](https://github.com/m668689/cinder-and-clover)
[![License: MIT](https://img.shields.io/badge/license-MIT-f2c14e)](LICENSE)
[![No assets](https://img.shields.io/badge/art-100%25%20canvas%20paths-4a7fb5)](game/src/art.js)

**About:** A turn-based card duel at the Bramble Witch's mossy garden table.
You are the gardener; she deals from the same 24-card deck. Ember grows each
turn, creatures clash, and the first duelist reduced to 0 life loses the bed.

Both duelists start at 24 life. Each turn: your ember (energy) grows by 1
(from 3, capped at 8) and refills, you draw a card, play creatures and
spells from your hand, then your ready creatures attack. Combat damage is
simultaneous, an empty deck costs 2 life per missing draw (fatigue), so
every duel ends — usually in about nine turns.

## The four suits

| Suit | Role | Examples |
| --- | --- | --- |
| Ember | damage | Cinder Imp (1, 2/1 Swift), Sparkfall (deal 2), Wildfire Bloom (destroy all creatures) |
| Oak | tough creatures | Moss Sprite (1, 1/3), Oak Sentinel (3, 2/5 Guard), Ancient Oakheart (6, 5/7 Guard) |
| Thorn | tricks | Thorn Pixie (2/2 Thorns), Nightshade Cat (4/2 Swift), Thornmail Charm (+2/+2 and Thorns) |
| Star | draw & heal | Star Moth (draws a card), Starlight Mend (heal 5), Four-Leaf Draw (draw 2) |

Keywords: **Guard** must be attacked before any other target; **Swift**
attacks the turn it is played; **Thorns** deals 1 extra damage back in
combat. **On play** effects fire when a creature enters the table (Clover
Keeper heals you for 2; Star Moth draws a card). Every card face shows its
cost gem, name, suit, art, rule text and attack/health badges, large
enough to read across the table. Sparkfall can target any creature or
either duelist; Thornmail Charm targets one of your own creatures.

## Rules in brief

- Both duelists: 24 life, the same 24-card deck list (18-card pool below),
  opening hand 4. You move first and draw to 5; ember starts at 3, grows
  by 1 each of your turns to a cap of 8, and refills every turn.
- Board limit 5 creatures, hand limit 7 (extra draws are discarded).
  Creatures rest the turn they are played unless they have Swift.
- Combat damage is simultaneous; Thorns deals 1 extra back. Guard
  creatures must be attacked before any other target.
- An empty deck costs 2 life per missing draw (fatigue), so every duel
  ends. First duelist to 0 life loses; the win/loss screen shows the
  final board, turns taken and both life totals.

## The 18-card pool

| Card | Suit | Cost | Stats / effect |
| --- | --- | --- | --- |
| Cinder Imp | Ember | 1 | 2/1 Swift |
| Ember Hound | Ember | 2 | 3/2 |
| Cinder Roc | Ember | 4 | 4/3 Swift |
| Sparkfall | Ember | 1 | Spell: deal 2 to a creature or duelist |
| Wildfire Bloom | Ember | 6 | Spell: destroy ALL creatures |
| Moss Sprite | Oak | 1 | 1/3 |
| Clover Keeper | Oak | 2 | 2/3, on play: heal your duelist 2 |
| Oak Sentinel | Oak | 3 | 2/5 Guard |
| Ancient Oakheart | Oak | 6 | 5/7 Guard |
| Thorn Pixie | Thorn | 2 | 2/2 Thorns |
| Briar Witchling | Thorn | 3 | 3/3 Thorns |
| Nightshade Cat | Thorn | 3 | 4/2 Swift |
| Thornmail Charm | Thorn | 2 | Spell: friendly creature +2/+2 and Thorns |
| Star Moth | Star | 2 | 2/2, on play: draw a card |
| Moon Hare | Star | 3 | 3/4 |
| Comet Stag | Star | 5 | 5/4 Swift |
| Starlight Mend | Star | 2 | Spell: heal your duelist 5 |
| Four-Leaf Draw | Star | 2 | Spell: draw 2 cards |

The Witch plays step by step in the open — removal on your biggest threat,
healing when low, favourable trades, face when she can — with every action
written into the combat log.

## Screenshots

Four real renders (1280×800), every one a genuine game state reached by
playing the seeded game — nothing hand-staged, so deck + discard + hand +
board sums to 24 on each side in every shot: `1-battle.jpg` the start of
your turn 4 in seed 4394 (boards 3v4, five-card hand with Sparkfall
selected and every legal target glowing, life 17 vs 10, ember 6/6),
`2-title.jpg` the title screen over a fresh deal (seed 7), `3-win.jpg`
the real final board of the seed-7 game (won in 9 turns), `4-loss.jpg`
the real final board of the seed-28 game (lost in 11 turns).

## How to play

- **Click** a hand card to select it; legal targets glow. Click a target —
  an enemy creature, the Witch, your own creature for a charm, or your side
  of the table for a creature — to play it. Click a no-target spell again
  to cast it.
- **Click** one of your ready creatures (gold outline), then an enemy creature
  or the Witch's portrait, to attack.
- **End Turn** button, or **Space**, hands over to the Witch.
- Keys: **1–7** select a hand card, **Enter** play/attack with a sensible
  default target, **Tab** cycle playable cards and attackers, **R**
  restart with a new shuffle, **M** mute, **Esc** deselect.
- Your fastest win is kept in localStorage.

## Running it

No build step, no network, no assets — every picture is drawn with canvas 2D
paths and every sound is a synthesised WebAudio chime.

```sh
node serve.ts          # then open http://localhost:8080
```

Or serve the `game/` folder with any static file server and open
`game/index.html` in a desktop browser. The canvas is letterboxed, so it
keeps its 1280×800 shape in any window.

`node main.ts` (with `MAKEFUN_OUTPUT_DIR` set outside the grader) copies
`game/` and `screenshots/` to the output directory and writes `dossier.json`
with the vendored make.fun library. Two runs write byte-identical output.

## Layout

- `game/index.html` — the page; letterboxed canvas, screen-reader status line
- `game/src/cards.js` — the 18-card pool and the shared 24-card deck list
- `game/src/world.js` — the rules and the Witch's brain (pure logic; also drives `?selftest=1`)
- `game/src/art.js` — dusk garden, portraits, suit glyphs, card emblems
- `game/src/render.js` — table, card faces, HUD, title/win/loss screens
- `game/src/layout.js` — table geometry shared by renderer and input
- `game/src/input.js` — mouse and keyboard through the letterbox
- `game/src/audio.js` — WebAudio chimes, no sound files
- `game/src/shots.js` — deterministic screenshot staging (`?shot=battle` etc.)
- `main.ts` — the entry program; `vendor/makefun-game.ts` — kit library
- `screenshots/` — four real renders of the game (1280×800)

Deterministic given a seed (`?seed=7`): shuffles, AI tie-breaks and
screenshot staging are identical in Node and in the browser.

**Test entry:** open `game/index.html?selftest=1&seed=7` — it auto-plays a
full duel (same brain both sides) to the end screen and reports
`SELFTEST PASS winner=you turns=9 life=9 witch=-1` in the page title and
status line. Screenshot staging lives at `?shot=battle|title|win|loss`
(battle uses `&seed=4394`, the rest `&seed=7`); shot mode pins the canvas
backing to exactly 1280×800.

## License

MIT — see [LICENSE](LICENSE).
