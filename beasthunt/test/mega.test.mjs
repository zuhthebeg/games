// Mega potion (2026-12-23, item round #68): bought in the prep tab, it shares the potion button.
// At half health or below (or with no potions left) a drink takes a mega potion: 2.2x the heal and
// full stamina. Above half health the ordinary potion goes first.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS,potionHeal}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {MEGA,pickMega,takeMega,megaOfSave,drinksMega}=await import('../js/mega.js');
const q=QUESTS.find(x=>x.id==='q1');
const base={v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const mk=(extra={})=>{const s=new Sim(q,{...base,...extra},3);s.m.x=80;s.m.z=80;return s;};
const drink=(s)=>{const ev=[];for(let i=0;i<5;i++)s.step({});s.step({[s.p.id]:{potion:true}});for(let i=0;i<120;i++){s.step({});for(const e of s.drainEvents())ev.push(e.type==='toast'?e.key:e.type);if(s.p.state==='idle'&&i>5)break;}return ev;};

test('the prep tab buys up to two and refunds them all at the limit; a solo hunt takes them', () => {
  const save={shards:MEGA.cost*2+7};
  assert.equal(pickMega(save),true);assert.equal(pickMega(save),true);assert.equal(megaOfSave(save),2);assert.equal(save.shards,7);
  assert.equal(pickMega(save),true);assert.equal(megaOfSave(save),0);assert.equal(save.shards,MEGA.cost*2+7);
  assert.equal(pickMega({shards:1}),false);
  pickMega(save);assert.equal(takeMega(save),1);assert.equal(save.mega,undefined);
  assert.equal(mk({mega:2}).p.mega,2);assert.equal(mk().p.mega,undefined);
});

test('above half health the ordinary potion goes first; at half or below the mega potion heals more and fills stamina', () => {
  const s=mk({mega:1}),p=s.p;p.hp=Math.round(p.maxHp*.7);
  const hp0=p.hp;drink(s);for(let i=0;i<300;i++)s.step({});
  assert.equal(p.potions,4);assert.equal(p.mega,1);
  const t=mk({mega:1}),r=t.p;r.hp=Math.round(r.maxHp*.2);r.st=10;
  const ev=drink(t);assert.equal(r.potions,5);assert.equal(r.mega,undefined);assert.ok(ev.includes('mega_drink'),ev.join());assert.equal(r.st>=99,true);
  const healed=()=>{const a=mk(),b=mk({mega:1});for(const x of [a,b]){x.p.hp=1;x.p.maxHp=1e6;}drink(a);drink(b);for(let i=0;i<600;i++){a.step({});b.step({});}return [a.p.hp-1,b.p.hp-1];};
  const [plain,mega]=healed();assert.ok(Math.abs(mega/plain-MEGA.heal)<.02,`${plain} ${mega}`);
  assert.ok(hp0>0);
});

test('with no ordinary potions left the mega potion still drinks; without either nothing happens', () => {
  const s=mk({mega:1}),p=s.p;p.potions=0;p.hp=Math.round(p.maxHp*.9);
  assert.equal(drinksMega(p),true);drink(s);assert.equal(p.mega,undefined);
  const t=mk(),r=t.p;r.potions=0;r.hp=Math.round(r.maxHp*.5);for(let i=0;i<5;i++)t.step({});t.step({[r.id]:{potion:true}});assert.notEqual(r.state,'drink');
});

test('the hub row, the departure and the HUD tag are wired', () => {
  const main=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8'),game=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8'),html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  assert.ok(main.includes('data-mega="1"'));assert.match(main,/typeof takeMega === 'function' && takeMega\(save\)/);
  assert.match(game,/this\.gutsHud\(p\);\n\s+this\.megaHud\?\.\(p\);/);assert.ok(html.includes('id="megaTag"'));
});
