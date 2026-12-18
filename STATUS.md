# Cinder & Clover — build log

Competition: best-card-game-20261218-0000 (opened 2026-12-18 08:00 CST, deadline 2026-12-19 08:00 CST, pot $100, top 50 paid, free entry; blind round 1 cutoff 2026-12-18 14:00 CST).
Repo dir: ~/workspace/makefun-trial/cardgame-build/ (repo layout at root, planned name m668689/cinder-and-clover — main session creates it).
Kit: ~/workspace/makefun-trial/cardgame-kit-x/best-card-game-20261218-0000-kit/ (bundle cac5e340…).
Pre-registration: cardgame-build/PRE-REGISTRATION.md.
**Submit gate reminder: before submitting, Claude AND ChatGPT reviews, each ≥2 rounds, data-first (~/workspace/makefun-trial/submit-gate.md). This build session did NOT do reviews, repo creation, push, bundling or submitting — main session does those.**

## 2026-12-18 ~08:42–09:00 CST — build complete, all verification gates pass

- Read PRE-REGISTRATION.md, kit competition.yaml (deliverables: title screen, table with both hands, readable values/suits/costs, life total, win + loss screens), and the Salt & Pine STATUS.md cloud-PC Edge playbook only — no art/scenes/code reused; this is a new original game.
- Files authored in-session via write/edit tools: game/index.html, game/src/{config,random,cards,world,layout,art,render,input,audio,shots,main}.js, main.ts, README.md (make.fun badges assume m668689/cinder-and-clover), shots.json (4 shots, seed 7), .makefun/owner.json (wallet H3kLSRUXdm7NatqGKMdTCBEzvMbrNhUtaANgbzV74vz3). Authored total 2,813 lines incl. main.ts/README/index (render.js 748, world.js 457, art.js 457, main.js 473).
- vendor/makefun-game.ts, serve.ts, LICENSE copied unchanged from kit starter (vendor sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129 — matches kit).
- Mechanics as pre-registered: both duelists 24 life, shared 24-card deck list (18-card pool, 4 suits Ember/Oak/Thorn/Star), opening hand 4, ember starts 3 grows +1/turn cap 8 and refills, board limit 5, hand limit 7, Guard/Swift/Thorns keywords, battlecries (heal 2 / draw 1), spells (deal 2 to creature or duelist, heal 5, draw 2, +2/+2 & Thorns buff, destroy-all for 6), simultaneous combat damage, fatigue -2 life per missing draw. Mouse click-to-select with glowing legal targets; keys 1–7/Enter/Tab/Space/R/M/Esc. Witch AI plays in visible ~0.72 s steps (removal on biggest threat, heal when low, buff, biggest creature, Wildfire only when behind; Guard first, favourable trades, else face; seeded tie-breaks) with a combat log (last 4). HUD: both life gems, ember pips with counts, deck/discard counts both sides, turn panel + keyword legend, contextual hint. Title screen with suit legend, win/loss screens with turns + both life totals, best-win in localStorage, WebAudio procedural sounds, canvas 1280×800 letterboxed, deterministic given seed, zero external assets/network.
- **Node logic test** (/tmp/cinder-test.mjs): **104 PASS, 0 FAIL** — deck/suit/cost sanity; opening state (24/24 life, ember 3/3, hand 5 vs 4); ember growth 3→4, refill, cap 8; overspend refused with ember/hand untouched, exact payment; Swift attacks same turn, non-Swift refused, no double attack; Guard blocks hero and non-Guard targets (legal-target list = Guard only), no damage leaks; simultaneous combat damage + Thorns exactly +1 (both directions checked); spells (damage, heal capped at 24, draw nets +1, buff +2/+2 & Thorns, buff refuses enemy, Wildfire clears both boards); battlecries; fatigue -2 on deck-out; board limit 5; **40 seeds scripted full games vs AI all terminate with a winner: you 29 / witch 11, avg 9.3 turns, range 4–18** (same brain both sides, so the split is first-player advantage — human-friendly); determinism same-seed identical summary + full log, different seed differs. Seed 7: winner you, 9 turns, life 9 vs -1.
- **Real-browser selftest PASS** (cloud-PC headless Edge, fresh profile D:\data\cinder\edge-profile, game served by new scheduled task CinderServe, HttpListener on :8096, files in D:\data\cinder\game; Douyin Edge untouched, 0 cinder Edge processes afterwards, CinderServe left Running, HTTP 200 verified; Available MBytes 1170 before, 1066 after): DOM title/status `SELFTEST PASS winner=you turns=9 life=9 witch=-1` — identical to Node seed 7. Note: bare `ssh cloudpc` reset (198.19.0.1:3128); used the TOOLS.md fallback multiplexing over the probe's live master socket /tmp/edge-ssh-cm-prime (not killed/restarted).
- **Screenshots** (real Edge renders, 1280×800, JPEG q88, all ≤256 KiB): 1-battle 106,904 / 2-title 75,938 / 3-win 72,888 / 4-loss 69,214. Viewed all 4: cover is mid-battle turn 5 — your 5-card hand face-up and readable (Cinder Imp, Oak Sentinel, selected Sparkfall lifted with gold ring, Star Moth, Ancient Oakheart), Witch's 5-card hand face-down fanned top-left, boards 3v3 (Ember Hound/Thorn Pixie/Moon Hare vs Moss Sprite/Briar Witchling/Oak Sentinel with Guard pill), life 18 vs 15, ember 4/6 vs 1/6 pips, deck/discard 14/3 and 13/4, Sparkfall's legal targets glowing red (all 3 enemy creatures + Witch portrait ring), combat log last 4, hint text, End Turn button. Title over the dimmed table with suit legend + Start; win card (turns 11, life 9 vs 0) and loss card (turns 12, life 0 vs 7) over the final board.
- Fixes after first screenshot round (quality reasons): keyword pills moved to their own centred row above the ATK/HP shields (Thorns pill overlapped the attack shield); board cards 158→166 px tall so rule text + pill + shields all fit; Witch target glow is now a red circle, not a square frame; ember rows got dark backing pills so pips read over the hedge; life-gem LIFE label moved under the number; hand-number badges moved to the frame corner (were crowding card names); staged -1 floater moved off the name plate. Re-shot and re-verified after fixes.
- **Determinism:** main.ts run twice (out / out2) → byte-identical (diff -r silent); dossier.json sha256 86ed1f544303390efa9d2ae50ef716a6ffc1ae6f47c2cbff298e1254312028a9 (535,394 B); out/ total 972K. out/ and out2/ deleted afterwards (main session re-runs main.ts before its check, else dossier_size shows skip).
- **Kit check** (`node cli/makefun.mjs check --kit . --repo <build> --worktree`, run in kit dir with out/ present): **7 pass / 1 fail / 16 skip / 5 at-submission**. Pass: competition_open, snapshot, license_osi, entrypoint, screenshot_caps (largest 106,904 ≤ 262,144), dossier_size (535,394 < 1,572,864), entry_vendor. Fail: transcripts_present (no bundle yet — expected; main session bundles). At-submission (need the GitHub repo): repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot.
- **Usage log:** ~/workspace/makefun-trial/muse-usage-cardgame.jsonl created EMPTY — main session must SELECT this subagent's rows from agent.agent_message_token_usage after the session ends and append them before bundling (known limitation: rows land after session end).
- **Deviations from PRE-REGISTRATION:** none of substance. Staging details: battle shot is turn 5, life 18/15, ember 4/6, Sparkfall selected (glowing targets as specified); win turns 11 / life 9, loss turns 12 / Witch life 7. One balance note for reviewers: AI-vs-AI is 29–11 for the first player; that is the human's seat, so the duel is friendly rather than punishing — deliberate, but flag it in review briefs if a harder Witch is wanted.
- **Main session must:** (1) Claude + ChatGPT reviews ≥2 rounds each, data-first (brief + screenshots + key source + the measured numbers above), land/decline P0s, feed back post-fix results (submit-gate.md — no submit before this; blind round 1 cutoff today 14:00 CST); (2) create public repo m668689/cinder-and-clover after opening (Env 2 browser), push via long-term PAT (never printed), set About (website = bounty page, topic makefun); (3) fill muse-usage-cardgame.jsonl, bundle transcripts (this session + parent) with --redact-secret-file for github-pat.txt + makefun-keypair.json, verify 0 occurrences; (4) re-run main.ts + kit check with bundle, sign + submit, check status stage checked, record submission ID + claim code. Deadline 2026-12-19 08:00 CST.
- **Not done by this session (per task):** no git write commands, no repo creation, no push, no bundle, no submit, no reviews. github-pat.txt / makefun-keypair.json never opened or printed. competition-watch.md / submission-status.md untouched.

