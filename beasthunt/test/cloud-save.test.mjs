// Cloud save: signed-in accounts only, never drops other games' data, asks before
// replacing progress either way.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CloudSave, decide, isBlank, CLOUD_KEY, META_KEY } from '../js/cloud-save.js';

const prog = (n = 1) => ({ v: 1, shards: 100 * n, mats: { a: n }, clears: { q1: { n, best: 90 } } });
const blank = { v: 1, shards: 0, mats: {}, clears: {} };
const jwt = (p) => 'h.' + Buffer.from(JSON.stringify(p)).toString('base64url') + '.s';
function rig({ login = true, cloud, local = prog(), meta, others = { enhance: { lv: 3 } } } = {}) {
  const store = new Map([['cocy_auth_token', jwt(login ? { sub: 'u1' } : { userId: 'g1', isAnonymous: true })]]);
  if (meta) store.set(META_KEY, JSON.stringify(meta));
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
  const server = { gold: 5, ...others, ...(cloud ? { [CLOUD_KEY]: cloud } : {}) }, puts = [];
  // The wallet may not have loaded the account blob yet: _gameData starts empty.
  const wallet = { isLoggedIn: login, DATA_API: 'https://x/api/user/data', gold: 5, _gameData: {}, onChange() {}, async _save() { puts.push(JSON.parse(JSON.stringify({ gold: this.gold, ...this._gameData }))); Object.assign(server, puts.at(-1)); } };
  const seen = { choice: null, adopted: null };
  let t = 1000;
  const c = new CloudSave({ wallet: () => wallet, getSave: () => local, storage, now: () => ++t, delay: 0,
    fetchFn: async () => ({ ok: true, json: async () => JSON.parse(JSON.stringify(server)) }),
    onChoice: (kind, remote) => { seen.choice = [kind, remote]; }, onAdopt: (s) => { seen.adopted = s; } });
  return { c, wallet, server, puts, seen, storage, store };
}

test('blank saves and decisions', () => {
  assert.ok(isBlank(blank)); assert.ok(isBlank(null)); assert.ok(!isBlank(prog()));
  const cloud = { v: 1, at: 50, save: prog(2) };
  assert.equal(decide({ local: prog(), uid: null, cloud }), 'none');
  assert.equal(decide({ local: prog(), uid: 'u1' }), 'push');
  assert.equal(decide({ local: blank, uid: 'u1' }), 'none');
  assert.equal(decide({ local: prog(), meta: { uid: 'u2' }, uid: 'u1' }), 'askUp');
  assert.equal(decide({ local: blank, uid: 'u1', cloud }), 'adopt');
  assert.equal(decide({ local: prog(2), uid: 'u1', cloud }), 'synced');
  assert.equal(decide({ local: prog(), uid: 'u1', cloud }), 'ask');
  assert.equal(decide({ local: prog(), meta: { uid: 'u1', cloudAt: 50, at: 60 }, uid: 'u1', cloud }), 'push');
  assert.equal(decide({ local: prog(), meta: { uid: 'u1', cloudAt: 40, at: 60 }, uid: 'u1', cloud }), 'ask', 'cloud changed on another device');
});

test('guests never touch the account store', async () => {
  const r = rig({ login: false }); r.wallet.isLoggedIn = false;
  r.c.start(1, 1); await new Promise((f) => setTimeout(f, 5));
  r.c.queue(); await r.c.flush();
  assert.equal(r.puts.length, 0); assert.equal(r.c.state, 'guest');
});

test('first sign-in uploads this device and keeps other games in the same blob', async () => {
  const r = rig();
  await r.c.check('u1');
  assert.equal(r.puts.length, 1);
  assert.deepEqual(r.server[CLOUD_KEY].save, prog()); assert.deepEqual(r.server.enhance, { lv: 3 }, 'other game data kept');
  assert.equal(r.c.state, 'on');
  r.c.queue(); await new Promise((f) => setTimeout(f, 5));
  assert.equal(r.puts.length, 2, 'later saves upload');
});

test('a new device takes the account save; differing progress asks first', async () => {
  const cloud = { v: 1, at: 5, save: prog(3) };
  const a = rig({ cloud, local: blank }); await a.c.check('u1');
  assert.deepEqual(a.seen.adopted, prog(3)); assert.equal(a.puts.length, 0);
  a.c.queue(); await new Promise((f) => setTimeout(f, 5)); assert.equal(a.puts.length, 0, 'no upload while adopting');
  const b = rig({ cloud, local: prog(1) }); await b.c.check('u1');
  assert.equal(b.seen.choice[0], 'ask'); assert.equal(b.puts.length, 0);
  await b.c.choose('device', cloud); assert.deepEqual(b.server[CLOUD_KEY].save, prog(1));
  const c = rig({ cloud, local: prog(1) }); await c.c.check('u1'); c.c.choose('cloud', cloud);
  assert.deepEqual(c.seen.adopted, prog(3));
  const d = rig({ cloud, local: prog(1) }); await d.c.check('u1'); d.c.choose(null, cloud); d.c.queue();
  await new Promise((f) => setTimeout(f, 5)); assert.equal(d.puts.length, 0, 'later: nothing uploads');
});

test('a device save made under another account is not uploaded without asking', async () => {
  const r = rig({ meta: { uid: 'other' } }); await r.c.check('u1');
  assert.equal(r.seen.choice[0], 'askUp'); assert.equal(r.puts.length, 0);
});
