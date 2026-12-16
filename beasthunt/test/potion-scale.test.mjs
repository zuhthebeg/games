// Potion scaling (2026-12-16, user request #34632): a share of max HP, never below the
// old flat 50, flowing in faster for tougher hunters so the same share takes the same time.
import test from 'node:test';import assert from 'node:assert/strict';
import './monster-weapon-fixture.mjs';
const {QUESTS,POTION,potionHeal,healRate,ARMOR}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const Q=(id)=>QUESTS.find((q)=>q.id===id);
const sip=(maxHp,extra={})=>{const s=new Sim(Q('q9'),{v:1,weapon:'gs',w:{gs:3},armor:1,shards:0,mats:{},clears:{},...extra},1);const p=s.p;p.maxHp=maxHp;p.hp=1;let t=null;
 for(let i=0;i<600;i++){s.step({[p.id]:{potion:i===0}});if(t===null&&p.drank&&p.healLeft<=0)t=i;}return {healed:Math.round(p.hp-1),ticks:t};};

test('a beginner still gets the old 50, a late hunter gets 40% of max HP',()=>{
 assert.equal(potionHeal(100),50);assert.equal(potionHeal(125),50);assert.equal(potionHeal(350),140);assert.equal(potionHeal(460),184);
 const top=100+ARMOR[ARMOR.length-1].hp;assert.ok(potionHeal(top)/top>=POTION.frac-.01);
});
test('one sip heals that amount in the sim, the same time for 100 or 460 max HP',()=>{
 const a=sip(100),b=sip(460);assert.equal(a.healed,50);assert.equal(b.healed,184);
 assert.ok(b.ticks<=a.ticks+2,`${a.ticks} vs ${b.ticks} ticks`);assert.ok(healRate(460)>healRate(100));assert.equal(healRate(100),45);
});
test('a hit still cancels what has not flowed in yet',()=>{
 const s=new Sim(Q('q9'),{v:1,weapon:'gs',w:{gs:3},armor:1,shards:0,mats:{},clears:{}},1),p=s.p;p.maxHp=460;p.hp=1;
 for(let i=0;i<40;i++)s.step({[p.id]:{potion:i===0}});assert.ok(p.healLeft>0);p.inv=0;s.hurt(5,0,0,false);assert.equal(p.healLeft,0);
});
