// Weakness oil (2026-12-20, item round): up to two flasks bought before a solo hunt; a press
// coats the weapon with the beast's weakest element for 60 s, so blows hit at least that hard.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS,ELEM_WEAK,elemMult}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {OIL,pickOil,takeOil,oilOfSave,oilElem}=await import('../js/oil.js');
const I=await import('../js/i18n.js');
const q=QUESTS.find(x=>x.mon==='scarab');
const base=()=>({v:1,weapon:'db',w:{gs:3,db:3,bow:3,kt:3,hm:3,ln:3},armor:3,shards:500,mats:{},clears:{}});
const mk=(n=2)=>{const save=base();if(n)save.oil=n;const s=new Sim(q,save,7);s.p.state='idle';s.drainEvents();return s;};
const evs=(s)=>s.drainEvents().map(e=>e.type==='toast'?e.key:e.type);

test('bought one at a time up to two, refunded all when full, taken by the next hunt', () => {
  const save=base();
  assert.equal(pickOil(save),true);assert.equal(oilOfSave(save),1);assert.equal(save.shards,500-OIL.cost);
  assert.equal(pickOil(save),true);assert.equal(oilOfSave(save),2);
  assert.equal(pickOil(save),true);assert.equal(oilOfSave(save),0);assert.equal(save.shards,500);
  const poor={...base(),shards:OIL.cost-1};assert.equal(pickOil(poor),false);assert.equal(poor.shards,OIL.cost-1);
  pickOil(save);assert.equal(takeOil(save),1);assert.equal(save.oil,undefined);assert.equal(oilOfSave({oil:9}),OIL.n,'clamped');
});

test('it picks the weakest element of every beast that has one', () => {
  assert.equal(oilElem(ELEM_WEAK.scarab),'ice');assert.equal(oilElem({fire:1.3,ice:1.35}),'ice');assert.equal(oilElem({fire:.8}),null);assert.equal(oilElem(undefined),null);
  for(const [mon,w] of Object.entries(ELEM_WEAK)){const e=oilElem(w);if(e)assert.ok(w[e]>1,mon);}
});

test('a press coats the weapon for 60 s: blows hit at the weakness multiplier, then it wears off', () => {
  const s=mk(),p=s.p;assert.equal(p.oil,2);assert.equal(p.oilT,undefined);
  const plain=s.elemFactor(p);s.step({p1:{oil:true}});
  assert.equal(p.oilE,'ice');assert.equal(p.oil,1);assert.ok(evs(s).includes('oil_on_ice'));
  assert.equal(s.elemFactor(p),Math.max(plain,elemMult('scarab','ice')));assert.match(s.elemCls(p,s.elemFactor(p)),/el-ice/);
  s.step({p1:{oil:true}});assert.equal(p.oil,undefined,'a second press uses the second flask and restarts the timer');
  s.clock=p.oilT+.01;s.step({});assert.equal(p.oilT,undefined);assert.ok(evs(s).includes('oil_off'));assert.equal(s.elemFactor(p),plain);
});

test('no flask, co-op, or a beast with no weakness: nothing happens; words in every language; HUD wired', () => {
  const a=mk(0);a.step({p1:{oil:true}});assert.equal(a.p.oilT,undefined);
  const b=mk();b.network={role:'owner',localId:b.p.id};assert.equal(b.coatOil(),false);assert.equal(b.p.oil,2);
  const c=mk();c.q={...c.q,mon:'nothing'};assert.equal(c.coatOil(),false);assert.equal(c.p.oil,2);assert.ok(evs(c).includes('oil_none'));
  for(let i=0;i<3;i++){I.nextLang();for(const k of ['oil_title','oil_cost','oil_name','oil_d','c_oil','oil_none','oil_off','oil_on_fire','oil_on_ice','oil_on_thunder','oil_on_poison','oil_on_crystal'])assert.notEqual(I.t(k),k,k);}
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.match(html,/data-act="oil"/);
  const main=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');assert.match(main,/takeOil\(save\)/);assert.match(main,/data-oil/);
  const input=fs.readFileSync(new URL('../js/input.js',import.meta.url),'utf8');assert.match(input,/KeyX: 'oil'/);
});
