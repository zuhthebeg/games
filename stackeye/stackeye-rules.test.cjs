const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// 저장소 package.json이 type:module이라 브라우저용 game.js를 CommonJS 샌드박스에서 직접 평가한다.
const sandbox = { module: { exports: {} } };
sandbox.globalThis = sandbox;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8'), sandbox);
const R = sandbox.module.exports;

test('perfect drop snaps to the floor below and keeps width', () => {
  const r = R.resolveDrop({ x: 60, w: 180 }, { x: 63, w: 180 }, 0);
  assert.equal(r.kind, 'perfect');
  assert.equal(r.x, 60);
  assert.equal(r.w, 180);
  assert.equal(r.combo, 1);
});

test('third consecutive perfect regrows width up to the starting width', () => {
  const r = R.resolveDrop({ x: 80, w: 100 }, { x: 81, w: 100 }, 2);
  assert.equal(r.kind, 'perfect');
  assert.equal(r.combo, 3);
  assert.equal(r.w, 100 + R.REGROW);
  assert.equal(r.x, 80 - R.REGROW / 2);
  const full = R.resolveDrop({ x: 60, w: R.BASE_W }, { x: 60, w: R.BASE_W }, 5);
  assert.equal(full.w, R.BASE_W);
});

test('overhang is cut off on the right side', () => {
  const r = R.resolveDrop({ x: 60, w: 180 }, { x: 100, w: 180 }, 4);
  assert.equal(r.kind, 'cut');
  assert.equal(r.x, 100);
  assert.equal(r.w, 140);
  assert.equal(r.combo, 0);
  assert.deepEqual({ ...r.cut }, { x: 240, w: 40 });
});

test('overhang is cut off on the left side', () => {
  const r = R.resolveDrop({ x: 60, w: 180 }, { x: 30, w: 180 }, 0);
  assert.equal(r.kind, 'cut');
  assert.equal(r.x, 60);
  assert.equal(r.w, 150);
  assert.deepEqual({ ...r.cut }, { x: 30, w: 30 });
});

test('a block that misses the floor entirely ends the game', () => {
  assert.equal(R.resolveDrop({ x: 60, w: 50 }, { x: 110, w: 50 }, 0).kind, 'miss');
  assert.equal(R.resolveDrop({ x: 60, w: 50 }, { x: 0, w: 50 }, 3).kind, 'miss');
});

test('sliding block can always clear the floor below entirely', () => {
  for (const top of [{ x: 60, w: 180 }, { x: 0, w: 180 }, { x: 120, w: 180 }, { x: 140, w: 20 }, { x: 0, w: 4 }]) {
    const b = R.travelBounds(top);
    assert.ok(b.lo + top.w < top.x, 'left of ' + JSON.stringify(top));
    assert.ok(b.hi > top.x + top.w, 'right of ' + JSON.stringify(top));
    assert.equal(R.resolveDrop(top, { x: b.lo, w: top.w }, 0).kind, 'miss');
    assert.equal(R.resolveDrop(top, { x: b.hi, w: top.w }, 0).kind, 'miss');
  }
});

test('speed rises with floors and is capped', () => {
  assert.equal(R.speedFor(0), R.START_SPEED);
  assert.ok(R.speedFor(10) > R.speedFor(5));
  assert.equal(R.speedFor(10000), R.MAX_SPEED);
});

test('summary reports in-game timing metrics, ignoring the final miss', () => {
  const s = R.summarize([
    { ms: 10, perfect: true, landed: true },
    { ms: 20, perfect: true, landed: true },
    { ms: 90, perfect: false, landed: true },
    { ms: 15, perfect: true, landed: true },
    { ms: 999, perfect: false, landed: false }
  ], 4, 300);
  assert.equal(s.floors, 4);
  assert.equal(s.avgMs, 34);
  assert.equal(s.perfectRate, 75);
  assert.equal(s.maxCombo, 2);
  assert.equal(s.speedX, 2);
  const none = R.summarize([{ ms: 500, perfect: false, landed: false }], 0, 150);
  assert.equal(none.avgMs, null);
  assert.equal(none.perfectRate, 0);
});

test('challenge link accepts only plain integers 1-999', () => {
  assert.equal(R.parseChallenge('?c=12'), 12);
  assert.equal(R.parseChallenge('?lang=en&c=999'), 999);
  for (const bad of ['', '?c=', '?c=0', '?c=1000', '?c=-3', '?c=1.5', '?c=12abc', '?c=%3Cb%3E', '?c=<img>', '?c= 5', '?c=0x10', '?cc=5']) {
    assert.equal(R.parseChallenge(bad), 0, bad);
  }
});

test('language pages (/stackeye/<lang>/) are generated from index.html and up to date', () => {
  const { build, PAGES } = require('./build-lang-pages.cjs');
  assert.deepEqual(build(true), []);
  assert.deepEqual(PAGES.map(p => p.code), Array.from(R.LANGS));
  for (const p of PAGES) {
    const html = fs.readFileSync(path.join(__dirname, p.dir, 'index.html'), 'utf8');
    assert.match(html, new RegExp('<html lang="' + p.html + '">'));
    assert.match(html, new RegExp('<link rel="canonical" href="https://game.cocy.io/stackeye/' + p.dir + '">'));
    assert.ok(fs.existsSync(path.join(__dirname, p.img)), p.img);
    assert.equal(R.langPath(p.code), p.dir);
  }
});

