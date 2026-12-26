import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { hammerPose } = await import('../js/hammer-motion.js');
const near = (a, b) => ['g', 'd'].every(k => a[k].every((v, i) => Math.abs(v - b[k][i]) < 1e-6));

test('light 1 chained straight out of another blow winds up from where the hammer was', () => {
  const L = WTYPES.hm.light, low = hammerPose({ state: 'atk', cur: L[2], combo: 2, t: L[2].dur * .75 });
  const rest = hammerPose({ state: 'atk', cur: L[0], combo: 0, t: 0 });
  const carried = hammerPose({ state: 'atk', cur: L[0], combo: 0, t: 0, hmStart: low });
  assert.ok(near(carried, low), 'starts at the slam follow-through'); assert.ok(!near(rest, low), 'not hauled back to the shoulder');
  const hit = (p) => hammerPose({ ...p, t: L[0].h0 });
  assert.ok(near(hit({ state: 'atk', cur: L[0], combo: 0 }), hit({ state: 'atk', cur: L[0], combo: 0, hmStart: low })), 'the blow itself lands the same');
});

test('authored starts win: the chain links, the backhand, the finish and charged releases ignore it', () => {
  const L = WTYPES.hm.light, odd = hammerPose({ state: 'atk', cur: L[2], combo: 2, t: .9 });
  for (const p of [{ cur: L[1], combo: 1 }, { cur: WTYPES.hm.heavy, combo: -1 }]) {
    const a = hammerPose({ state: 'atk', ...p, t: 0 }), b = hammerPose({ state: 'atk', ...p, t: 0, hmStart: odd });
    assert.ok(near(a, b), JSON.stringify(p.cur.sw));
  }
});

test('the hammer view captures the last pose only for a blow chained from a blow', () => {
  const s = fs.readFileSync(new URL('../js/hammer-motion.js', import.meta.url), 'utf8');
  assert.match(s, /hm\.start = p\.state === 'atk' && hm\.last === 'atk' && hm\.pose \? hm\.pose : null;/);
  assert.match(s, /prev \? prev\.follow : p\.hmStart \|\| REST;/);
});
