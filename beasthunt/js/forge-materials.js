// Forge essences are settlement rewards, independent of the RNG/part loot used by peers.
// Affinity describes the creature, not the weapon it is weak to.
import { QUESTS, QUEST_REC } from 'bh/data';
const families = {
  raw: 'bramble boar wyrm ram mandrill goby camel yak bell',
  poison: 'weaver stag scorp toad cobra orchid lotus weevil chameleon dancer lacquer',
  ice: 'loom legacy_frost frost crab mammoth atlas rime walrus sickle owl penguin looper glider',
  fire: 'fennec legacy_ember ember warrok hydra crane forge shark slag newt pelican frill',
  thunder: 'gale pangolin chord caiman eater shrimp quill darter rhino',
  crystal: 'reaper lantern golem moth ray jade opal scarab mole veil sepia basin eel',
};
const affinity = new Map(Object.entries(families).flatMap(([el, ids]) => ids.split(' ').map(id => [id, el])));
const key = (el, grade) => 'core_' + el + grade;
export function coreDrop(q) {
  const el = affinity.get(q.mon), rank = QUEST_REC[q.base || q.id];
  if (!el || !rank) return null;
  return { k: key(el, q.elite || rank >= 15 ? 3 : rank >= 6 ? 2 : 1), n: q.elite ? 2 : 1 };
}
export function forgeDrops(q, lootTable) {
  const core = coreDrop(q);
  return core ? [core, ...lootTable(q)] : lootTable(q);
}
// Only ask for a mid-tier crystal after its first source. Endgame has the
// original part route as well, including for hunters reaching rank 15.
const mid = {};
for (const q of QUESTS) {
  const el = affinity.get(q.mon), rank = QUEST_REC[q.id];
  if (rank >= 6 && rank < 15) mid[el] = Math.min(mid[el] ?? Infinity, rank);
}
export function coreCost(node, cost = node) {
  if (!node || !cost || node.rank < 2) return null;
  const grade = node.rank >= 15 ? 3 : node.rank > mid[node.elem] ? 2 : 1;
  const parts = {};
  let count = 0;
  for (const [k, n] of Object.entries(cost.mats)) {
    if (/_(hide|fang)$/.test(k)) count += n;
    else parts[k] = n;
  }
  if (!count) return null;
  return { ...cost, mats: { [key(node.elem, grade)]: Math.ceil(count / 3), ...parts } };
}
export function chooseCost(node, cost, bag, route) {
  const alt = coreCost(node, cost);
  if (!alt || route === 'parts') return cost;
  const ready = recipe => Object.entries(recipe.mats).every(([k,n]) => (bag[k] || 0) >= n);
  return !route && !ready(alt) && ready(cost) ? cost : alt;
}
