import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
const {Coop}=await import('../js/net/coop.js');
const {QUESTS,ELITE_QUESTS,PAIR,monsterElems,elemMult}=await import('bh/data');
const member=uid=>Object.assign(Object.create(Coop.prototype),{uid,roster:{hostUser:'host'},profiles:new Map(),save:{},selectedQuest:QUESTS[0].id});
test('only the current host advertises the selected target; no guest unlock dependency',()=>{
 const host=member('host'),guest=member('guest');
 assert.deepEqual(guest.lobbyTargets(),[]);
 assert.ok(!Object.hasOwn(guest.profile(),'target'));
 for(const q of [...QUESTS,...ELITE_QUESTS]){
  host.selectedQuest=q.id;guest.profiles.set('host',host.profile());
  assert.deepEqual(guest.lobbyTargets(),[q]);assert.deepEqual(host.lobbyTargets(),[q]);
  const weak=monsterElems(q.mon).weak.map(e=>elemMult(q.mon,e));
  assert.ok(weak.length&&weak.every((v,i)=>v>1&&(!i||weak[i-1]>=v)));
 }
 host.pair=true;guest.profiles.set('host',host.profile());
 assert.deepEqual(guest.lobbyTargets().map(q=>q.id),PAIR);
 guest.profiles.set('guest',{target:'pair'});guest.profiles.set('host',{target:'bogus'});
 assert.deepEqual(guest.lobbyTargets(),[]);
 guest.roster.hostUser='other';assert.deepEqual(guest.lobbyTargets(),[]);
});
