// Ironbark jerky (2026-12-24, item round #80): a fourth meal that cuts damage taken by 12%.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {MEALS,MEAL_IDS,mealCut,pickMeal}=await import('../js/meals.js');
const q9=QUESTS.find(q=>q.id==='q9');
const sv=(meal)=>({v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{},...(meal?{meal}:{})});

test('jerky is a fourth meal, bought like the others', () => {
  assert.ok(MEAL_IDS.includes('jerky')); assert.equal(MEALS.jerky.cut,.88);
  const s={shards:500}; assert.ok(pickMeal(s,'jerky')); assert.equal(s.meal,'jerky');
  assert.equal(mealCut({meal:'jerky'}),.88); assert.equal(mealCut({meal:'stew'}),1); assert.equal(mealCut(null),1);
});

test('the same blow hurts the jerky hunter 12% less, and its max health is unchanged', () => {
  const hit=(meal)=>{const s=new Sim(q9,sv(meal),7),p=s.p;s.m.state='idle';s.m.t=-99;p.x=40;p.z=-40;const h=p.hp;s.hurt(60,p.x+1,p.z,false);return [h-p.hp,p.maxHp];};
  const [b,bm]=hit(null),[j,jm]=hit('jerky');
  assert.ok(b>0&&j>0); assert.ok(j<b,`${j} < ${b}`); assert.ok(Math.abs(j-Math.round(b*.88))<=1,`${j} ~ ${b}*.88`); assert.equal(jm,bm);
});

test('the cut is on damage taken only (the sim reads it in hurt, next to the spirit cut)', () => {
  const sim=fs.readFileSync(new URL('../js/sim.js',import.meta.url),'utf8');
  assert.match(sim,/if \(stand\) dmg = Math\.max\(1, Math\.round\(dmg \* SPIRIT\.cut\)\);\n\s+if \(p\.meal === 'jerky'\) dmg = Math\.max\(1, Math\.round\(dmg \* mealCut\(p\)\)\);/);
  assert.equal((sim.match(/mealCut\(/g)||[]).length,1,'used once, in hurt');
});
