// Scarf dye: medal-gated colours and a scarf that hangs on the hunter's neck bone.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const T=await import('three');
const D=await import('../js/dye.js');
const {QUESTS,MONSTERS}=await import('bh/data');
const {goalsMask}=await import('../js/challenges.js');

test('four free colours, the rest open with medals in order', () => {
  assert.equal(D.DYES.filter(d => d.need === 0).length, 4);
  for (let i = 1; i < D.DYES.length; i++) assert.ok(D.DYES[i].need >= D.DYES[i - 1].need);
  assert.ok(D.DYES.at(-1).need <= QUESTS.length);
  assert.deepEqual(D.newlyOpen(1, 2).map(d => d.id), ['gold']);
  assert.deepEqual(D.newlyOpen(0, 0), []);
});

test('medals count quests with every challenge done; the worn colour falls back when locked', () => {
  const clears = {}; assert.equal(D.medalCount(clears, QUESTS, MONSTERS), 0);
  const q = QUESTS[0]; clears[q.id] = { n: 1, m: goalsMask(q, MONSTERS[q.mon]) }; clears[QUESTS[1].id] = { n: 3, m: 1 };
  assert.equal(D.medalCount(clears, QUESTS, MONSTERS), 1);
  assert.equal(D.wornDye({}), 'crimson'); assert.equal(D.wornDye({ dye: 'none' }), 'none');
  assert.equal(D.wornDye({ dye: 'gold' }, 1), 'crimson'); assert.equal(D.wornDye({ dye: 'gold' }, 2), 'gold'); assert.equal(D.wornDye({ dye: 'bogus' }), 'crimson');
});

const rig = () => { const model = new T.Group(), hips = new T.Bone(), chest = new T.Bone(), neck = new T.Bone(); hips.name = 'mixamorig:Hips'; chest.name = 'mixamorig:Spine2'; neck.name = 'mixamorig:Neck'; chest.position.y = 1.2; neck.position.y = .3; hips.add(chest); chest.add(neck); model.add(hips); model.scale.setScalar(.01); return { model, chest, neck }; };

test('the scarf hangs from the neck with two tails and lifts back while running', () => {
  const { model, chest, neck } = rig(), s = D.attachScarf(model, 'erika', 'violet');
  assert.ok(s && s.group.parent === chest); assert.ok(s.group.getWorldPosition(new T.Vector3()).distanceTo(neck.getWorldPosition(new T.Vector3())) < 1e-6); assert.equal(s.tails.length, 2); assert.equal(s.material.color.getHex(), 0x7446d4);
  const wrap = s.group.children[0], tail = s.tails[0];
  const now = performance.now; let clock = 1000; performance.now = () => clock;
  try { wrap.onBeforeRender(); for (let i = 0; i < 40; i++) { clock += 16; model.position.z += .12; model.updateMatrixWorld(true); wrap.onBeforeRender(); } } finally { performance.now = now; }
  assert.ok(tail.lift > .6, String(tail.lift));
  assert.equal(D.attachScarf(rig().model, 'erika', 'none'), null); assert.equal(D.attachScarf(rig().model, 'paladin', 'navy'), null);
});

test('hub, hunt and co-op all dress the hunter in the chosen scarf', () => {
  const r = (f) => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
  assert.match(r('game.js'), /save\.armor, wornDye\(save\)/); assert.match(r('main.js'), /data-dye/); assert.match(r('net/coop.js'), /dye:this\.save\.dye/);
  assert.equal((r('models.js').match(/attachScarf\(model,/g) || []).length, 4);
});
