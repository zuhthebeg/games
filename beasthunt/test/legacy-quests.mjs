// The quest list as it stood before the 2026-12-13 story reorder (main 69eb6e4).
// Mechanics and frozen-trace tests run against these exact records so their digests keep
// measuring the sim, not the quest tuning. Design tests use the live QUESTS instead.
export const LEGACY_QUESTS = [
  { id: 'q1', mon: 'boar', hr: 0, shards: 400, gold: 20, need: null },
  { id: 'q2', mon: 'frost', hr: 0, shards: 900, gold: 40, need: 'q1' },
  { id: 'q3', mon: 'ember', hr: 0, shards: 1600, gold: 60, need: 'q2' },
  { id: 'q4', mon: 'boar', hr: 1, shards: 1500, gold: 50, need: 'q3' },
  { id: 'q5', mon: 'frost', hr: 1, shards: 2400, gold: 70, need: 'q4' },
  { id: 'q6', mon: 'ember', hr: 1, shards: 3600, gold: 100, need: 'q5' },
  { id: 'q7', mon: 'warrok', hr: 0, shards: 4200, gold: 120, need: 'q6' },
  { id: 'q8', mon: 'warrok', hr: 1, shards: 5600, gold: 150, need: 'q7' },
  { id: 'q9', mon: 'bramble', hr: 1, shards: 1500, gold: 50, need: 'q8' },
  { id: 'q10', mon: 'legacy_frost', hr: 1, shards: 2400, gold: 70, need: 'q9' },
  { id: 'q11', mon: 'legacy_ember', hr: 1, shards: 3600, gold: 100, need: 'q10' },
  { id: 'q12', mon: 'reaper', hr: 0, shards: 6000, gold: 160, need: 'q8' },
];
