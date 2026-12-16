# Beasthunt: hunting grounds with several zones (memo, not started)

2026-12-16. The user chose to only widen the single round arena for now (R_ARENA 42 to 50,
gathering spots moved out to 34 m). A split into connected zones is for later, after a careful
plan. The user does not want a hunt to take longer.

Things a plan has to settle before any code:
- Hunt length: how often a monster may move zones, and a cap so a hunt never gets longer than
  today's typical clear time.
- Co-op: the world sim owns the monster; every peer must agree on which zone the monster and
  each hunter are in. Today nothing about the ground is sent beyond the pillar mask.
- Sim: every clamp uses one circle (clampArena with R_ARENA). Zones need a shape test that the
  ranged patterns, leaps, zones and pillars all share.
- Camera, fog, weather and arena build (models.js buildArena) all assume one circle around 0,0.
- Gathering spots (js/gather.js) and pillars (js/pillars.js) are placed per quest by a hash;
  they would move to per-zone layouts.
