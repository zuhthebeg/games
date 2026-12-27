// Pets (2026-12-15): three companions (attack, heal, disrupt) that level 1-30 with the hunter.
import test from 'node:test';
import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
import {Sim} from '../js/sim.js';
import {PETS,PET,petNeed,petLevel,petOf,petGain,petUnlocked,petSkills,ctlPara,healAmt} from '../js/pets.js';
import {encodeMonster,decodeMonster} from '../js/net/protocol.js';

const Q=QUESTS.find(q=>q.id==='q11');
const CLEARS={q12:{n:1,best:300},q17:{n:1,best:300},q19:{n:1,best:300}};
const xpFor=lv=>{let x=0;for(let l=1;l<lv;l++)x+=petNeed(l);return x;};
const save=(pet,lv=1,extra={})=>({weapon:'gs',w:{gs:8,db:1,bow:1,hm:1,ln:1},armor:3,we:{gs:'iron8'},clears:CLEARS,pet,pets:{[pet]:xpFor(lv)},...extra});
const run=(s,sec,each)=>{const out=[];for(let i=0;i<Math.round(sec*60)&&!s.over;i++){s.events=[];each?.(s,i);s.step({});out.push(...s.events);}return out;};
const near=s=>{s.p.x=0;s.p.z=4;};

test('levels, unlocks and experience',()=>{
 assert.deepEqual(petLevel(0),{lv:1,xp:0,need:8});
 assert.equal(petLevel(xpFor(5)).lv,5);assert.equal(petLevel(xpFor(10)).lv,10);assert.equal(petLevel(1e6).need,0);
 assert.equal(petUnlocked('reaper',{}),false);assert.equal(petUnlocked('reaper',CLEARS),true);
 assert.equal(petOf({pet:'reaper',clears:{}}),null,'a locked pet stays home');
 assert.deepEqual(petOf(save('lantern',7)),{kind:'lantern',lv:7});
 assert.deepEqual(petOf({pet:'pangolin',pets:{pangolin:xpFor(4)}}),{kind:'pangolin',lv:4},'a co-op loadout carries no clears');
 assert.equal(petGain(true,false),3);assert.equal(petGain(false,false),1);assert.equal(petGain(true,true),4);
 assert.deepEqual(petSkills('reaper',5).map(s=>s.on),[true,true,false]);
 assert.ok(ctlPara(10)>ctlPara(9)*1.8,'level 10 doubles paralysis');
});

test('a hunt without a pet keeps its snapshot free of pet state',()=>{
 const s=new Sim(Q,{weapon:'gs',w:{gs:8,db:1,bow:1,hm:1,ln:1},armor:3,we:{gs:'iron8'}},7);run(s,5);
 const snap=JSON.parse(JSON.stringify(s.snapshot()));assert.equal('pets' in snap,false);assert.equal('petOwn' in snap,false);
 const locked=new Sim(Q,{...save('reaper'),clears:{}},7);assert.equal(locked.pets,undefined);
});

test('the attack pet bites for a small share and builds crystal, deterministically',()=>{
 const a=new Sim(Q,save('reaper',1),7),b=new Sim(Q,save('reaper',1),7);near(a);near(b);
 const keep=s=>{s.p.hp=s.p.maxHp;};const ev=run(a,90,keep);run(b,90,keep);
 assert.equal(JSON.stringify(a.snapshot()),JSON.stringify(b.snapshot()),'same seed, same hunt');
 const hits=ev.filter(e=>e.type==='hit'&&e.pet);assert.ok(hits.length>20,'bites: '+hits.length);
 assert.ok(hits.every(e=>e.playerId==='p1'&&e.cls.startsWith('pet')));
 assert.ok(ev.some(e=>e.type==='proc'&&e.elem==='crystal'),'crystal status');
 const dmg=hits.reduce((n,e)=>n+e.damage,0);assert.ok(dmg<a.m.maxHp*.4,'a pet never carries the hunt: '+dmg);
});

