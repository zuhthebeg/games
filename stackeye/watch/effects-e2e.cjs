// Real host and viewer contexts. Use loopback by default; the exact release
// origin is opt-in. Never send scoring POSTs or print a viewer capability.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:19349';
const local = base.startsWith('http:');
assert.ok(['http://127.0.0.1:19349', 'https://stackeye-watch.zuhejbeg.workers.dev'].includes(base));
const api = '/v1/stackeye';
const status = (p, text) => p.waitForFunction(t => document.querySelector('#status').textContent === t, text);
const floor = (p, n) => p.waitForFunction(n => document.querySelector('#score').textContent === String(n) && !document.querySelector('#score').hidden, n);
const log = s => console.log('PASS ' + s);
(async () => {
  const browser = await chromium.launch();
  let host;
  try {
    const pub = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ko-KR', permissions: ['clipboard-read', 'clipboard-write'] });
    const view = await browser.newContext({ viewport: { width: 960, height: 540 } });
    const errors = [], requests = [], outbound = [], sockets = [];
    for (const [i, c] of [pub, view].entries()) {
      await c.route('**/*', r => {
        const { origin, pathname } = new URL(r.request().url()), m = r.request().method();
        if (origin !== base || (m !== 'GET' && !(i === 0 && pathname === api && ['POST', 'DELETE'].includes(m)))) {
          errors.push('unexpected network'); return r.abort();
        }
        if (pathname.startsWith(api)) requests.push(m);
        return r.continue();
      });
      await c.routeWebSocket(base.replace(/^http/, 'ws') + api + '/socket', ws => {
        const peer = ws.connectToServer();
        if (i) sockets.push(ws);
        ws.onMessage(data => { if (i) errors.push('viewer sent message'); else outbound.push(data); peer.send(data); });
        if (i && local) peer.onMessage(data => setTimeout(() => ws.send(data), 90 + ((String(data).startsWith('{') ? JSON.parse(data).floor : 0) % 2 || 0) * 70));
      });
    }
    await view.addInitScript(() => {
      const c = CanvasRenderingContext2D.prototype;
      window.trace = { debris: [], rings: 0, text: [], blocks: [], shake: 0 };
      for (const method of ['rotate', 'strokeRect', 'fillText', 'fillRect', 'translate']) {
        const original = c[method];
        c[method] = function (...args) {
          if (method === 'rotate') trace.debris.push(args[0]);
          if (method === 'strokeRect') trace.rings++;
          if (method === 'fillText' && trace.text.at(-1) !== args[0]) trace.text.push(args[0]);
          if (method === 'translate' && Math.abs(args[0]) < 5 && Math.abs(args[1]) < 5) trace.shake++;
          if (method === 'fillRect' && args[3] > 25 && args[3] < 40 && Math.abs(args[2] - 180 * 540 / 365) < .1) {
            if (this.globalAlpha === 1 && Math.abs(args[0] - (960 / 2 - 90 * 540 / 365)) < .1 && args[1] > 405 && trace.blocks.at(-1) !== args[1]) trace.blocks.push(args[1]);
          }
          return original.apply(this, args);
        };
      }
    });
    host = await pub.newPage(); const tv = await view.newPage();
    for (const p of [host, tv]) { p.setDefaultTimeout(10000); p.on('pageerror', e => errors.push(e.name)); }
    await host.goto(base + '/stackeye/');
    await host.locator('#watchStart').tap(); await host.locator('#watchCopy').tap();
    await host.waitForFunction(() => document.querySelector('#watchPanel [role=status]').textContent === '링크를 복사했어요');
    const link = await host.evaluate(() => navigator.clipboard.readText());
    assert.ok(link.startsWith(base + '/stackeye/watch/#ko.'));
    await host.locator('#watchClose').tap();
    await tv.goto(link); await status(tv, '플레이 대기 중');
    await host.touchscreen.tap(195, 440); await floor(tv, 0);
    // Schedule the input on the host animation frame itself to avoid automation
    // scheduling skew around the ±5 world-unit perfect window.
    async function drop(kind, n) {
      await host.evaluate(k => new Promise((resolve, reject) => {
        const deadline = performance.now() + 6500;
        function tick() {
          const { cur, top } = StackEye.snapshot();
          if (performance.now() > deadline) return reject(Error('host timing timeout'));
          const offset = cur.x - top.x;
          if ((k === 'cut' && offset > -36 && offset < -10) || (k === 'perfect' && Math.abs(offset) <= 4.8) || (k === 'miss' && Math.abs(offset) > top.w + 6)) {
            document.querySelector('#stage').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0 }));
            return resolve();
          }
          requestAnimationFrame(tick);
        }
        tick();
      }), kind);
      if (kind !== 'miss') await floor(tv, n);
    }
    await drop('cut', 1);
    await tv.waitForFunction(() => trace.debris.length > 5 && Math.abs(trace.debris.at(-1) - trace.debris[0]) > .1 && trace.shake > 0);
    log('confirmed cut renders rotating debris with impact');
    await drop('perfect', 2); await drop('perfect', 3);
    await tv.waitForFunction(() => trace.rings > 0 && trace.text.some(t => t.endsWith('×2')));
    log('two confirmed perfects render ring and ×2');
    const late = await view.newPage();
    await late.goto(link); await floor(late, 3);
    assert.deepEqual(await late.evaluate(() => [trace.text.length, trace.rings, trace.debris.length]), [0, 0, 0]);
    await late.close();
    await tv.waitForFunction(() => document.querySelector('#status').textContent === '실시간 관전');
    await tv.evaluate(() => { trace.text = []; trace.rings = 0; trace.debris = []; });
    const peer = sockets[0];
    await peer.close({code:1012});
    await status(tv, '공유 연결이 끊겼어요. 다시 연결 중…');
    await floor(tv, 3);
    assert.notEqual(sockets.at(-1), peer);
    assert.deepEqual(await tv.evaluate(() => [trace.text.length, trace.rings, trace.debris.length]), [0, 0, 0]);
    log('late join and socket reconnect show confirmed tower without replay');
    if (local) {
      for (let i = 4; i <= 8; i++) await drop('perfect', i);
      await tv.waitForFunction(() => new Set(trace.blocks.map(Math.round)).size > 5);
      log('high-floor camera eases the base downward under delayed WebSocket delivery');
      await tv.emulateMedia({ reducedMotion: 'reduce' });
      await tv.evaluate(() => { trace.rings = 0; trace.debris = []; trace.shake = 0; trace.text = []; });
      await drop('perfect', 9);
      await tv.waitForFunction(() => trace.text.length > 0);
      await drop('cut', 10);
      assert.deepEqual(await tv.evaluate(() => [trace.rings, trace.debris.length, trace.shake]), [0, 0, 0]);
      log('reduced motion retains text and results without rings, shake or debris');
      await tv.emulateMedia({ reducedMotion: 'no-preference' });
    }
    const oldDebris = await tv.evaluate(() => trace.debris.length);
    await drop('miss'); await status(tv, '게임 오버');
    await tv.waitForFunction(n => trace.debris.length > n + 5, oldDebris);
    assert.equal(await host.evaluate(() => StackEye.snapshot().floors), local ? 10 : 3);
    await floor(tv, local ? 10 : 3);
    await host.locator('#watchOver').tap(); await host.locator('#watchStop').tap(); await status(tv, '관전이 종료됐어요');
    assert.deepEqual(errors, []); assert.deepEqual(requests, ['POST', 'DELETE']);
    assert.ok(outbound.filter(f => f !== 'h').every(f => Object.keys(JSON.parse(f)).sort().join() === 'blocks,floor,moving,perfect,state'));
    log('miss falls without adding a floor, revoke works, zero ranking POSTs or new payload fields');
  } finally {
    if (host) {
      const launch = host.locator('#watchLive:visible,#watchOver:visible').first();
      if (await launch.isVisible().catch(() => false)) await launch.tap({timeout: 1000}).catch(() => {});
      const stop = host.locator('#watchStop');
      if (await stop.isVisible().catch(() => false)) await stop.tap({timeout: 1000}).catch(() => {});
    }
    await browser.close();
  }
})().catch(e => { console.error('FAIL', e.name, e.stack?.match(/effects-e2e\.cjs:\d+:\d+/g)?.join(' ') || ''); process.exitCode = 1; });
