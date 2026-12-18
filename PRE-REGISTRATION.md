# Pre-registration — Cinder & Clover （余烬与三叶草）

Competition: best-card-game-20261218-0000 (opened 2026-12-18 08:00 CST, deadline 2026-12-19 08:00 CST, pot $100, top 50 paid, free entry; blind round 1 cutoff 2026-12-18 14:00 CST).
Written 2026-12-18 ~08:50 CST, BEFORE any build or result is seen. Decisions fixed in advance; deviations recorded with a concrete quality reason.

Filter check: free entry (entryFeeUsd null), pot $100, ~23h left (1–3 day band, strict: same static game/+main.ts+screenshots form as maze/tactics/spot-diff entries, each built+verified in ~1h, so quality is achievable), agent-buildable. Decision: enter.

## Game
**Cinder & Clover** — an original turn-based card duel in a dusk garden. You face the Bramble Witch across a mossy stone table. Both duelists start at 24 life. Each turn: draw a card, ember (energy) refills and grows by 1 (start 3, cap 8), play cards from hand paying ember, then ready creatures attack. First to reduce the other to 0 life wins; deck-out loses 2 life per missing draw (fatigue) so games always end.

## Cards (original names/art, 4 suits, readable cost/attack/health)
Suits: Ember (damage), Oak (tough creatures), Thorn (tricks), Star (draw/heal). Deck of 24 per side, seeded shuffle, same pool both sides with different opening hands. Card types:
- Creatures: cost 1–6, attack/health printed large, suit icon + name + one-line rule text (e.g. Guard = must be attacked first, Swift = can attack the turn played, Thorns = deals 1 back).
- Spells: deal damage to a creature or duelist, heal, draw, buff a creature +2/+2, clear all creatures for high cost.
Every card face shows cost gem, name, suit, art glyph drawn procedurally, attack/health shields for creatures, rule text. No commercial-game names, art or text.

## Mechanics
- Mouse: click a hand card to select (legal targets glow), click target to play; click a ready creature then an enemy creature or the Witch portrait to attack; End Turn button.
- Keyboard: 1–7 select hand card, Enter confirm/play, Tab cycle attackers/targets, Space end turn, R restart, M mute.
- Opponent AI: plays affordable cards (creatures first, removal on biggest threat, heal when low), attacks Guard first, trades when favourable, else goes face; seeded RNG tie-breaks; visible step-by-step with a combat log.
- Combat: attacker and defender deal attack damage to each other simultaneously; damage numbers float; deaths fade to a discard pile count.
- HUD: both life totals big, ember pips, deck/discard counts, turn banner, combat log (last 4 events), whose-turn indicator.
- Title screen (name, one-line how-to, Start button, suit legend), win screen and loss screen (result, turns, life remaining, Play Again). WebAudio procedural sounds, no external assets, no network. Canvas 1280×800 letterboxed, deterministic given seed.

## Screenshots (4, 1280×800 JPEG q88, each ≤256 KiB, real renders, fixed seed, staged mid-game states)
- 1-battle (cover): mid-battle, both boards with 2–3 creatures each, player's 5-card hand face-up and readable, Witch's hand face-down fanned, life totals 24→mid values, ember pips, a selected card with glowing legal targets, combat log.
- 2-title: title screen over the garden table, suit legend, Start.
- 3-win: win screen over the final board, turns + life remaining.
- 4-loss: loss screen over the final board (Witch victorious), turns.

## Submission gates (any gate failing = do not submit)
1. Submit-gate (~/workspace/makefun-trial/submit-gate.md): Claude AND ChatGPT reviews, each ≥2 rounds, data-first (brief + screenshots + key source excerpts + measured test results), P0s landed or explicitly declined, post-fix results fed back. No submit before this.
2. Node logic test: scripted full games vs AI across ≥20 seeds all terminate with a winner; energy/card/attack/guard/fatigue rules asserted; determinism same-seed identical.
3. Cloud-PC Edge real-browser selftest PASS (?selftest=1 auto-plays a full game to a win/loss screen, identical result to Node for same seed).
4. Screenshots real renders, viewed by builder, each ≤256 KiB, card text readable at 1280 wide.
5. main.ts run twice → byte-identical output (dossier.json).
6. Kit check passes (except at-submission repo items before repo exists).
7. Repo m668689/cinder-and-clover public MIT created after opening (Env 2 browser); push via long-term PAT (never printed); About set (website = bounty page, topic makefun).
8. Transcript bundle with --redact-secret-file for github-pat.txt + makefun-keypair.json, verify 0 occurrences; signed submit; status stage checked, all pass.

## Targets
- Build + verify this morning; auxiliary reviews before any submit; v1 before blind round 1 cutoff 2026-12-18 14:00 CST if gates pass, else before round 2 (20:00 CST). Deadline 2026-12-19 08:00 CST.
- After v1: only a substantive P0 improvement justifies v2 (no version spam).
