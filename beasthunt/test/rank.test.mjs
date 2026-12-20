// Hunt rank (2026-12-20, content round): S to C from speed, faints and parts broken; S and A pay a
// share of the quest reward each time; the best letter stays on the quest's clear entry.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS,MONSTERS,TIME_LIMIT}=await import('../js/data.js');
const {RANK,huntRank,recordRank,rankLetter}=await import('../js/rank.js');
const I=await import('../js/i18n.js');
const q=QUESTS.find(x=>x.mon==='scarab'),def=MONSTERS.scarab;
const res=(time,carts,broke)=>({win:true,time,carts,broke,quest:q});

test('letters from speed, faints and breaks; a loss has none', () => {
  const all={head:true,arms:true,tail:true};
  assert.equal(huntRank(q,def,{win:false,time:100}),null);
  const s=huntRank(q,def,res(TIME_LIMIT*.3,0,all));assert.equal(s.grade,'S');assert.equal(s.score,100);assert.equal(s.bonus,Math.round(q.shards*.2));
  assert.equal(huntRank(q,def,res(TIME_LIMIT*.5,0,all)).grade,'S','330 s, clean, every part: 90');
  assert.equal(huntRank(q,def,res(TIME_LIMIT*.5,1,all)).grade,'A');assert.equal(huntRank(q,def,res(TIME_LIMIT*.5,1,all)).bonus,Math.round(q.shards*.1));
  const b=huntRank(q,def,res(TIME_LIMIT*.5,1,{head:true}));assert.equal(b.grade,'B');assert.equal(b.parts,10);assert.equal(b.bonus,0);
  assert.equal(huntRank(q,def,res(TIME_LIMIT*.9,2,{})).grade,'C');
  // A beast with nothing to break gets the break points for free.
  assert.equal(huntRank(q,{brk:{legs:1}},res(TIME_LIMIT*.3,0,{})).parts,RANK.parts);
});

test('the best letter is kept and only goes up', () => {
  const c={n:1,best:300};assert.equal(rankLetter(c),'');
  assert.equal(recordRank(c,huntRank(q,def,res(TIME_LIMIT*.9,2,{}))),true);assert.equal(rankLetter(c),'C');
  assert.equal(recordRank(c,huntRank(q,def,res(TIME_LIMIT*.3,0,{head:true,arms:true,tail:true}))),true);assert.equal(rankLetter(c),'S');
  assert.equal(recordRank(c,huntRank(q,def,res(TIME_LIMIT*.9,2,{}))),false);assert.equal(rankLetter(c),'S');
  assert.equal(rankLetter({r:9}),'');
});

test('result card, quest board and words are wired', () => {
  const main=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');
  assert.match(main,/huntRank\(q, MONSTERS\[q\.mon\], res\)/);assert.match(main,/recordRank\(c, rk\)/);assert.match(main,/class="rrank/);assert.match(main,/rankLetter\(c\)/);
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.match(html,/\.rrank\{/);
  for(let i=0;i<3;i++){I.nextLang();for(const k of ['rank_score','rank_new','rank_parts'])assert.notEqual(I.t(k),k);}
});
