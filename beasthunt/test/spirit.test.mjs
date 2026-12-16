// Hunter spirit (2026-12-16): a bar that fills from blows and perfect dodges, and a
// ten-second stand (no stamina spent, less damage, no knock-down) when let out.
import test from 'node:test';import assert from 'node:assert/strict';
import './monster-weapon-fixture.mjs';
const {QUESTS}=await import('../js/data.js');
const {Sim,neutralInput}=await import('../js/sim.js');
const S=await import('../js/spirit.js');
const I=await import('../js/i18n.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
const Q=(id)=>QUESTS.find((q)=>q.id===id);
function arena(){const s=new Sim(Q('q9'),save,7);s.m.x=0;s.m.z=0;s.p.x=0;s.p.z=6;return s;}
const events=(s)=>s.drainEvents().map((e)=>e.type);

test('a fresh hunter has no spirit field, so old snapshots stay the same',()=>{
 const s=arena();assert.equal('sp' in s.p,false);assert.equal('spT' in s.p,false);assert.equal('spirit' in neutralInput(),false,'the edge is only sent when pressed');
 for(let i=0;i<30;i++)s.step({});assert.equal('sp' in s.p,false);
});
test('landing blows fills the bar, heavier blows more, capped per blow',()=>{
 assert.equal(S.spiritGain(0),2);assert.ok(S.spiritGain(1)>S.spiritGain(.5));assert.equal(S.spiritGain(5),S.SPIRIT.hit[2]);
 const s=arena();s.hitMonster('body',10,0,0,1);assert.equal(s.p.sp,S.spiritGain(1));
 for(let i=0;i<40;i++)s.hitMonster('body',1,0,0,1);assert.equal(s.p.sp,100);assert.ok(events(s).includes('spiritFull'));
});
test('a perfect dodge fills a big piece',()=>{
 const s=arena();s.perfectDodge(0,0);assert.equal(s.p.sp,S.SPIRIT.just);
});
test('release needs a full bar; the stand spends no stamina and lasts ten seconds',()=>{
 const s=arena(),p=s.p;s.step({[p.id]:{spirit:true}});assert.equal(p.spT,undefined,'not full yet');
 p.sp=100;s.step({[p.id]:{spirit:true}});assert.ok(S.spiritOn(p,s.clock));assert.equal(p.sp,0);assert.ok(events(s).includes('spirit'));
 const st=p.st;s.step({[p.id]:{dodge:true,moveZ:127}});assert.equal(p.state,'roll');assert.equal(p.st,st,'roll is free');
 s.hitMonster('body',1,0,0,1);assert.equal(p.sp,0,'no gain while it runs');
 for(let i=0;i<Math.ceil(S.SPIRIT.dur*60)+2;i++)s.step({});assert.equal(S.spiritOn(p,s.clock),false);assert.equal('spT' in p,false);
});
test('during the stand a heavy blow staggers instead of knocking down, and hurts a quarter less',()=>{
 const a=arena(),b=arena();for(const s of [a,b]){s.p.hp=s.p.maxHp=1000;s.p.inv=0;}
 b.p.sp=100;b.releaseSpirit();b.p.inv=0;
 a.hurt(80,0,0,true);b.hurt(80,0,0,true);
 assert.equal(a.p.state,'down');assert.equal(b.p.state,'hit');
 const da=1000-a.p.hp,db=1000-b.p.hp;assert.ok(db<da&&db>=Math.round(da*.7),`${da} vs ${db}`);
});
test('it never changes damage dealt to the monster',()=>{
 const a=arena(),b=arena();b.p.sp=100;b.releaseSpirit();a.random=b.random=()=>.5;
 const ha=a.m.hp,hb=b.m.hp;a.hitMonster('body',100,0,0,1);b.hitMonster('body',100,0,0,1);assert.equal(ha-a.m.hp,hb-b.m.hp);
});
test('a knocked-down hunter cannot release; a staggered one shrugs it off',()=>{
 const s=arena(),p=s.p;p.sp=100;p.state='down';assert.equal(s.releaseSpirit(),false);
 p.state='hit';assert.equal(s.releaseSpirit(),true);assert.equal(p.state,'idle');
});
test('words in three languages',async()=>{
 const seen=new Set();for(let n=0;n<3;n++){seen.add(I.getLang());for(const k of ['spirit','spirit_full','spirit_key','spirit_key_t','c_spirit'])assert.notEqual(I.t(k),k,I.getLang()+':'+k);I.nextLang();}assert.equal(seen.size,3);
 const src=(await import('node:fs')).readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');assert.equal((src.match(/spirit_key_t:/g)||[]).length,3);
});
