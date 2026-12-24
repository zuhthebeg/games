// Endgame (2026-12-14): +1..+10 plus upgrades for top gear, and elite hunts that pay the
// enhancement stones those upgrades need.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {QUESTS,ATK,ARMOR,MONSTERS,FORGE,ELITE,ELITE_QUESTS,ELITE_OPEN,STONE,PLUS,PLUS_MAX,PLUS_RATE,PLUS_PITY,POISON_DOOM,plusCost,plusGrade,bigChance,plusStrikes,doomTime,doomLoot,plusChance,weaponPlus,armorPlus,plusAtk,questById,eliteOpen,eliteUnlocked,eliteStones,rollLoot,lootTable,SIZE} from '../js/data.js';
import {Sim} from '../js/sim.js';

const W={gs:15,db:1,bow:1,hm:1,ln:1};
const top=(extra={})=>({weapon:'gs',w:{...W},we:{gs:'fire15'},armor:ARMOR.length,...extra});

test('every story quest has one elite version, pitched at endgame strength',()=>{
 assert.equal(ELITE_QUESTS.length,QUESTS.length);
 for(const e of ELITE_QUESTS){
  const q=questById(e.base),d=MONSTERS[e.mon];
  assert.equal(e.id,q.id+'e');assert.equal(e.mon,q.mon);assert.equal(e.elite,true);assert.equal(questById(e.id),e);
  assert.ok(e.scale.hp*d.hp>=ELITE.hp-1e-6&&e.scale.hp*d.hp>=q.scale.hp*d.hp,e.id);
  assert.ok(e.scale.dmg*d.dmg>=ELITE.dmg-1e-6&&e.scale.dmg>=q.scale.dmg,e.id);
  assert.ok(e.scale.spd>q.scale.spd,e.id);assert.ok(e.shards>=ELITE.shards&&e.shards>=q.shards,e.id);
  // Heart crystals only where the story quest pays one (the old b/f/e gems would migrate away).
  assert.equal(!!e.gem,!!q.gem,e.id);
 }
 assert.equal(questById('nope'),null);
});

test('elites open after the last story quest, for monsters already cleared',()=>{
 const e=questById('q9e');
 assert.equal(eliteUnlocked({}),false);assert.equal(eliteOpen(e,{q9:{n:3}}),false);
 assert.equal(eliteOpen(e,{q9:{n:3},[ELITE_OPEN]:{n:1}}),true);
 assert.equal(eliteOpen(questById('q13e'),{q9:{n:3},[ELITE_OPEN]:{n:1}}),false,'q13 not cleared');
 assert.equal(eliteOpen(questById('q9'),{q9:{n:3},[ELITE_OPEN]:{n:1}}),false,'story quests are not elites');
});

test('only elites drop stones: two, plus one per broken part and one for a king',()=>{
 for(const q of QUESTS)assert.equal(rollLoot(q,{head:true,arms:true,tail:true},()=>.3)[STONE],undefined,q.id);
 assert.equal(eliteStones({},1),2);assert.equal(eliteStones({head:true,tail:true},1),4);assert.equal(eliteStones({head:true,arms:true,tail:true},SIZE.king),6);
 const g=questById('q22e');assert.equal(rollLoot({...g,size:1},{head:true},()=>.3)[STONE],3);
 assert.equal(rollLoot({...questById('q9e'),size:1},{},()=>.3).b_gem,undefined,'no legacy gem');
 for(const e of ELITE_QUESTS)assert.equal(lootTable(e)[0].k,STONE);
});

test('plus costs climb, +1..+5 never fail, and a failure only raises the next chance',()=>{
 let shards=0,stones=0;
 for(let n=0;n<PLUS_MAX;n++){const c=plusCost(n,'ice');assert.ok(c.stones>=1&&c.shards>shards);shards=c.shards;stones+=c.stones;assert.deepEqual(Object.keys(c.mats),['core_ice3']);}
 assert.equal(plusCost(PLUS_MAX,'ice'),null);assert.ok(stones>=25&&stones<=40,'about ten elite hunts per item: '+stones);
 for(let n=0;n<5;n++){assert.equal(PLUS_RATE[n],1);assert.equal(plusChance(n),1);}
 for(let n=5;n<PLUS_MAX;n++){assert.ok(PLUS_RATE[n]<1&&PLUS_RATE[n]<PLUS_RATE[n-1]);assert.equal(plusChance(n),PLUS_RATE[n]);assert.equal(plusChance(n,1),Math.round((PLUS_RATE[n]+PLUS_PITY)*100)/100);}
});

test('lower-rank weapons plus cheaper, with no enhancement stones',()=>{
 for(let n=0;n<PLUS_MAX;n++){
  const lo=plusCost(n,'ice',1),mid=plusCost(n,'ice',8),hi=plusCost(n,'ice',15);
  assert.equal(lo.stones,0);assert.equal(mid.stones,0);assert.ok(hi.stones>=1);
  assert.ok(lo.shards<mid.shards&&mid.shards<hi.shards);
 }
 assert.deepEqual(plusCost(0,'none',1).mats,{},'iron has no materials');
});

