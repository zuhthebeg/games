// Flash orb (2026-12-18, round #29): up to two bought before a solo hunt; a thrown orb bursts
// after a short fuse and blinds a beast that faces it (shorter each time), or drops a flier.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {FLASH,pickFlash,takeFlash,flashOfSave,flashBlind,flashSeen,flashPos}=await import('../js/flash.js');
const q=QUESTS.find(x=>x.mon==='frost'&&!x.elite);
const base=()=>({v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3,hm:3,ln:3},armor:3,shards:500,mats:{},clears:{}});
// Beast 8 m ahead of the hunter, facing him (yaw π looks toward -z).
const mk=(n=2)=>{const save=base();if(n)save.flash=n;const s=new Sim(q,save,7),p=s.p,m=s.m;p.hp=p.maxHp=1e6;m.x=0;m.z=8;m.yaw=Math.PI;m.state='idle';m.t=-99;m.hp=m.maxHp;p.x=0;p.z=0;p.yaw=0;p.state='idle';return {s,p,m};};
const pop=(s)=>{s.clock=s.fb.at+.001;s.updFlash();};

test('bought one at a time up to two, refunded all when full, taken by the next hunt', () => {
  const save=base();
  assert.equal(pickFlash(save),true);assert.equal(flashOfSave(save),1);assert.equal(save.shards,500-FLASH.cost);
  assert.equal(pickFlash(save),true);assert.equal(flashOfSave(save),2);assert.equal(save.shards,500-2*FLASH.cost);
  assert.equal(pickFlash(save),true);assert.equal(flashOfSave(save),0);assert.equal(save.shards,500);
  const poor={...base(),shards:FLASH.cost-1};assert.equal(pickFlash(poor),false);assert.equal(poor.shards,FLASH.cost-1);
  pickFlash(save);assert.equal(takeFlash(save),1);assert.equal(takeFlash(save),0);assert.equal(save.flash,undefined);
  assert.equal(flashOfSave({flash:9}),FLASH.n,'clamped');
  assert.equal(mk(0).p.flash,undefined,'none bought, nothing in the sim');assert.equal(mk(2).p.flash,2);
});

test('thrown at the beast it bursts after the fuse and blinds it, shorter each time', () => {
  const {s,p,m}=mk();s.events=[];s.step({[p.id]:{flash:true}});
  assert.ok(s.fb);assert.equal(p.flash,1);assert.ok(JSON.stringify(s.events).includes('flashThrow'));
  s.step({[p.id]:{flash:true}});assert.equal(p.flash,1,'one in the air at a time');
  const mid=flashPos(s.fb,(s.fb.t0+s.fb.at)/2);assert.ok(mid.y>1.4,'it arcs');
  assert.ok(Math.hypot(s.fb.x-m.x,s.fb.z-m.z)<.5,'lands at the beast');
  s.events=[];pop(s);assert.equal(s.fb,undefined);assert.ok(JSON.stringify(s.events).includes('flashPop'));
  assert.equal(m.state,'flinch');assert.equal(m.hold,'flash');assert.ok(Math.abs(m.dur-FLASH.blind[0])<1e-9);
  m.state='idle';delete m.hold;m.t=-99;s.step({[p.id]:{flash:true}});pop(s);
  assert.ok(Math.abs(m.dur-FLASH.blind[1])<1e-9,'second is shorter');assert.equal(p.flash,undefined,'used up');
  assert.ok(flashBlind(9)===FLASH.blind.at(-1)&&flashBlind(1)>flashBlind(2));
});

test('a flying beast falls; one looking away is not blinded', () => {
  const a=mk();a.s.step({[a.p.id]:{flash:true}});a.m.air=true;a.m.y=3;pop(a.s);
  assert.equal(a.m.state,'topple');assert.ok(Math.abs(a.m.dur-FLASH.down)<1e-9);assert.ok(!a.m.air);
  const b=mk();b.m.yaw=0;b.s.step({[b.p.id]:{flash:true}});b.s.fb.x=0;b.s.fb.z=2;b.s.events=[];pop(b.s);
  assert.notEqual(b.m.state,'flinch');assert.ok(JSON.stringify(b.s.events).includes('flash_miss'));assert.equal(b.s.fl,undefined);
  assert.equal(flashSeen(0,0,0,0,10),true);assert.equal(flashSeen(0,0,Math.PI,0,10),false);assert.equal(flashSeen(0,0,Math.PI,0,1),true,'too close to miss');
});

test('co-op neither throws nor shows the button; the hunt takes the bought orbs', () => {
  const c=mk();c.s.network={role:'owner',localId:c.p.id};assert.equal(c.s.throwFlash(),false);assert.equal(c.p.flash,2);
  const main=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');assert.match(main,/if \(!session && typeof takeFlash === 'function' && takeFlash\(save\)\) persist\(\);/);
  const game=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');assert.match(game,/flash \| 0\) > 0 && !this\.sim\.network/);
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for(const lang of ['ko','en','zh-TW'])assert.match(src,new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ flash_title: '[^']+'.*flash_miss: '[^']+', c_flash: '[^']+'`));
});
