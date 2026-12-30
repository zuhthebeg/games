import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WeaponSoundView, hitCue } = await import('../js/weapon-sound.js');
const { WEAPON_SAMPLES } = await import('../js/audio.js');

test('every blade and bow hit names a recording that exists (katana hits were silent)', () => {
  for (const w of ['db', 'kt', 'bow']) assert.ok(WEAPON_SAMPLES[hitCue({ weapon: w }).name], w);
  assert.notDeepEqual(WEAPON_SAMPLES.kt_hit, WEAPON_SAMPLES.db_hit);
  const calls = [], v = new WeaponSoundView((name, o) => calls.push({ name, ...o })), me = { id: 'p', weapon: 'kt', x: 0, z: 0, state: 'atk', t: .3 };
  v.hit(me, me, 1); assert.deepEqual(calls.map((c) => c.name), ['kt_hit']); assert.equal(calls[0].pitch, undefined);
});

test('a dull hit with the blades rings the recorded clink', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /if \(p\.weapon === 'db' \|\| p\.weapon === 'kt'\) sfx\('db_clink', \{ volume: \.25 \+ \.6 \* w \}\);/);
  assert.ok(WEAPON_SAMPLES.db_clink.length >= 1);
});