test('plus grows the element effect: rare big hits, volleys and a poison doom clock',()=>{
 assert.equal(plusGrade(1,0),1);assert.equal(plusGrade(1,6),2);assert.equal(plusGrade(15,10),2,'everyday grade never reaches the big one');
 for(const r of [1,6,11,15]){let prev=0;for(let n=0;n<=PLUS_MAX;n++){const b=bigChance(r,n);assert.ok(b>=prev&&b<=.4,r+'/'+n+':'+b);prev=b;}}
 assert.ok(bigChance(1,0)<=.05&&bigChance(15,10)<=.4&&bigChance(15,10)>bigChance(1,10));
 assert.equal(plusStrikes(7),1);assert.equal(plusStrikes(8),2);assert.equal(plusStrikes(10),3);
 assert.equal(doomTime(1,0),POISON_DOOM.max);assert.ok(doomTime(15,10)<doomTime(15,0)&&doomTime(15,0)<doomTime(1,0));assert.ok(doomTime(15,10)>=POISON_DOOM.min);
 assert.deepEqual(doomLoot({a:3,b:1,c:2}),{a:1,c:1});
});

test('a doom clock kills the monster when it runs out and halves the loot',()=>{
 const s=new Sim({...questById('q1'),size:1},{weapon:'gs',w:{gs:1,db:1,bow:1,hm:1,ln:1},armor:1},3);
 const full=(()=>{const t=new Sim({...questById('q1'),size:1},{weapon:'gs',w:{gs:1,db:1,bow:1,hm:1,ln:1},armor:1},3);t.win=true;return t.result().loot;})();
 s.m.doom=s.clock+.05;s.m.doomPid=s.players?.[0]?.id??s.p?.id;
 for(let i=0;i<20&&s.m.hp>0;i++)s.step({});
 assert.equal(s.m.hp<=0,true);assert.equal(s.doomed,true);
 const r=s.result();assert.equal(r.doom,true);
 const a=Object.values(full).reduce((x,y)=>x+y,0),b=Object.values(r.loot).reduce((x,y)=>x+y,0);assert.ok(b<=a,'fewer materials');
});

test('plus counts on the equipped weapon and the armor',()=>{
 assert.equal(weaponPlus(top({wp:{gs:{fire15:4}}})),4);
 assert.equal(weaponPlus(top({wp:{gs:{ice15:4}}})),0,'another node');
 assert.equal(weaponPlus({...top({wp:{gs:{fire14:4}}}),w:{...W,gs:14},we:{gs:'fire14'}}),4,'rank 14 too');
 assert.equal(weaponPlus(top({wp:{gs:{fire15:99}}})),PLUS_MAX,'clamped');
 assert.equal(armorPlus(top({ap:3})),3);assert.equal(armorPlus({...top({ap:3}),armor:ARMOR.length-1}),3,'any armor tier keeps its plus');
 assert.equal(plusAtk(15,0),ATK[14]);assert.equal(plusAtk(15,10),Math.round(ATK[14]*(1+PLUS.atk*10)));
});

test('the sim reads plus into attack, defense, HP and element build-up',()=>{
 const q=questById('q22'),base=new Sim(q,top(),3),plus=new Sim(q,top({wp:{gs:{fire15:5}},ap:4}),3);
 assert.equal(base.p.plus,undefined);assert.equal(base.p.aplus,undefined,'plain saves keep their snapshots');
 assert.equal(plus.atk,plusAtk(15,5));assert.ok(plus.atk>base.atk);
 assert.equal(plus.arm.def,base.arm.def+PLUS.def*4);assert.equal(plus.p.maxHp,base.p.maxHp+PLUS.hp*4);
 // Same hits build more fire on the plussed weapon.
 for(const s of [base,plus])for(let i=0;i<5;i++)s.elemBuild(s.p,100);
 assert.ok(plus.m.eb.fire>base.m.eb.fire*1.15);
 // A co-op partner joins with their own plus.
 const w=new Sim(q,top(),3,{role:'world',partySize:2});const o=w.addPlayer('b',top({wp:{gs:{fire15:2}}}));assert.equal(o.plus,2);
});

test('an elite sim is tougher, faster and pays stones on a win',()=>{
 const e=new Sim({...questById('q9e'),size:1},top(),7),n=new Sim({...questById('q9'),size:1},top(),7);
 assert.ok(e.m.maxHp>=ELITE.hp&&e.m.maxHp>n.m.maxHp*10);assert.ok(e.hr.spd>n.hr.spd);
 e.win=true;e.m.broke.head=true;assert.equal(e.result().loot[STONE],3);
});

test('co-op: elite quests resolve from the plan, partners send their plus, and the version moved',()=>{
 const coop=fs.readFileSync(new URL('../js/net/coop.js',import.meta.url),'utf8'),proto=fs.readFileSync(new URL('../js/net/protocol.js',import.meta.url),'utf8');
 assert.ok(!coop.includes('QUESTS.find(q=>q.id===plan.quest)'));assert.ok(coop.includes('questById(plan.quest)'));
 assert.ok(coop.includes('wp:')&&coop.includes('ap:'));assert.match(proto,/VERSION = 155;/);
 const claims=fs.readFileSync(new URL('../js/net/claims.js',import.meta.url),'utf8');assert.ok(claims.includes('plusAtk(player.tier,player.plus)'));
});
