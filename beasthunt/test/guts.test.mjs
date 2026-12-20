// Hunter's guts (2026-12-20): once per life, a blow that would knock the hunter out from 40% HP or
// more leaves them on 1 HP, knocked down. Chip damage never counts; it comes back after a faint.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim,GUTS}=await import('../js/sim.js');
const I=await import('../js/i18n.js');
const q=QUESTS.find(x=>x.id==='q1');
const save={v:1,weapon:'db',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const mk=()=>{const s=new Sim(q,save,7);Object.assign(s.p,{x:0,z:6,inv:0,state:'idle'});s.drainEvents();return s;};
const evs=(s)=>s.drainEvents().map(e=>e.type==='toast'?e.key:e.type);

test('a knockout blow from 40% HP or more leaves the hunter on 1 HP, knocked down, once', () => {
  const s=mk(),p=s.p;assert.equal(p.gu,undefined,'nothing in a fresh snapshot');
  assert.ok(s.hurt(1e6,0,0,true));
  assert.equal(p.hp,1);assert.equal(p.state,'down');assert.equal(p.gu,1);assert.equal(s.carts,0);
  const ev=evs(s);assert.ok(ev.includes('guts'),ev.join());
  // Back on its feet: the next knockout is a faint.
  Object.assign(p,{state:'idle',inv:0,hp:p.maxHp});assert.ok(s.hurt(1e6,0,0,true));
  assert.equal(p.state,'dead');assert.equal(s.carts,1);
});

test('below 40% HP, or by chip damage, there is no guts', () => {
  const a=mk();a.p.hp=Math.floor(a.p.maxHp*GUTS.need)-1;a.hurt(1e6,0,0,true);assert.equal(a.p.state,'dead');assert.equal(a.p.gu,undefined);
  const b=mk();b.p.hp=Math.ceil(b.p.maxHp*GUTS.need);b.hurt(1e6,0,0,false);assert.equal(b.p.hp,1,'a light knockout blow counts too');assert.equal(b.p.state,'down');
  const c=mk();c.hurt(1e6,0,0,false,'poison');assert.equal(c.p.state,'dead','venom does not count');
});

test('it comes back after a faint, and the HUD tag and words exist in every language', () => {
  const s=mk(),p=s.p;s.hurt(1e6,0,0,true);Object.assign(p,{state:'idle',inv:0});s.hurt(1e6,0,0,true);assert.equal(p.state,'dead');assert.equal(p.gu,1);
  for(let i=0;i<60*3&&p.state==='dead';i++)s.step({});
  assert.equal(p.state,'idle');assert.equal(p.gu,undefined,'ready again after the faint');
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.match(html,/id="gutsTag"/);assert.match(html,/id="gutsfx"/);
  const game=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');assert.match(game,/case 'guts':/);assert.match(game,/this\.gutsHud\(p\)/);
  for(let i=0;i<3;i++){I.nextLang();for(const k of ['guts','guts_tag'])assert.notEqual(I.t(k),k);}
});
