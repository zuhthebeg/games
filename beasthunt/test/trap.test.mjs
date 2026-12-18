// Shock trap (2026-12-18, round #25): bought before a solo hunt, set at the hunter's feet,
// it holds the beast for a while when it steps on it, and a held beast opens the finisher.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {TRAP,pickTrap,takeTrap,trapOfSave}=await import('../js/trap.js');
const {finishPart}=await import('../js/finish.js');
const q=QUESTS.find(x=>x.mon==='frost'&&!x.elite);
const base=()=>({v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3,hm:3,ln:3},armor:3,shards:500,mats:{},clears:{}});
const run=(s,n,inp={})=>{for(let i=0;i<n;i++)s.step(inp);};
const mk=(trap=true)=>{const save=base();if(trap)save.trap=1;const s=new Sim(q,save,7),p=s.p,m=s.m;p.hp=p.maxHp=1e6;m.x=0;m.z=20;m.state='idle';m.t=-99;p.x=0;p.z=0;return {s,p,m};};

test('bought in the hub for Luma, refunded on a second tap, taken by the next hunt', () => {
  const save=base();assert.equal(pickTrap(save),true);assert.equal(save.shards,500-TRAP.cost);assert.ok(trapOfSave(save));
  assert.equal(pickTrap(save),true);assert.equal(save.shards,500);assert.ok(!trapOfSave(save));
  const poor={...base(),shards:TRAP.cost-1};assert.equal(pickTrap(poor),false);assert.equal(poor.shards,TRAP.cost-1);
  pickTrap(save);assert.equal(takeTrap(save),true);assert.equal(takeTrap(save),false);
  assert.equal(mk(false).p.trap,undefined,'no trap, nothing in the sim');assert.equal(mk().p.trap,1);
});

test('set at the feet, it arms, holds the beast that steps on it, and opens the finisher', () => {
  const {s,p,m}=mk();s.events=[];s.step({[p.id]:{trap:true}});
  assert.ok(s.tr&&p.trap===undefined);assert.ok(JSON.stringify(s.events).includes('trapSet'));
  s.step({[p.id]:{trap:true}});assert.ok(s.tr,'only one');
  m.x=s.tr.x;m.z=s.tr.z+1;m.state='idle';s.updTrap();assert.notEqual(m.hold,'trap','not live yet');
  s.clock=s.tr.at+.01;s.updTrap();assert.equal(m.hold,'trap');assert.equal(m.state,'flinch');assert.equal(s.tr,undefined);
  assert.ok(Math.abs(m.dur-TRAP.hold)<1e-9);
  const h=finishPart(s.mParts());p.x=h.x;p.z=h.z+h.r+1.2;p.yaw=Math.PI;assert.equal(s.finishReady(p),true,'finisher while held');
  run(s,Math.ceil(TRAP.hold*60)+5);assert.notEqual(m.hold,'trap','lets go');
});

test('a far, flying or toppled beast does not trigger it; co-op neither sets it nor offers the button', () => {
  const {s,p,m}=mk();s.step({[p.id]:{trap:true}});s.clock=s.tr.at+1;
  m.x=0;m.z=20;s.updTrap();assert.ok(s.tr,'far');
  m.x=s.tr.x;m.z=s.tr.z;m.air=true;s.updTrap();assert.ok(s.tr,'air');delete m.air;
  s.setMon('topple',3,null);s.updTrap();assert.ok(s.tr,'topple');
  const c=mk();c.s.network={role:'owner',localId:c.p.id};assert.equal(c.s.placeTrap(),false);
  const main=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');assert.match(main,/if \(!session && typeof takeTrap === 'function' && takeTrap\(save\)\) persist\(\);/);
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for(const lang of ['ko','en','zh-TW'])assert.match(src,new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ trap_title: '[^']+'.*trap_hit: '[^']+', c_trap: '[^']+'`));
});
