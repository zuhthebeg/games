const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const source = 'data:text/javascript;base64,' + fs.readFileSync(require.resolve('./transport.js')).toString('base64');
async function harness(t, publish) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 10_000 });
  const old = { ws: globalThis.WebSocket, location: globalThis.location };
  globalThis.location = { origin: 'https://example.test', protocol: 'https:' };
  const attempts = [], events = [], sent = [];
  globalThis.WebSocket = class {
    static OPEN = 1;
    constructor(url, protocols) { this.url = url.href; this.protocols = protocols; attempts.push(this); }
    open() { this.readyState = 1; this.onopen(); }
    message(data) { this.onmessage({data}); }
    error() { this.onerror(); }
    terminal() { this.onclose({code:4000}); }
    close() { this.readyState = 3; }
    send(data) { sent.push(data); }
  };
  t.after(() => { globalThis.WebSocket = old.ws; globalThis.location = old.location; });
  const { connect } = await import(source);
  const read = '1'.repeat(32), write = '2'.repeat(64);
  const connection = connect({ read, ...(publish && { write }) }, {
    opened: () => events.push('open'), received: data => data === 'data',
    retrying: () => events.push('retry'), ended: () => events.push('end')
  });
  assert.equal(attempts[0].url, 'wss://example.test/v1/stackeye/socket');
  assert.deepEqual(attempts[0].protocols, ['stackeye-v2', read, ...(publish ? [write] : [])]);
  return { attempts, events, connection, sent, tick: n => t.mock.timers.tick(n) };
}
for (const [role, publish] of [['publisher', true], ['viewer', false]]) {
  test(`${role}: fast failures (including rejected upgrades) stop at 4 total attempts`, async t => {
    const { attempts, tick, events } = await harness(t, publish);
    for (const delay of [500,1000,2000]) { attempts.at(-1).error(); tick(delay); }
    attempts.at(-1).error(); tick(3_600_000);
    assert.equal(attempts.length, 4);
    assert.deepEqual(events, ['retry','retry','retry','end']);
  });
  test(`${role}: upgrades that never settle stop locally within 20 seconds`, async t => {
    const { attempts, tick, events } = await harness(t, publish);
    for (const n of [4000,500,4000,1000,4000,2000,4000,500]) tick(n);
    assert.equal(attempts.length, 4);
    assert.equal(events.at(-1), 'end');
    tick(3_600_000); assert.equal(attempts.length, 4);
  });
  test(`${role}: application recovery is bounded to 6 total upgrades`, async t => {
    const { attempts, tick, events } = await harness(t, publish);
    for (let i = 0; i < 6; ++i) {
      const ws = attempts.at(-1); ws.open(); ws.message('data'); ws.error(); tick(500);
    }
    tick(3_600_000);
    assert.equal(attempts.length, 6); assert.equal(events.at(-1), 'end');
  });
  test(`${role}: healthy uninterrupted session reaches local 30-minute expiry`, async t => {
    const { attempts, tick, events, connection } = await harness(t, publish);
    const ws = attempts[0]; ws.open(); ws.message('data');
    for (let i = 0; i < 179; ++i) { tick(10_000); ws.message('data'); }
    tick(9999); assert.deepEqual(events, ['open']);
    tick(1); assert.deepEqual(events, ['open','end']);
    assert.equal(connection.send('discard'), false);
    tick(10_000); assert.equal(attempts.length, 1);
  });
  test(`${role}: authoritative earlier deadline or terminal close gets no retries`, async t => {
    const { attempts, tick, events } = await harness(t, publish);
    const ws = attempts[0]; ws.open(); ws.message('t8000'); ws.message('t1800000');
    tick(7999); assert.deepEqual(events, ['open']);
    if (publish) ws.terminal(); else tick(1);
    tick(20_000); assert.deepEqual(events, ['open','end']); assert.equal(attempts.length, 1);
  });
}
