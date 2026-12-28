# Beasthunt: working with more than one tool

Several tools push to this repo's `main` (Claude's scheduled improvement runs, OpenClaw/Astra, others). These rules keep them from overwriting each other. Read this and `beasthunt-claims.md` before starting any Beasthunt change.

## Who does what (agreed 2026-12-16)
- **Claude drafts** a new monster or feature: design, attack patterns, numbers, part breaks, rewards, story slot, tests, and a first low-poly model made in code (`beasthunt/tools/monster-kit/<name>.py` → `beasthunt/assets/monsters/<Name>.glb`).
- **Astra raises the 3D quality** of that draft: better mesh, textures, rig and animation, written back to the same GLB.
- **Hunting-ground trees and terrain models belong to Astra** (사냥터 나무·지형 모델은 아스트라 몫; user decision 2026-12-28): trees, cliffs, ground and biome landmark props in `js/models.js` (`buildArena`, `newBiomeProps`). Claude's model rounds leave them alone.

## Model hand-off contract (Astra must keep these, or the game breaks)
1. Same file path and name: `beasthunt/assets/monsters/<Name>.glb`.
2. Breakable part names stay `BRK_<head|arms|tail>_<...>` exactly as in the draft (part breaks look these up).
3. Animation clip names stay the same (`idle`, `swipe`, `smash`, `rush`, and each monster's own keys such as `web`, `pool`, `hop`; they match the attack keys in `js/sim.js`), one NLA track / glTF animation per clip, with roughly the draft's windup/active/recover timing.
4. Same rough size, forward axis (+Z faces the hunter in the draft) and origin at the feet / floor level.
5. After changing a GLB: bump `GLB_V.<Name>` in `js/monster-actor.js`, run `node test/monster-floor-calibrate.mjs <Name>` (only this monster) and commit the refreshed floor supports for that monster only.
6. Keep the draft script's output as the fallback: do not delete `tools/monster-kit/<name>.py`.

Claude writes each draft's part names, clips, size and floor point under "Hand-off" in the monster's script header or `tools/monster-kit/README.md`.

## Claiming work
- Before starting, add one line to `docs/plans/beasthunt-claims.md` and push it: date/time (KST), tool, area, files you will touch, quest number you plan to use.
- Before starting, read the file. If someone else holds the same files or the same monster, pick something else or wait.
- When your change is on `main`, delete your line. A line older than 24 hours may be treated as stale.

## Numbers, cache stamps, pushing
- Quest numbers (`qNN`), `GLB_V`, `VERSION` and the `?v=bhNN` cache stamp are chosen against `main` **right before pushing**, never earlier: `git fetch && git rebase origin/main`, then take the next free number.
- Always rebase on `origin/main` just before pushing; never force-push `main`.
- Run tests as `node --test test/*.test.mjs` from `beasthunt/`. Plain `node --test` also runs `monster-floor-calibrate.mjs`, which rewrites `js/monster-supports.js` and audio logs for every monster. Check `git status` before committing and leave out files you did not mean to change.

## Compressed GLB copies (2026-12-20)
- The large textured GLBs (Maria, Erika, Arissa, Warrok, Maw, Mutant, Pumpkinhulk) have compressed copies in `beasthunt/assets/opt/` (WebP textures, same resolution) and `beasthunt/assets/opt/m/` (WebP capped at 1024 px, used on touch devices and `?lowfx=1`). The game loads the copy; the original stays in `assets/` and is what tests and floor calibration read.
- If you replace one of those originals, run `npm i --no-save && node optimize.mjs` in `beasthunt/tools/asset-opt/` (or delete its line in `js/asset-opt.js` to load the original). `test/asset-opt.test.mjs` fails until you do.
- Small code-made GLBs have no copy and load as before. `?assets=orig` forces originals for comparison.