function pickLang({ search = '', pathname = '/stackeye/', saved = null, portal = null, langs = ['ko-KR'] } = {}) {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const src = html.split('<script>').map(s => s.split('</script>')[0]).find(s => s.includes('STACKEYE_LANG='));
  const store = { stackeye_lang: saved, portal_lang: portal };
  const ctx = { location: { search, pathname }, navigator: { languages: langs, language: langs[0] }, URLSearchParams,
    localStorage: { getItem: (k) => store[k] ?? null }, document: { documentElement: {} } };
  ctx.window = ctx;
  vm.runInNewContext(src, ctx);
  return [ctx.STACKEYE_LANG, ctx.document.documentElement.lang, ctx.SharedWalletConfig.gameName];
}
test('language pick: ?lang > own choice > language path > portal > browser > English', () => {
  assert.deepEqual(pickLang(), ['ko', 'ko', '탑쌓기']);
  assert.deepEqual(pickLang({ langs: ['ja-JP', 'en'] }), ['ja', 'ja', 'タワー積み']);
  assert.deepEqual(pickLang({ langs: ['zh-HK'] }), ['zh-TW', 'zh-Hant', '疊疊塔']);
  assert.deepEqual(pickLang({ langs: ['pt-PT'] })[0], 'pt');
  assert.deepEqual(pickLang({ langs: ['in-ID'] })[0], 'id');
  assert.deepEqual(pickLang({ langs: ['fr-FR', 'es-MX'] })[0], 'es');
  assert.deepEqual(pickLang({ langs: ['fr-FR'] })[0], 'en');
  assert.deepEqual(pickLang({ langs: ['ja'], portal: 'ko' })[0], 'ko');
  assert.deepEqual(pickLang({ langs: ['ko'], pathname: '/stackeye/es/' })[0], 'es');
  assert.deepEqual(pickLang({ langs: ['ko'], pathname: '/stackeye/zh-tw/', portal: 'en' })[0], 'zh-TW');
  assert.deepEqual(pickLang({ langs: ['ko'], pathname: '/stackeye/es/', saved: 'ja' })[0], 'ja');
  assert.deepEqual(pickLang({ search: '?lang=id&c=3', saved: 'ja' })[0], 'id');
  assert.deepEqual(pickLang({ search: '?lang=xx', saved: 'bogus', langs: ['de'] })[0], 'en');
});

test('rank replay rejects out-of-range v1 inputs before they can become a challenger', () => {
  const first = [60, 1500], miss = [260, 600000];
  assert.equal(R.rankableRun(1, [first, miss]), true);
  for (const drops of [[first, [260, 600001]], [first, [260, -1]], [first, [260, 1.5]],
    [first, [300, 1500]], [first, [260.001, 1500]], [[60, 0], miss], [first, [60, 1500]],
    [[-144, 2000], miss], [first, miss, first]]) {
    assert.equal(R.rankableRun(1, drops), false, JSON.stringify(drops));
  }
  const cap = Array.from({ length: 999 }, () => first).concat([[-140, 2000]]);
  assert.equal(R.rankableRun(999, cap), true);
  assert.equal(R.rankableRun(1000, cap.concat([miss])), false);
});

const rankEntry = (f, id = String(f), p = 100) => ({ id, f, p });

test('legacy pending is protected across repeated better runs and transient failures', () => {
  const original = rankEntry(1);
  const s = { pending: original, sent: null };
  for (let f = 2; f <= 999; f++) {
    assert.equal(R.enqueueRank(s, rankEntry(f)), true);
    assert.equal(s.fallback, original);
    assert.equal(s.pending.f, f);
  }
  assert.equal(R.enqueueRank(s, rankEntry(999, 'tie')), false);
  const before = JSON.stringify(s);
  R.settleRank(s, s.pending.id, 'later');
  assert.equal(JSON.stringify(s), before);
  const reloaded = JSON.parse(before);
  R.settleRank(reloaded, reloaded.pending.id, 'rejected');
  assert.deepEqual(reloaded.pending, original);
  assert.equal(reloaded.fallback, null);
  R.settleRank(reloaded, original.id, 'ok', { f: 1, p: 100 });
  assert.equal(reloaded.pending, null);
  assert.equal(reloaded.sent.f, 1);
});

test('late response only consumes its own candidate and a confirmed score can replace fallback', () => {
  const s = { pending: rankEntry(1), sent: null };
  R.enqueueRank(s, rankEntry(2));
  R.enqueueRank(s, rankEntry(3));
  R.settleRank(s, '2', 'rejected');
  assert.equal(s.pending.id, '3');
  assert.equal(s.fallback.id, '1');
  R.settleRank(s, '1', 'ok', { f: 1, p: 100 });
  assert.equal(s.pending.id, '3');
  assert.equal(s.fallback, null);
  const betterTie = rankEntry(3, 'better tie');
  s.pending = rankEntry(3, '3', 90);
  R.enqueueRank(s, betterTie);
  R.settleRank(s, betterTie.id, 'ok', { f: 3, p: 100 });
  assert.equal(s.pending, null);
  assert.equal(s.fallback, null);
  assert.equal(s.sent.p, 100);
});
