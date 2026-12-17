// Tech roll (2026-12-17): a dodge press after a knockdown lands rolls the hunter straight
// back up (away from the monster with no stick), instead of lying there for 1.15 s.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim,TECH}=await import('../js/sim.js');
const q9=QUESTS.find(q=>q.id==='q9');
const mk=(weapon='gs')=>{const s=new Sim(q9,{v:1,weapon,w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}},7);const p=s.p,m=s.m;
  m.x=0;m.z=0;m.state='idle';m.t=-99;p.x=0;p.z=-6;p.hp=p.maxHp=1e6;p.st=100;p.state='down';p.t=0;p.kbx=0;p.kbz=-13;return s;};
const press=(s)=>{const id=s.p.id;s.step({[id]:{dodge:true}});};
const run=(s,n)=>{for(let i=0;i<n;i++)s.step({});};

test('a dodge press once the hunter hits the ground rolls out, away from the monster, and costs a roll', () => {
  const s=mk(),p=s.p,ev=[];run(s,Math.ceil(TECH.min*60));const st=p.st;press(s);
  for(const e of s.drainEvents())ev.push(e.type??e.t??e[0]??e);
  assert.equal(p.state,'roll');assert.ok(p.st<st,'stamina spent');
  assert.ok(Math.abs(Math.atan2(Math.sin(p.yaw),Math.cos(p.yaw))-Math.PI)<.2||Math.abs(Math.cos(p.yaw)+1)<.05,`rolls away (yaw ${p.yaw})`);
  run(s,40);assert.ok(p.z<-6,'moved away');
});

test('too early, or out of stamina, the hunter stays down; without a press the old get-up stands', () => {
  const s=mk();press(s);assert.equal(s.p.state,'down');run(s,10);assert.equal(s.p.state,'down','an early press is not kept past its buffer');
  const t=mk();t.p.st=0;run(t,30);press(t);assert.equal(t.p.state,'down');
  const u=mk();run(u,Math.ceil(1.15*60)+1);assert.equal(u.p.state,'idle');
});

test('with the katana and no stick it still rolls (no ground parry); the toast is named in all three languages', () => {
  const s=mk('kt');run(s,30);press(s);assert.equal(s.p.state,'roll');
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for(const lang of ['ko','en','zh-TW'])assert.match(src,new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ tech: '[^']+', tech_hint: '[^']+'`));
});
