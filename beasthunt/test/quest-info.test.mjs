import test from 'node:test';import assert from 'node:assert/strict';
import {QUESTS,MONSTERS,rollLoot,lootTable,questStars,QUEST_REC,TIERS} from '../js/data.js';
import {sanitize,loadSettings,saveSettings,qualityHref,viewOf,DEFAULTS} from '../js/settings.js';
// Every broke combination: the drop list names exactly the materials rollLoot can award.
test('quest drop table matches rollLoot for every quest and break combination',()=>{
 for(const q of QUESTS){
  const d=MONSTERS[q.mon],parts=['head','arms','tail'].filter(k=>d.brk[k]!=null),table=lootTable(q),keys=new Set(table.map(x=>x.k));
  for(let mask=0;mask<1<<parts.length;mask++){
   const broke=Object.fromEntries(parts.map((k,i)=>[k,!!(mask>>i&1)]));
   for(const r of [()=>.1,()=>.9]){
    const loot=rollLoot(q,broke,r);for(const k of Object.keys(loot))assert.ok(keys.has(k),q.id+' '+k);
    const guaranteed=table.filter(x=>!x.cond&&!/_(hide|fang)$/.test(x.k));for(const x of guaranteed)assert.ok(loot[x.k]>=1,q.id+' '+x.k);
   }
  }
 }
});
test('difficulty stars stay in 1..5, rise with rank and recommended tiers exist',()=>{
 for(const q of QUESTS){const s=questStars(q);assert.ok(s>=1&&s<=5);assert.ok(QUEST_REC[q.id]>=1&&QUEST_REC[q.id]<=TIERS.length);}
 const by=id=>questStars(QUESTS.find(q=>q.id===id));
 assert.equal(by('q1'),1);assert.ok(by('q4')>by('q1'));assert.ok(by('q6')>=by('q3'));assert.ok(by('q8')>=by('q7'));
});
test('settings sanitize, persist, and map graphics quality onto lowfx',()=>{
 assert.deepEqual(sanitize(null),{...DEFAULTS});
 assert.deepEqual(sanitize({sens:9,volume:-1,shake:.3,quality:'ultra',vibrate:0,invertY:'yes'}),{...DEFAULTS,sens:2,volume:0,vibrate:true});
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 saveSettings({...DEFAULTS,sens:1.4,invertY:true,shake:0,quality:'low'},storage);
 const s=loadSettings(storage);assert.equal(s.sens,1.4);assert.equal(s.quality,'low');assert.deepEqual(viewOf(s),{sens:1.4,invertY:true,shake:0});
 assert.deepEqual(loadSettings({getItem:()=>'{bad'}),{...DEFAULTS});
 assert.equal(qualityHref('https://game.cocy.io/beasthunt/?room=a','low'),'https://game.cocy.io/beasthunt/?room=a&lowfx=1');
 assert.equal(qualityHref('https://game.cocy.io/beasthunt/?lowfx=1','auto'),'https://game.cocy.io/beasthunt/');
 assert.equal(qualityHref('https://game.cocy.io/beasthunt/','auto'),null);
 assert.equal(qualityHref('https://game.cocy.io/beasthunt/?lowfx=1','low'),null);
});
