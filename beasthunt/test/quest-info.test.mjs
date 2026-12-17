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
test('difficulty stars, HP, damage, reward and recommended gear all rise along the story order',()=>{
 for(const q of QUESTS){const s=questStars(q);assert.ok(s>=1&&s<=5);assert.ok(QUEST_REC[q.id]>=1&&QUEST_REC[q.id]<=TIERS.length);}
 const eff=q=>({hp:MONSTERS[q.mon].hp*q.scale.hp,dmg:MONSTERS[q.mon].dmg*q.scale.dmg});
 for(let i=1;i<QUESTS.length;i++){const a=QUESTS[i-1],b=QUESTS[i];
  assert.ok(questStars(b)>=questStars(a),b.id);assert.ok(QUEST_REC[b.id]>=QUEST_REC[a.id],b.id);
  assert.ok(eff(b).hp>eff(a).hp,b.id+' hp');assert.ok(eff(b).dmg>eff(a).dmg,b.id+' dmg');assert.ok(b.shards>a.shards&&b.gold>a.gold,b.id+' reward');}
 assert.equal(questStars(QUESTS[0]),1);assert.equal(questStars(QUESTS.at(-1)),5);
});
test('every quest has a chapter label and a story line in all three languages',async()=>{
 const I=await import('../js/i18n.js');for(let n=0;n<3;n++){const lang=I.nextLang();
  for(const q of QUESTS)for(const k of ['ch'+q.ch,'qs_'+q.id,'mon_'+q.mon])assert.notEqual(I.t(k),k,lang+':'+k);}
});
test('settings sanitize, persist, and map graphics quality onto lowfx',()=>{
 assert.deepEqual(sanitize(null),{...DEFAULTS});
 assert.deepEqual(sanitize({sens:9,volume:-1,shake:.3,quality:'ultra',vibrate:0,invertY:'yes'}),{...DEFAULTS,sens:2,volume:0,vibrate:true});
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 saveSettings({...DEFAULTS,sens:1.4,invertY:true,shake:0,quality:'low'},storage);
 const s=loadSettings(storage);assert.equal(s.sens,1.4);assert.equal(s.quality,'low');assert.deepEqual(viewOf(s),{sens:1.4,invertY:true,shake:0,minimap:true});
 assert.deepEqual(loadSettings({getItem:()=>'{bad'}),{...DEFAULTS});
 assert.equal(qualityHref('https://game.cocy.io/beasthunt/?room=a','low'),'https://game.cocy.io/beasthunt/?room=a&lowfx=1');
 assert.equal(qualityHref('https://game.cocy.io/beasthunt/?lowfx=1','auto'),'https://game.cocy.io/beasthunt/');
 assert.equal(qualityHref('https://game.cocy.io/beasthunt/','auto'),null);
 assert.equal(qualityHref('https://game.cocy.io/beasthunt/?lowfx=1','low'),null);
});
test('every forge step a quest recommends can be paid from quests before it',async()=>{
 const {UPG,nodesAt}=await import('../js/data.js');
 for(const [i,q] of QUESTS.entries()){
  const drops=new Set(QUESTS.slice(0,i).flatMap(x=>lootTable(x).map(r=>r.k)));
  for(let tier=1;tier<QUEST_REC[q.id];tier++){
   for(const k of Object.keys(UPG[tier].a))assert.ok(drops.has(k),q.id+' armor needs '+k+' for tier '+(tier+1));
   // Weapons: at least one line of that rank is payable from earlier drops.
   assert.ok(nodesAt(tier+1).some(n=>Object.keys(n.mats).every(k=>drops.has(k))),q.id+' has no weapon line for rank '+(tier+1));
  }
  const income=QUESTS.slice(0,i).reduce((n,x)=>n+x.shards,0),cost=UPG.slice(1,QUEST_REC[q.id]).reduce((n,u)=>n+u.shards,0);
  assert.ok(income*2>=cost,q.id+' shards');
 }
});
