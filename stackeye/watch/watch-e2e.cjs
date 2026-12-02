// Loopback only. No browser scoring, external network, or third-party script execution.
const { chromium } = require('playwright');
const decode = require('jsqr');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:19349', api = '/v1/stackeye';
const result = s => console.log('PASS ' + s);
const status = (page, s) => page.waitForFunction(s => document.querySelector('#status').textContent === s, s, {timeout: 8000});
const state = (page, s) => page.waitForFunction(s => StackEye.snapshot().state === s, s);
(async () => {
  const browser = await chromium.launch();
  try {
    const publisher = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ko-KR' });
    const viewer = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const problems = [], http = [], upgrades = [0, 0], outbound = [[], []], socketPeers = [];
    let publisherDown = false;
    for (const [i, ctx] of [publisher, viewer].entries()) {
      await ctx.route('**/*', async route => {
        const req = route.request();
        if (!req.url().startsWith(base + '/')) { problems.push('external: ' + new URL(req.url()).origin); return route.abort(); }
        const u = new URL(req.url());
        assert.equal(u.hash, ''); assert.equal(req.headers().cookie, undefined);
        if (u.pathname.startsWith(api)) { http.push([i, req.method()]); if (publisherDown) return route.abort(); }
        return route.continue();
      });
      await ctx.routeWebSocket('ws://127.0.0.1:19349/v1/stackeye/socket', ws => {
        upgrades[i]++;
        const server = ws.connectToServer();
        socketPeers[i] = ws;
        ws.onMessage(data => { outbound[i].push(data); server.send(data); });
      });
    }
    const phone = await publisher.newPage(), tv = await viewer.newPage();
    for (const p of [phone, tv]) p.on('pageerror', e => problems.push(e.message));
    for (const dir of ['', 'en/', 'ja/', 'zh-tw/', 'es/', 'pt/', 'id/']) {
      const r = await phone.goto(`${base}/stackeye/${dir}`);
      assert.match(r.headers()['content-security-policy'], /script-src 'self';.*frame-ancestors 'none'/);
      await phone.locator('#watchStart').waitFor();
      assert.ok(await phone.locator('#rankBtn').isHidden());
      assert.equal(await phone.evaluate(() => typeof window.gtag), 'undefined');
      assert.equal(await phone.locator('#stage').evaluate(el => el.scrollWidth), 390);
    }
    assert.deepEqual([http, upgrades], [[], [0, 0]]); result('7 localized CSP pages; zero pre-opt-in relay calls, no wallet/analytics');
    await phone.goto(base + '/stackeye/');
    await phone.locator('#watchStart').tap();
    await phone.locator('#watchPanel canvas').waitFor();
    assert.ok(await phone.locator('#watchPanel').evaluate(el => el.getBoundingClientRect().right <= innerWidth));
    const raw = await phone.locator('#watchPanel canvas').evaluate(el => ({ w: el.width, h: el.height, data: [...el.getContext('2d').getImageData(0,0,el.width,el.height).data] }));
    const decoded = decode(new Uint8ClampedArray(raw.data), raw.w, raw.h)?.data;
    assert.match(decoded, /\/stackeye\/watch\/#ko\.[a-f0-9]{32}$/);
    await publisher.grantPermissions(['clipboard-read', 'clipboard-write']);
    await phone.locator('#watchCopy').tap();
    await phone.waitForFunction(() => document.querySelector('#watchPanel [role=status]').textContent === '링크를 복사했어요');
    assert.equal(await phone.evaluate(() => navigator.clipboard.readText()), decoded);
    await phone.locator('#watchClose').tap();
    const vr = await tv.goto(decoded);
    assert.match(vr.headers()['content-security-policy'], /script-src 'self';/);
    await status(tv, '플레이 대기 중');
    // Inject a denied external script element to confirm enforced CSP (network route must not fire).
    for (const p of [phone, tv]) await p.evaluate(() => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('No CSP rejection')), 2000);
      document.addEventListener('securitypolicyviolation', e => { if (e.blockedURI.startsWith('https://analytics.invalid/')) { clearTimeout(timer); resolve(); } }, { once: true });
      const s = document.createElement('script'); s.src = 'https://analytics.invalid/test.js'; document.head.append(s);
    }));
    await tv.locator('#full').click(); await tv.waitForFunction(() => !!document.fullscreenElement);
    assert.deepEqual(await tv.locator('canvas').evaluate(el => [el.clientWidth, el.clientHeight]), [1920, 1080]);
    result('local QR and clipboard match; independent TV context and CSP denial on both surfaces');
    await phone.touchscreen.tap(195, 440); await state(phone, 'play'); await status(tv, '실시간 관전');
    const first = await tv.locator('canvas').evaluate(c => c.getContext('2d').getImageData(500,700,900,250).data.reduce((a,n,i) => (a + n * (i % 251)) % 2147483647, 0));
    await tv.waitForFunction(first => { const c = document.querySelector('canvas'); return c.getContext('2d').getImageData(500,700,900,250).data.reduce((a,n,i) => (a + n * (i % 251)) % 2147483647, 0) !== first; }, first);
    assert.equal(outbound[0].length, 2);
    await phone.waitForFunction(() => { const s = StackEye.snapshot(); return Math.abs(s.cur.x - s.top.x) < 2; }, null, { timeout: 4000 });
    await phone.evaluate(() => document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true, pointerType:'mouse'})));
    await phone.waitForFunction(() => StackEye.snapshot().floors === 1);
    await status(tv, '퍼펙트');
    assert.deepEqual([http, upgrades], [[[0,'POST']], [1,1]]);
    await tv.reload(); await tv.waitForFunction(() => document.querySelector('#score').textContent === '1');
    result('transition push, floor/Perfect, movement between WS frames, reload; normal 1 POST + 2 upgrades');
    // Terminate each peer in turn; verify both recover without trying a new POST.
    for (const i of [1, 0]) {
      const old = upgrades[i];
      await socketPeers[i].close({code:1012});
      await status(tv, '실시간 관전');
      if (i === 1) await tv.waitForFunction(() => document.querySelector('#score').textContent === '1');
      else await phone.waitForFunction(() => !document.querySelector('#watchDetails').hidden && document.querySelector('#watchPanel [role=status]').textContent === '');
      assert.equal(upgrades[i], old + 1);
    }
    assert.deepEqual(http, [[0, 'POST']]);
    result('both browsers recover from a dropped socket with one new upgrade and no new create');
    await tv.mouse.click(960, 500); await tv.keyboard.press('Space');
    assert.equal(await phone.evaluate(() => StackEye.snapshot().floors), 1);
    await phone.waitForFunction(() => { const s = StackEye.snapshot(); return Math.abs(s.cur.x - s.top.x) > s.top.w + 10; });
    await phone.touchscreen.tap(195, 440); await state(phone, 'over'); await status(tv, '게임 오버');
    const payloads = outbound[0].filter(s => s !== 'h').map(JSON.parse);
    assert.ok(payloads.every(f => Object.keys(f).sort().join(',') === 'blocks,floor,moving,perfect,state'));
    await phone.locator('#watchOver').tap(); await phone.locator('#watchStop').tap(); await status(tv, '관전이 종료됐어요');
    const before = upgrades[1];
    await tv.reload(); await status(tv, '관전이 종료됐어요');
    assert.equal(upgrades[1] - before, 4);
    assert.deepEqual(outbound[1], []);
    assert.equal(await tv.evaluate(() => [typeof window.StackEye, localStorage.length + sessionStorage.length].join()), 'undefined,0');
    assert.deepEqual(http, [[0,'POST'],[0,'DELETE']]);
    result('stop revokes viewer; expired/revoked reload stops after exactly 4 upgrades; no viewer messages/storage');
    await phone.locator('#watchClose').tap(); publisherDown = true;
    await phone.locator('#watchOver').tap();
    await phone.waitForFunction(() => document.querySelector('#watchPanel [role=status]').textContent === '관전 연결을 만들지 못했어요');
    await phone.locator('#watchClose').tap(); await phone.locator('#retry').tap(); await state(phone, 'play');
    assert.deepEqual(problems, []);
    assert.deepEqual(http, [[0,'POST'],[0,'DELETE'],[0,'POST']]);
    result('create failure sends only one POST; isolated unranked game still retries offline');
  } finally { await browser.close(); }
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
