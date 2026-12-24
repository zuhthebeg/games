// Material trade: buy an upgrade's missing materials with Luma, only from monsters already hunted.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const T=await import('../js/trade.js');
const {QUESTS,UPG,FORGE}=await import('bh/data');

test('prices follow the quest reward and the part rarity', () => {
  const q9 = QUESTS.find(q => q.id === 'q9');
  assert.equal(T.matQuest('b_tail').id, 'q9');
  assert.equal(T.matPrice('b_hide'), Math.round(q9.shards * .3 / 10) * 10);
  assert.ok(T.matPrice('b_hide') < T.matPrice('b_fang') && T.matPrice('b_fang') < T.matPrice('b_horn') && T.matPrice('b_horn') < T.matPrice('b_tail'));
  assert.ok(T.matPrice('o_tail') > T.matPrice('b_tail'));
  // A rare part costs about one hunt's reward, so hunting stays the better deal.
  const P = { boar: 'm', frost: 'u', ember: 'h', warrok: 'w', bramble: 'b', legacy_frost: 'f', legacy_ember: 'e', reaper: 'c', weaver: 'v', gale: 'g', wyrm: 'd', crab: 'k', lantern: 'l', toad: 'a', pangolin: 'p', mammoth: 'z', hydra: 'x', golem: 'o' };
  for (const q of QUESTS) assert.ok(T.matPrice(P[q.mon] + '_tail') <= q.shards * 1.2, q.id);
  assert.equal(T.matPrice('nope_hide'), 0); assert.equal(T.matPrice('b_bogus'), 0);
});

test('every material an upgrade or forge asks for has a price', () => {
  const ks = new Set();
  for (const u of UPG) if (u) for (const k of Object.keys(u.a || {})) ks.add(k);
  for (const n of Object.values(FORGE)) for (const k of Object.keys(n.mats)) ks.add(k);
  for (const k of ks) assert.ok(T.matPrice(k) > 0, k);
});

test('only materials of hunted monsters are tradable; the quote lists the shortfall', () => {
  const mats = { b_hide: 3, b_tail: 1, v_hide: 2 }, have = { b_hide: 3 };
  let q = T.tradeQuote(mats, have, {});
  assert.equal(q.ok, false); assert.deepEqual(q.locked.sort(), ['b_tail', 'v_hide']);
  q = T.tradeQuote(mats, have, { q9: { n: 1 } });
  assert.equal(q.ok, false); assert.deepEqual(q.locked, ['v_hide']);
  q = T.tradeQuote(mats, have, { q9: { n: 1 }, q13: { n: 2 } });
  assert.equal(q.ok, true);
  assert.deepEqual(q.items.map(x => [x.k, x.n]), [['b_tail', 1], ['v_hide', 2]]);
  assert.equal(q.total, T.matPrice('b_tail') + 2 * T.matPrice('v_hide'));
  assert.equal(T.tradeQuote({ b_hide: 1 }, { b_hide: 5 }, {}).items.length, 0);
});

test('buying needs Luma for the trade and the forge cost; it changes nothing otherwise', () => {
  const clears = { q9: { n: 1 } }, q = T.tradeQuote({ b_tail: 1 }, {}, clears);
  const poor = { shards: q.total + 99, mats: {} };
  assert.equal(T.buyQuote(poor, q, 100), false); assert.deepEqual(poor, { shards: q.total + 99, mats: {} });
  const rich = { shards: q.total + 100, mats: { b_hide: 2 } };
  assert.equal(T.buyQuote(rich, q, 100), true); assert.deepEqual(rich, { shards: 100, mats: { b_hide: 2, b_tail: 1 } });
});

test('the forge offers the trade on weapons and armour', () => {
  const src = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(src, /data-tradenode/); assert.match(src, /data-tradeup/); assert.match(src, /buyQuote\(save, tradeQuote\(partsOf\(c\.mats\)/);
  const i18n = fs.readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8');
  for (const k of ['tr_btn', 'tr_btn_up', 'tr_short', 'tr_lock', 'tr_ready']) assert.equal(i18n.match(new RegExp(k + ':', 'g')).length, 3, k);
});

test('weapon trades fill one common unit, never rare parts or an empty pack',()=>{
 const clears=Object.fromEntries(QUESTS.map(q=>[q.id,{n:1}]));
 for(const n of Object.values(FORGE).filter(n=>n.rank>1)){
  const empty=T.tradeQuote(n.mats,{},clears,'weapon');
  assert.equal(empty.ok,false,n.id);
  const save={mats:{},shards:10000000};assert.equal(T.buyQuote(save,empty),false);assert.equal(save.shards,10000000);
  for(const [k,v] of Object.entries(n.mats)){
   const q=T.tradeQuote(n.mats,{...n.mats,[k]:v-1},clears,'weapon');
   assert.equal(q.ok,/_(hide|fang)$/.test(k),k);
   if(v>1)assert.equal(T.tradeQuote(n.mats,{...n.mats,[k]:v-2},clears,'weapon').ok,false);
  }
 }
});
