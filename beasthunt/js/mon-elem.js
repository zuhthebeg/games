// Element affinity of every monster (split out 2026-12-25 so the sim can read it): which
// element crystal it drops, and which armor resistance softens its blows. It describes the
// creature, not the weapon it is weak to. Pure data: no imports.
const families = {
  raw: 'bramble boar wyrm ram mandrill goby camel yak bell',
  poison: 'weaver stag scorp toad cobra orchid lotus weevil chameleon dancer lacquer',
  ice: 'boxer loom legacy_frost frost crab mammoth atlas rime walrus sickle owl penguin looper glider',
  fire: 'snail fennec legacy_ember ember warrok hydra crane forge shark slag newt pelican frill',
  thunder: 'gale pangolin chord caiman eater shrimp quill darter rhino medusa',
  crystal: 'reaper lantern golem moth ray jade opal scarab mole veil sepia basin eel',
};
const affinity = new Map(Object.entries(families).flatMap(([el, ids]) => ids.split(' ').map((id) => [id, el])));
export const monElem = (mon) => affinity.get(mon) || null;
