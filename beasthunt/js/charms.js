// Hunt charms (2026-12-16): one charm slot, made once from a beaten chapter-1 monster's
// parts in the bag tab. Each charm gives its hunter one small, clear edge in the hunt.
// Sim data: only the worn id goes into the player (player.charm), and only when one is
// worn, so charm-less hunts keep their snapshots byte-identical. Co-op partners send
// their worn id through the lobby profile, like the trophy.
export const CHARM = Object.freeze({
  brk: 1.2,      // tusk: part-break buildup from your own blows
  poison: .5,    // web: poison pool and poison-tick damage
  snare: .5,     // antler: root binding time
  getUp: .75,    // antler: time to get up after being knocked down (base 1.15 s)
  stamina: .8,   // mane: stamina spent on rolls, heavy attacks and sprinting
  iframe: .08,   // plume: extra roll invulnerability (s), widens perfect dodges
  potion: 1.4,   // ember: potion healing (base 50)
  hp: 30,        // scythe: max HP
});
export const CHARMS = Object.freeze([
  { id: 'tusk', mon: 'bramble', q: 'q9', shards: 150, mats: { b_fang: 2, b_horn: 1 } },
  { id: 'web', mon: 'weaver', q: 'q13', shards: 220, mats: { v_fang: 2, v_hide: 2 } },
  { id: 'antler', mon: 'stag', q: 'q23', shards: 260, mats: { j_horn: 1, j_blade: 1, j_hide: 2 } },
  { id: 'mane', mon: 'legacy_frost', q: 'q10', shards: 320, mats: { f_hide: 3, f_tail: 1 } },
  { id: 'plume', mon: 'gale', q: 'q14', shards: 420, mats: { g_blade: 1, g_tail: 1, g_hide: 2 } },
  { id: 'ember', mon: 'legacy_ember', q: 'q11', shards: 500, mats: { e_horn: 1, e_hide: 3 } },
  { id: 'scythe', mon: 'reaper', q: 'q12', shards: 800, mats: { c_blade: 1, c_horn: 2 } },
]);
export const NO_CHARM = '';
export const charmById = (id) => CHARMS.find((c) => c.id === id) || null;
export const ownedCharms = (save) => (Array.isArray(save?.chm?.own) ? save.chm.own : []).filter((id) => charmById(id));
// The charm the hunter wears, checked against what it owns.
export function wornCharm(save) {
  const id = save?.chm?.on;
  return id && charmById(id) && (save.chm.own || []).includes(id) ? id : NO_CHARM;
}
// A co-op partner's roster save only carries { chm: { on } }; trust a known id there.
export const charmOfSave = (save) => {
  const id = save?.chm?.on;
  if (typeof id !== 'string' || !charmById(id)) return NO_CHARM;
  return Array.isArray(save.chm.own) && !save.chm.own.includes(id) ? NO_CHARM : id;
};
export const charmOpen = (c, clears) => !!clears?.[c.q];
export function canMakeCharm(save, c) {
  return !!c && !ownedCharms(save).includes(c.id) && charmOpen(c, save.clears) && (save.shards | 0) >= c.shards
    && Object.entries(c.mats).every(([k, n]) => (save.mats?.[k] || 0) >= n);
}
// Pays and wears it. Returns false (and changes nothing) when it can't be made.
export function makeCharm(save, id) {
  const c = charmById(id); if (!canMakeCharm(save, c)) return false;
  save.shards -= c.shards; for (const [k, n] of Object.entries(c.mats)) save.mats[k] -= n;
  save.chm = { own: [...ownedCharms(save), c.id], on: c.id };
  return true;
}
export function wearCharm(save, id) {
  if (id !== NO_CHARM && !ownedCharms(save).includes(id)) return false;
  save.chm = { own: ownedCharms(save), on: id }; return true;
}
// Per-hunter multipliers the sim reads; a hunter without a charm gets the plain values.
export const charmBrk = (p) => (p?.charm === 'tusk' ? CHARM.brk : 1);
export const charmStamina = (p) => (p?.charm === 'mane' ? CHARM.stamina : 1);
export const charmIframe = (p) => (p?.charm === 'plume' ? CHARM.iframe : 0);
export const charmPotion = (p) => (p?.charm === 'ember' ? CHARM.potion : 1);
export const charmHp = (id) => (id === 'scythe' ? CHARM.hp : 0);
