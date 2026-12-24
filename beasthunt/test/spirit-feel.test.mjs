import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { SPIRIT_FEEL, spiritGlow, spiritHitFeel } = await import('../js/spirit-feel.js');

test('the gold glow only runs during the stand and pulses gently (steady with reduced motion)', () => {
  assert.equal(spiritGlow(false, 1), 0);
  const a = spiritGlow(true, 0), b = spiritGlow(true, .15);
  assert.ok(a >= SPIRIT_FEEL.glow && b > a && b <= SPIRIT_FEEL.glow + SPIRIT_FEEL.pulse + 1e-9);
  assert.equal(spiritGlow(true, .15, true), SPIRIT_FEEL.glow);
});

test('a blow during the stand stops longer and shakes harder than the same blow outside it', () => {
  const f = spiritHitFeel(.05, .2); assert.ok(f.stop > .05 && f.shake > .2);
  assert.ok(spiritHitFeel(0, 0).stop > 0, 'even a light blow gets a small stop');
});

test('game.js adds the stand feel to the local hunter hit and runs the glow each frame', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /this\.monFlashHit\?\.\(e\);\n\s+this\.spiritHit\?\.\(e, p\);/);
  assert.match(src, /this\.monFlashV\?\.update\(dt\);\n\s+this\.spiritGlowTick\?\.\(\);/);
  assert.match(src, /spiritGlowTick\(\) \{\n\s+if \(typeof spiritGlow !== 'function' \|\| typeof MonFlash !== 'function' \|\| this\.session/);
});