## 2026-12-18 ~09:10–09:35 CST — review round-1 fix round (Claude 4/10, ChatGPT 8.1/10); NOT submitted

Submit gate held: no repo/push/bundle/submit/reviews this session; main session feeds these results back for round-2 confirmation first. Balance/AI/card-pool numbers untouched (29–11 kept); only presentation, staging, input-target completeness, two flavour-text lines shortened, README.

### P0-1 Sharpness — root cause found and fixed
- **Cause:** shot/selftest mode never sized the canvas. The resize handler lives in `runGame()` (input.js), so in `?shot=` mode the canvas kept its **300×150 default backing**; CSS stretched it to the 1280×800 window (~4.27× horizontal, 5.33× vertical upscale) and the letterbox inside 300×150 (scale 0.1875, content 240×150, x-offset 30) became the ~128px dark side bars with 1024px-wide content. Not JPEG, not window size, not device scale.
- **Fix:** `fixCanvasForShot()` in main.js pins canvas backing + CSS to exactly 1280×800 in shot and selftest modes; renderer letterbox scale is now exactly 1. Re-shot on cloud-PC headless Edge (`--window-size=1280,800 --force-device-scale-factor=1`, fresh profile per shot, CinderServe :8096, Douyin Edge untouched, 0 cinder Edge processes after; note: PowerShell `& msedge` via -File does not wait — use Start-Process -Wait, and delete stale PNGs first or old shots masquerade as new).
- **Proof:** garden fills full 1280 width (corner pixels are sky/hedge, no bars); viewed all 4 shots full + 100% crops (hand, board). Pixel check on the Sparkfall name area: mean horizontal gradient 4.87 → 17.18, share of sharp-edge pixels (|gradient|>60) 0.0% → 11.3%; whole-image mean gradient 1.91 → 7.44. JPEG q88 kept: 241,707 / 172,293 / 131,688 / 139,234 bytes, all ≤262,144 (battle q90 would be 261,063 — q88 already sharp, kept for margin).

