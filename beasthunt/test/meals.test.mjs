// Pre-hunt meals (2026-12-17): one paid meal, eaten by the next hunt.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {MEALS,MEAL_COST,MEAL_IDS,pickMeal,eatMeal,mealOfSave}=await import('../js/meals.js');
const q9=QUESTS.find(q=>q.id==='q9');
const sv=(meal)=>({v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{},...(meal?{meal}:{})});

test('buying, swapping and cancelling a meal moves Luma exactly once; short Luma changes nothing', () => {
  const s={shards:MEAL_COST+50};
  assert.ok(pickMeal(s,'stew'));assert.equal(s.meal,'stew');assert.equal(s.shards,50);
  assert.ok(pickMeal(s,'dango'));assert.equal(s.meal,'dango');assert.equal(s.shards,50,'swap refunds the first');
  assert.ok(pickMeal(s,'dango'));assert.equal(s.meal,undefined);assert.equal(s.shards,MEAL_COST+50,'cancel refunds');
  const poor={shards:MEAL_COST-1};assert.equal(pickMeal(poor,'stew'),false);assert.deepEqual(poor,{shards:MEAL_COST-1});
  assert.equal(pickMeal(s,'cake'),false);
  pickMeal(s,'broth');assert.equal(eatMeal(s),'broth');assert.equal(mealOfSave(s),null);assert.equal(eatMeal(s),null);
});

test('the eaten meal shapes the hunter: stew adds health, dango refills stamina faster, broth speeds red health', () => {
  const base=new Sim(q9,sv(),7),stew=new Sim(q9,sv('stew'),7);
  assert.equal(stew.p.maxHp,base.p.maxHp+MEALS.stew.hp);assert.equal(base.p.meal,undefined);assert.equal(stew.p.meal,'stew');
  const regen=(meal)=>{const s=new Sim(q9,sv(meal),7),p=s.p;s.m.state='idle';s.m.t=-99;p.st=10;p.stDelay=0;for(let i=0;i<30;i++)s.step({});return p.st;};
  assert.ok(regen('dango')>regen(null)+3,`${regen('dango')} > ${regen(null)}`);
  const red=(meal)=>{const s=new Sim(q9,sv(meal),7),p=s.p;s.m.state='idle';s.m.t=-99;p.x=40;p.z=-40;s.hurt(30,p.x+1,p.z,false);const r0=p.rh;for(let i=0;i<120;i++)s.step({});return [r0,p.rh??0];};
  const [b0,b1]=red(null),[m0,m1]=red('broth');
  assert.ok(b0>0&&m0>0,'red health appears');assert.ok(b0-b1<1e-6||b1>=b0-1e-6,'no flow yet after 2 s without the broth');assert.ok(m1<m0,'broth flows back after 1.2 s');
});

test('a bad meal id is ignored; meals are named in all three languages and sent to co-op partners', () => {
  assert.equal(new Sim(q9,sv('cake'),7).p.meal,undefined);
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for(const id of MEAL_IDS)for(const lang of ['ko','en','zh-TW'])assert.match(src,new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ meal_title:[^\\n]*meal_${id}: '[^']+'`));
  assert.match(fs.readFileSync(new URL('../js/net/coop.js',import.meta.url),'utf8'),/meal:this\.save\.meal/);
});