test('level 5 and 10 open the flurry and the crystal burst',()=>{
 const s=new Sim(Q,save('reaper',10),7);near(s);const ev=run(s,100,s=>{s.p.hp=s.p.maxHp;});
 assert.ok(ev.some(e=>e.type==='proc'&&e.elem==='crystal'&&e.grade===3),'top-grade crystal');
 assert.ok(ev.some(e=>e.type==='petSkill'));
});

test('the disrupt pet paralyzes the beast and, from level 5, topples it',()=>{
 const s=new Sim(Q,save('pangolin',1),7);near(s);const ev=run(s,60,s=>{s.p.hp=s.p.maxHp;});
 assert.ok(ev.some(e=>e.type==='proc'&&e.elem==='thunder'),'paralysis');
 const t=new Sim(Q,save('pangolin',6),7);near(t);const ev2=run(t,120,s=>{s.p.hp=s.p.maxHp;});
 assert.ok(ev2.some(e=>e.type==='toast'&&e.key==='topple'),'topple');
});

test('the heal pet heals a low hunter, wards from level 5, and picks a faint up once at level 10',()=>{
 const s=new Sim(Q,save('lantern',5),7);s.p.hp=Math.round(s.p.maxHp*.3);const hp0=s.p.hp;s.p.z=-34;
 const ev=run(s,9);const h=ev.find(e=>e.type==='petHeal');assert.ok(h,'heal field');
 assert.ok(s.p.hp>=hp0+Math.round(healAmt(5)*s.p.maxHp)-2,`healed ${hp0} -> ${s.p.hp}`);
 assert.ok(s.p.petGuard>s.clock,'ward on');
 const r=new Sim(Q,save('lantern',10),7);r.p.hp=1;r.p.potions=0;r.clock=0;r.hurt(999,r.m.x,r.m.z,true);
 assert.ok(r.p.hp>0&&r.p.state!=='dead','revived');assert.equal(r.pets[0].rv,1);
 r.p.hp=1;r.p.inv=0;r.hurt(999,r.m.x,r.m.z,true);assert.equal(r.p.state,'dead','only once a hunt');
 const low=new Sim(Q,save('lantern',9),7);low.p.hp=1;low.hurt(999,low.m.x,low.m.z,true);assert.equal(low.p.state,'dead','not before level 10');
});

test('the beast sometimes turns on a pet, which lies down a while and gets up',()=>{
 const s=new Sim(Q,save('reaper',3),7);near(s);let down=null,up=false;
 run(s,240,(s,i)=>{s.p.hp=s.p.maxHp;const q=s.pets[0];if(q.st==='down'&&down==null)down=i;if(down!=null&&q.st!=='down'&&i>down)up=true;});
 assert.ok(down!=null,'a pet was hit');assert.ok(up,'and got up');
});

test('co-op: the world moves every pet, owners keep only their own support, the wire carries rows',()=>{
 const w=new Sim(Q,save('reaper',4),7,{role:'world',partySize:2});w.players[0].id='a';w.pets[0].id='a';w.addPlayer('b',{weapon:'bow',w:{gs:1,db:1,bow:3,hm:1,ln:1},armor:2,we:{},pet:'lantern',pets:{lantern:xpFor(10)}});
 assert.deepEqual(w.pets.map(p=>[p.id,p.k,p.lv]),[['a','reaper',4],['b','lantern',10]]);
 for(let i=0;i<30;i++)w.step({});
 const pkt=encodeMonster(w,1,'h'),dec=decodeMonster(JSON.parse(JSON.stringify(pkt)));
 assert.deepEqual(dec.pets.map(p=>[p.id,p.k,p.lv]),[['a','reaper',4],['b','lantern',10]]);
 assert.ok(dec.pets.every(p=>Number.isFinite(p.x)&&typeof p.st==='string'));
 const o=new Sim(Q,save('lantern',10),7,{role:'owner',localId:'b'});assert.equal(o.pets,undefined);assert.deepEqual(o.petOwn,{k:'lantern',lv:10,hc:4});
 const solo=new Sim(Q,{weapon:'gs',w:{gs:8,db:1,bow:1,hm:1,ln:1},armor:3,we:{gs:'iron8'}},7,{role:'world',partySize:2});
 assert.equal('pt' in encodeMonster(solo,1,'h').payload,false,'no pets, no extra wire');
});