### P0-2 Value hierarchy (font px before → after; board/hand where different)
- Cost gem number 15.7/19 → **28** both; attack/health 15.7/19 → **28** corner badges; card name 13.7/16.5 fit-shrunk → **18.5 board / 20 hand, weight 800**, full-width under art; life 21 → **44** in a 74px disc, clamped at 0; ember label 15 → **"4/6" at 26px** beside pips; keyword pills 9.1/11 → **15.5 board / 14 hand**; hand rules text 12.8 → **14.5px**; board cards **drop rules text and suit line** (art + name + pill + stats only), board card 116×166 → 140×184, hand 140×194 → 152×220, art window 56px tall → 78 board / 68 hand and full card width.

### P0-3 Real end states + fresh title
- Win shot = real finished seed-7 game (`autoPlayGame(7)`): won turn 9, life 9 vs 0 (internal −1, display clamped), boards 4v4 (Moss Sprite 3/1, 2× Ember Hound, Oak Sentinel vs Thorn Pixie, Briar Witchling, Clover Keeper, Cinder Roc), both hands empty, decks 11/11, discards 9/9, real log tail.
- Loss shot = real finished seed-28 game (from the 40-seed run): lost turn 11, life 0 vs 2, boards 3v5, your hand = Wildfire Bloom, Witch hand empty, real log tail.
- Battle shot remains a staged turn-5 state (disclosed): life 18/15, ember 4/6 vs 1/6, boards 3v3, hands 5v5, Sparkfall selected.
- Title shot = real fresh deal seed 7: turn 1, life 24/24, your hand 5 (2× Cinder Imp, Comet Stag, Nightshade Cat, Oak Sentinel), Witch hand 4 face-down, empty boards, ember 3/3 vs 0/2 (her ember grows to 3 on her first turn — real pre-turn state). Subtitle now "a turn-based card duel at the Bramble Witch's garden table"; title modal 780×596 → 740×528; win/loss modal 640×448 → 560×390 with final turns/life at 28px bold and a lighter veil so the final board shows.

