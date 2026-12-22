import {test} from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs', import.meta.url);
const {QUESTS, ELITE_QUESTS, FORGE, QUEST_REC, ELEMS, plusCost, lootTable} = await import('bh/data');
const {coreDrop, forgeDrops, coreCost, chooseCost} = await import('../js/forge-materials.js');
const {matSources} = await import('../js/mat-source.js');
const all = [...QUESTS,...ELITE_QUESTS];
const sources = k => matSources(k, all, q=>forgeDrops(q, lootTable), ()=>true, Infinity);

test('each hunt has a guaranteed affinity drop, with elite upgrades and intact part rewards',()=>{
  for(const q of all) {
    const reward = coreDrop(q);
    assert.ok(reward, q.mon);
    const rank = QUEST_REC[q.base || q.id];
    assert.equal(reward.k.at(-1), q.elite || rank>=15 ? '3' : rank>=6 ? '2' : '1', q.id);
    assert.equal(reward.n,q.elite?2:1);
    assert.deepEqual(forgeDrops(q, lootTable), [reward,...lootTable(q)]);
    if(q.elite) assert.equal(reward.k.slice(0,-1),coreDrop(QUESTS.find(base=>base.id===q.base)).k.slice(0,-1));
  }
  for(const el of ELEMS) for(const g of [1,2,3]) assert.ok(sources('core_'+el+g).length,el+g);
});
test('the full thunder picker includes caiman, shrimp and their elite hunts',()=>{
  const rows=sources('core_thunder3');
  for(const id of ['q41','q54','q41e','q54e']) assert.ok(rows.some(r=>r.q.id===id&&!r.cond),id);
  assert.ok(rows.length>4);
  assert.ok(sources('p_blade').every(s=>s.cond==='brk_arms'));
});
test('all recipes have sources, retain rare parts and currencies, and never consume both routes',()=>{
  for(const node of Object.values(FORGE)) {
    if(node.rank===1) {assert.equal(coreCost(node),null);continue;}
    for(const cost of [node,...Array.from({length:10},(_,i)=>plusCost(i,node.src,node.rank))]) {
      const alt=coreCost(node,cost);
      assert.ok(alt,node.id);
      assert.equal(alt.shards,cost.shards);
      assert.equal(alt.stones,cost.stones);
      const [key]=Object.keys(alt.mats);
      assert.ok(key.startsWith('core_'+node.elem),node.id);
      if(node.rank>=15)assert.equal(key.at(-1),'3');
      for(const [k,n] of Object.entries(cost.mats))assert.equal(alt.mats[k],/_(hide|fang)$/.test(k)?undefined:n);
      for(const k of Object.keys(alt.mats))assert.ok(sources(k).length,node.id+': '+k);
      assert.deepEqual(chooseCost(node,cost,{}),alt);
      assert.equal(chooseCost(node,cost,cost.mats),cost);
      assert.deepEqual(chooseCost(node,cost,cost.mats,'core'),alt);
      assert.equal(chooseCost(node,cost,alt.mats,'parts'),cost);
    }
  }
});
