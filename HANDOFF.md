# HANDOFF — Ashen Tide (best-roguelike-deckbuilder-game-20261212-1600)

Gate evidence (Freya, 13 Dec 2026):
- Self-test sim: greedy autopilot wins 34/60 full runs (boss killed), passive bot loses on floor 1 — playable and losable.
- Sandbox-sim: read-only copy of entry + `MAKEFUN_OUTPUT_DIR` → `node main.ts` exit 0, dossier.json written (game/ + 4 screenshots copied).
- Kit check (`MAKEFUN_OFFLINE=1 node kit/cli/makefun.mjs check --kit kit --repo entry --worktree --json`): 5 pass, 1 fail = `transcripts_present` only (expected pre-bundle; parent bundles transcripts at submit), rest skip/submission-stage.
- Internal judge panel (SolAPI, Mode MAX, contact sheet + source outline): rounds 64 (no image) → 83 → 84 → 97/100 after Tide mechanic + art/layout fixes. Raw outputs in council records (deck/judge/).
- Screenshots: 4 real headless-Chrome renders of staged engine states (`?shot=combat|map|reward|boss&seed=7`), 1280×720 JPEG, each ≤256 KiB, verified visually and as a shrunk contact sheet.