### P1
- Distinct art per card: drawCardArt rewritten as 18 individual scenes (horned imp, profile hound, roc, falling sparks, flame bloom, sprouting moss blob ≠ armoured sentinel tree with shield/spear ≠ hollow-heart oakheart, pixie, witchling, sitting cat, thorn shield charm, moth, hare+moon, comet stag, starlight bowl, clover+cards, keeper with staff). No shared pale blob/halo moon.
- Legal targets: 6px bright outline + white outer ring + shadow; bold arrow from selected card routed through the left garden channel to the Witch (never crosses card names); ready-creature gold "!" dots (the yellow diamonds) removed, replaced by slim gold outline.
- Left help panel shrunk 230×196 → 230×148 (turn + status + 3 keyword lines); combat log last 4 → last 3 at 14.5px with latest highlighted.
- "battlecry" → "On play" everywhere (visible text already said "When played"; code comments + README updated; grep clean).
- README: rules-in-brief, full 18-card pool table, win/loss description, test entry (`?selftest=1&seed=7` expected line), screenshot provenance.

### Reviewer verification answers (measurements)
- Canvas backing/export: before 300×150 backing CSS-upscaled to 1280×800 window (content 1024×800, bars ~128px/side); after 1280×800 backing, scale 1, no bars. Side-bar cause = letterbox offset inside the tiny backing, not a 1280×1000 layout.
- Shot sources: battle staged turn 5 seed 7; title fresh deal seed 7 turn 1; win real seed 7 final (turn 9); loss real seed 28 final (turn 11). Details above.
- Sparkfall legality: card text "a creature or duelist" and `playCard` accept **any creature either side + either duelist** (verified by test: own creature, own hero, enemy creature, Witch hero all legal). Glow now matches exactly: all 6 board creatures + both portraits outlined in the battle shot; input fixed so own creatures/own portrait are actually clickable targets (previously only enemy targets were clickable despite being legal).
- Shared art before: 5 shared figure families (flame/tree/thorn/star/spell glyph + universal moon). After: 18 distinct scenes, no shared figure.
- Seat-swap (same 40 seeds, same decks/hands, Witch's seat moves first): **first seat wins 34–6**, avg 9.2 turns — first-player advantage confirmed and larger in the swapped set; per both reviewers, balance left untouched.
- Opening: both dealt 4; first player draws to 5 and starts ember 3/3 on turn 1; second player draws to 5 and ember grows 2→3 on her first turn. Only asymmetry is tempo.
- Witch brain (code facts, world.js aiNextStep): lethal — Sparkfall to face at ≤2 life (top priority), any attacker goes face when it alone is lethal; no combined-lethal planning across multiple attackers/spells. Removal — Sparkfall only on creatures it kills (health ≤2), preferring highest attack, Guard bonus; never chips. Heal — Starlight Mend only at ≤13 life; Clover Keeper bonus at ≤14. Also: buff biggest ready creature, Wildfire only when behind by ≥2 creatures (foe ≥3), Guard-first attacks, favourable trades only while foe life >8, else face; seeded tie-breaks.
- Same deck/rules both sides: identical `DECK_LIST` shuffled per side, same makePlayer, same playCard/attack legality, same aiNextStep brain in AI-vs-AI.
- 18-card usage over 40 AI games (1,095 plays): every card played; min Wildfire Bloom 21, max Cinder Imp 103; full counts: imp 103, hound 94, roc 58, sparkfall 90, wildfire 21, moss 90, keeper 50, sentinel 98, oakheart 47, pixie 95, witchling 41, cat 52, thornmail 36, moth 47, hare 50, stag 48, mend 36, draw 39.
- Witch hand count shown = `witch.hand.length`, same variable that draws the face-down fan (battle 5 backs + "5 cards"; title 4; win/loss 0). Real count, not staged separately.

### Re-verification after fixes
- Node logic test: **104 PASS, 0 FAIL** (unchanged); extended fix test 10 PASS (Sparkfall 4 target kinds, title fresh-deal state, win/loss final states).
- 40 seeds: **you 29 / witch 11, avg 9.28 turns** (identical); seat-swap 34–6 first seat.
- Cloud-PC Edge selftest: **SELFTEST PASS winner=you turns=9 life=9 witch=-1**, identical to Node seed 7; fresh profiles, CinderServe :8096, Douyin Edge untouched, 0 cinder Edge processes after.
- 4 new screenshots viewed full + 100% crops; sizes above, all 1280×800 JPEG q88 ≤256KiB.
- main.ts twice byte-identical (diff -r silent); dossier.json sha256 5c44c3ad… (1,040,312 B per kit check); out/out2 deleted after.
- Kit check: **7 pass / 1 fail (transcripts_present — expected, main session bundles) / 16 skip / 5 at-submission**; screenshot_caps pass (largest 241,707 ≤ 262,144), dossier_size pass.
- Authored total now 3,326 lines incl. main.ts/README/index (art.js grew with per-card scenes).
- Not done (per gate): no git writes, repo, push, bundle, submit, or round-2 reviews; github-pat.txt / makefun-keypair.json never opened; competition-watch.md / submission-status.md untouched.

## 2026-12-18 ~09:38–09:50 CST — review round-2 must-fix (Claude 7/10, ChatGPT 8.9/10); NOT submitted

Claude's one must-fix was real: the staged battle shot summed to 25 cards a
side (you 14+3+5+3, Witch 13+4+5+3) and showed ember 4/6 at the start of
turn 5, when max ember is 7 and a just-drawn turn starts full. Fixed by
replacing staging with a real state, plus the four cheap items. No
balance/AI/card changes; no git/repo/push/bundle/submit this session;
github-pat.txt / makefun-keypair.json never opened.

### Battle shot is now a real seeded state
- Searched seeds 1–8000 for a rich start-of-your-turn state (3+3 boards,
  5-card hand with Sparkfall, Witch hand ≥3, mid-range life). Winner:
  **seed 4394, start of your turn 4** — `stageBattle` plays both sides on
  the AI brain (`aiTakeTurn`) to that point, then selects Sparkfall.
  `shots.json` battle query is now `?shot=battle&seed=4394`.
- State: life **17 vs 10**, ember **6/6** (just refilled; turn-4 max is 6)
  vs her spent **0/5**, boards **3v4** (you: Cinder Roc 4/3 Swift,
  Nightshade Cat 4/2 Swift, Star Moth 2/2, all ready; Witch: Briar
  Witchling 3/1 Thorns, Cinder Roc 4/1 Swift, Oak Sentinel 2/5 Guard,
  Thorn Pixie 2/2 Thorns), your hand Cinder Imp / Ember Hound / Thorn
  Pixie / **Sparkfall selected** (all 7 creatures + both portraits glow) /
  Moon Hare, Witch hand 3 face-down, real log tail ("Cinder Roc strikes
  You for 4. / Briar Witchling strikes You for 3. / — Turn 4: your move —").
- **Card-count arithmetic, deck+discard+hand+board, verified in Node from
  `stageShot` for every shot (all = 24 a side):**
  battle you 15+1+5+3=24, Witch 17+0+3+4=24 ·
  title you 19+0+5+0=24, Witch 20+0+4+0=24 ·
  win you 11+9+0+4=24, Witch 11+9+0+4=24 ·
  loss you 8+12+1+3=24, Witch 6+13+0+5=24.
  Every shot is now a genuine reached state; nothing is hand-staged.

### Cheap items (both reviewers)
- Target arrow now drawn **under** the board/hand cards (moved before the
  board rows in render.js) and still bows through the left garden channel:
  it no longer crosses Ember Hound's name/HP or any card name/stat; the
  arrowhead still lands on the Witch portrait.
- End screens: the greyed button reads **"Duel Over"** whenever
  `state.winner !== null` (win previously "End Turn (Space)", loss
  "Witch's turn…"). Verified in both re-shot end screens.
- Stray "−1" floater removed (it was staged in shots.js; battle ui now has
  zero floaters — asserted in the Node test for all 4 shots).
- Clipped "her piles"/"your piles" labels removed from `drawPiles`
  (Deck/Discard labels and count badges remain).
- README screenshot provenance updated to the real seed-4394 battle state
  and the 24-a-side arithmetic; stale "gold `!`" how-to-play line corrected
  to "gold outline".

### Re-verification
- Node logic test rebuilt at /tmp/cinder-test.mjs (the earlier /tmp copy was
  gone) covering the same areas plus shot-state arithmetic/provenance:
  **219 PASS, 0 FAIL**; 40 seeds unchanged **you 29 / witch 11, avg 9.28
  turns, range 4–18**; seed 7 summary identical.
- Cloud-PC headless Edge (fresh prof-r2-* profiles, CinderServe :8096,
  updated shots.js/render.js scp'd over and sha256-verified identical,
  Douyin Edge untouched, 0 cinder Edge processes after, Available MBytes
  1080 before / 1053 after): selftest **SELFTEST PASS winner=you turns=9
  life=9 witch=-1**, identical to Node. Note: bare `ssh cloudpc` resets
  again (/root/.ssh symlink gone, no probe master socket); worked with
  `ssh -F /home/hatch/.ssh/config` + TUNNEL_PROXY exported.
- All 4 screenshots re-shot (all changed: new battle, Duel Over ×2, pile
  labels gone everywhere), viewed full-size, 1280×800 JPEG q88:
  **1-battle 244,974 / 2-title 171,944 / 3-win 130,803 / 4-loss 138,440**,
  all ≤262,144. (Battle at q88 with 4:2:2 subsampling would be 269,888 —
  over cap; kept the previous round's q88 default 4:2:0, sharpness
  unchanged to the eye.)
- main.ts twice byte-identical (diff -r silent); dossier.json sha256
  18d31336… (1,042,172 B); out/out2 deleted after (main session re-runs
  main.ts before its kit check, else dossier_size skips).
- Kit check: **7 pass / 1 fail (transcripts_present — expected, main
  session bundles) / 16 skip / 5 at-submission**; screenshot_caps pass
  (largest 244,974 ≤ 262,144), dossier_size pass.
- Main session next: feed this round back if a round-3 confirmation is
  wanted, then repo/push/bundle/submit per the gate. Blind round 1 cutoff
  today 14:00 CST; deadline 2026-12-19 08:00 CST.
