// Material sources (2026-12-17): a short material lists the hunts that drop it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {matSources,SRC_MAX}=await import('../js/mat-source.js');
const {QUESTS,ELITE_QUESTS,lootTable,STONE,PREFIX}=await import('../js/data.js');
const all=[...QUESTS,...ELITE_QUESTS];

test('a reaper tail comes from the reaper hunt, by cutting the tail, story before elite', () => {
  const k=PREFIX.reaper+'_tail',l=matSources(k,all,lootTable,()=>true);
  assert.ok(l.length>0&&l.length<=SRC_MAX);
  assert.equal(l[0].q.mon,'reaper');assert.equal(l[0].q.elite,undefined);assert.equal(l[0].cond,'brk_tail');
  const e=l.findIndex(s=>s.q.elite);if(e>=0)assert.ok(l.slice(0,e).every(s=>!s.q.elite));
});
test('sure drops come first, locked hunts after open ones, stones only from elite hunts', () => {
  const k=PREFIX.reaper+'_hide',l=matSources(k,all,lootTable,q=>!q.elite);
  assert.equal(l[0].cond,null);assert.equal(l[0].open,true);
  const s=matSources(STONE,all,lootTable,()=>false);assert.ok(s.length&&s.every(x=>x.q.elite&&!x.open));
  assert.deepEqual(matSources('no_such_mat',all,lootTable,()=>true),[]);
});
test('every short material in the hub costs can open its sources', () => {
  const src=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');
  // Weapon, plus and resistance costs share costChips (2026-12-25); the rest keep their own rows.
  assert.match(src,/<span class="\$\{st\}"\$\{srcAt\(x\.k, st !== 'no'\)\}>/);
  assert.equal((src.match(/'ok' : 'no'\}"\$\{srcAt\(/g)||[]).length+(src.match(/'ok':'no'\}"\$\{srcAt\(/g)||[]).length,5);
  for(const k of ['src_title','src_sure','src_locked','src_none'])assert.match(fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8'),new RegExp(`D\\['zh-TW'\\], \\{ ${k}|${k}: '[^']+', src|, ${k}: '`));
});
