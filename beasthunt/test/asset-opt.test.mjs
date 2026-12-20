// Compressed GLB copies (js/asset-opt.js) must come from today's originals and
// keep everything except texture encoding: same nodes, skins, meshes, clips.
// (Clip lengths are compared to 1e-5 s: the copy stores accessor bounds as float32.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ASSET_OPT, assetUrl } from '../js/asset-opt.js';

const A = new URL('../assets/', import.meta.url);
const json = (buf) => { const n = buf.readUInt32LE(12); return JSON.parse(buf.subarray(20, 20 + n).toString('utf8')); };
const shape = (j) => ({
  nodes: j.nodes.map((n) => n.name),
  skins: (j.skins || []).map((s) => s.joints.length),
  meshes: j.meshes.map((m) => m.primitives.map((p) => j.accessors[p.attributes.POSITION].count)),
  clips: (j.animations || []).map((a) => [a.name, a.channels.length, Math.round(Math.max(...a.samplers.map((s) => j.accessors[s.input].max[0])) * 1e5) / 1e5]),
  materials: j.materials.map((m) => m.name),
});

test('every compressed copy matches its current original', () => {
  for (const [rel, e] of Object.entries(ASSET_OPT)) {
    const orig = readFileSync(new URL(rel, A));
    assert.equal(createHash('sha256').update(orig).digest('hex'), e.sha256, `${rel} changed: rerun tools/asset-opt/optimize.mjs or delete its line`);
    const want = shape(json(orig));
    for (const dir of ['opt/', 'opt/m/']) {
      const f = new URL(dir + rel, A); assert.ok(existsSync(f), dir + rel);
      const j = json(readFileSync(f));
      assert.deepEqual(shape(j), want, dir + rel);
      assert.ok(j.images.every((i) => i.mimeType === 'image/webp'), dir + rel + ' textures are WebP');
      assert.ok(readFileSync(f).length < orig.length, dir + rel + ' is smaller');
    }
  }
});

test('the loader picks the copy for the device and keeps other GLBs as they were', () => {
  const maw = new URL('../assets/monsters/Maw.glb?v=x', import.meta.url).href;
  assert.match(assetUrl(maw, 'desktop'), /\/assets\/opt\/monsters\/Maw\.glb\?v=[0-9a-f]{10}$/);
  assert.match(assetUrl(maw, 'mobile'), /\/assets\/opt\/m\/monsters\/Maw\.glb\?v=[0-9a-f]{10}$/);
  assert.equal(assetUrl(maw, 'orig'), maw);
  const tide = new URL('../assets/monsters/TideAtlas.glb?v=y', import.meta.url).href;
  assert.equal(assetUrl(tide, 'mobile'), tide, 'small GLBs load as before');
  for (const f of ['js/models.js', 'js/monster-actor.js']) assert.match(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /assetUrl\(/, f);
});
