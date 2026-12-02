// Loopback integration only: first start the local Worker (19343) and static game (19342).
const { chromium } = require('playwright');
const decode = require('jsqr');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:19342', relay = 'http://127.0.0.1:19343/v1/stackeye';
const result = (s) => console.log('PASS ' + s);
const state = (page, s) => page.waitForFunction(s => StackEye.snapshot().state === s, s);
const status = (page, text) => page.waitForFunction(text => document.querySelector('#status').textContent === text, text);
(async () => {
  const browser = await chromium.launch();
  try {
    const contexts = await Promise.all([browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ko-KR' }),
      browser.newContext({ viewport: { width: 1920, height: 1080 } })]);
    const views = [], frames = [], failures = [], rank = [];
    let viewerDown = false, publisherDown = false, watchCalls = 0;
    for (const [i, ctx] of contexts.entries()) await ctx.route('**/*', async route => {
      const req = route.request(), url = req.url();
      if (url === relay) {
        if (i) {
          views.push(req.method());
          assert.equal(req.headers()['x-watch-publisher'], undefined);
          assert.equal(req.headers().cookie, undefined);
          if (viewerDown) return route.abort();
        } else {
          watchCalls++;
          if (req.method() === 'PUT') frames.push(req.postDataJSON());
          if (publisherDown) return route.abort();
        }
        return route.continue();
      }
      if (url.startsWith(base + '/')) return route.continue();
      if (url.startsWith('https://relay.cocy.io/api/rankings/stackeye')) {
        rank.push([i, req.method()]);
        return route.fulfill({ status: 503, contentType: 'application/json', body: '{}' });
      }
      if (i) failures.push('Unexpected viewer request resource: ' + new URL(url).origin);
      // Deny ALL off-loopback network, especially live scoring and third-party analytics.
      return route.abort();
    });
    const phone = await contexts[0].newPage(), tv = await contexts[1].newPage();
    phone.on('pageerror', e => failures.push(e.message)); tv.on('pageerror', e => failures.push(e.message));
    const locales = [['','관전 링크 만들기'], ['en/','Create watch link'], ['ja/','観戦リンクを作成'], ['zh-tw/','建立觀戰連結'], ['es/','Crear enlace para ver'], ['pt/','Criar link para assistir'], ['id/','Buat tautan penonton']];
    for (const [dir, text] of locales) {
      await phone.goto(`${base}/stackeye/${dir}`);
      await phone.getByRole('button', { name: text }).waitFor();
      assert.equal(await phone.locator('#stage').evaluate(el => el.scrollWidth), 390);
    }
    assert.equal(watchCalls, 0); result('7 localized mobile UIs, zero relay activity before opt-in');
    await phone.goto(base + '/stackeye/');
    await phone.locator('#watchStart').tap();
    await phone.locator('#watchPanel canvas').waitFor();
    assert.ok(await phone.locator('#watchPanel').evaluate(el => el.getBoundingClientRect().right <= innerWidth));
    const raw = await phone.locator('#watchPanel canvas').evaluate(el => ({ w: el.width, h: el.height, data: [...el.getContext('2d').getImageData(0,0,el.width,el.height).data] }));
    const decoded = decode(new Uint8ClampedArray(raw.data), raw.w, raw.h)?.data;
    assert.equal(await phone.locator('#watchDetails input').inputValue(), '');
    assert.match(decoded, /\/stackeye\/watch\/#ko\.[a-f0-9]{32}$/);
    await contexts[0].grantPermissions(['clipboard-read','clipboard-write']);
    await phone.locator('#watchCopy').tap();
    await phone.waitForFunction(() => document.querySelector('#watchPanel [role=status]').textContent === '링크를 복사했어요');
    assert.equal((await phone.evaluate(() => navigator.clipboard.readText())) === decoded, true);
    await phone.locator('#watchClose').tap();
    await tv.goto(decoded); await status(tv, '플레이 대기 중');
    await tv.locator('#full').click(); await tv.waitForFunction(() => !!document.fullscreenElement);
    assert.deepEqual(await tv.locator('canvas').evaluate(el => [el.clientWidth, el.clientHeight]), [1920, 1080]);
    result('local QR decoded to clipboard link; separate TV context joined and entered fullscreen');
    await phone.touchscreen.tap(195, 440); await state(phone, 'play');
    await status(tv, '실시간 관전');
    await phone.waitForFunction(() => { const s = StackEye.snapshot(); return Math.abs(s.cur.x - s.top.x) < 2; }, null, { timeout: 4000 });
    await phone.touchscreen.tap(195, 440);
    await tv.waitForFunction(() => document.querySelector('#score').textContent === '1');
    assert.ok(frames.some(f => f.perfect));
    assert.ok(new Set(frames.filter(f => f.moving).map(f => f.moving[0])).size > 2);
    assert.ok(frames.every(f => Object.keys(f).sort().join(',') === 'blocks,floor,moving,perfect,state'));
    await tv.reload(); await tv.waitForFunction(() => document.querySelector('#score').textContent === '1');
    viewerDown = true; await status(tv, '공유 연결이 끊겼어요. 다시 연결 중…');
    viewerDown = false; await tv.waitForFunction(() => !document.querySelector('#score').hidden);
    result('real movement/Perfect/floor, late join/reload, and network reconnect via local Worker');
    await tv.mouse.click(960, 500); await tv.keyboard.press('Space');
    assert.equal(await phone.evaluate(() => StackEye.snapshot().floors), 1);
    await phone.waitForFunction(() => { const s = StackEye.snapshot(); return Math.abs(s.cur.x - s.top.x) > s.top.w + 10; });
    await phone.touchscreen.tap(195, 440); await state(phone, 'over'); await status(tv, '게임 오버');
    await phone.locator('#watchOver').tap(); await phone.locator('#watchStop').tap(); await status(tv, '관전이 종료됐어요');
    await tv.reload(); await status(tv, '관전이 종료됐어요');
    assert.equal(await tv.locator('#score').isHidden(), true);
    assert.ok(views.length > 4 && views.every(m => m === 'GET'));
    assert.equal(await tv.evaluate(() => typeof window.StackEye), 'undefined');
    assert.equal(await tv.evaluate(() => localStorage.length + sessionStorage.length), 0);
    assert.ok(rank.some(([i, m]) => i === 0 && m === 'POST') && rank.every(([i]) => i === 0));
    result('stop revokes and clears late join; viewer inputs never play, write rankings, or persist token');
    await phone.locator('#watchClose').tap();
    publisherDown = true;
    await phone.locator('#watchOver').tap();
    await phone.waitForFunction(() => document.querySelector('#watchPanel [role=status]').textContent === '관전 연결을 만들지 못했어요');
    await phone.locator('#watchClose').tap(); await phone.locator('#retry').tap(); await state(phone, 'play');
    assert.deepEqual(failures, []); result('relay creation failure does not block solo retry; no viewer third-party requests');
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message); process.exitCode = 1; });
