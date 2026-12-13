// Hunt challenges: three goals per quest, bonus on first completion, medal on all three.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};globalThis.localStorage={getItem:()=>null,setItem(){}};
const {questGoals,goalsMet,goalsMask,earned,recordGoals,goalPart}=await import('../js/challenges.js');
const {QUESTS,MONSTERS}=await import('bh/data');
test('every quest has three goals, the break goal names a part the monster can lose',()=>{
 for(const q of QUESTS){const d=MONSTERS[q.mon],g=questGoals(q,d);assert.equal(g.length,3,q.id);assert.ok(d.brk[g[1].part]!=null,q.id+' '+g[1].part);assert.equal(goalsMask(q,d),7);}
 assert.equal(goalPart({brk:{head:1,arms:2,tail:3}}),'tail');assert.equal(goalPart({brk:{head:1,arms:2}}),'arms');assert.equal(goalPart({brk:{}}),null);
 assert.equal(questGoals({shards:1},{brk:{legs:1}}).length,2);
});
test('goals need the win; break and clean are read from the result',()=>{
 const q=QUESTS[0],d=MONSTERS[q.mon],part=goalPart(d);
 assert.equal(goalsMet(q,d,{win:false,broke:{[part]:true},carts:0}),0);
 assert.equal(goalsMet(q,d,{win:true,broke:{},carts:1}),1);
 assert.equal(goalsMet(q,d,{win:true,broke:{[part]:true},carts:1}),3);
 assert.equal(goalsMet(q,d,{win:true,broke:{},carts:0}),5);
});
test('first completion pays half the reward per goal, never twice; medal once',()=>{
 const q=QUESTS[0],d=MONSTERS[q.mon],part=goalPart(d),half=Math.round(q.shards*.5),c={n:0,best:1e9};
 let r=recordGoals(c,q,d,{win:true,broke:{},carts:2});assert.deepEqual([r.fresh,r.bonus,r.medal],[1,0,false]);
 r=recordGoals(c,q,d,{win:true,broke:{[part]:true},carts:1});assert.deepEqual([r.fresh,r.bonus,r.medal],[2,half,false]);
 r=recordGoals(c,q,d,{win:true,broke:{[part]:true},carts:0});assert.deepEqual([r.fresh,r.bonus,r.medal],[4,half,true]);
 r=recordGoals(c,q,d,{win:true,broke:{[part]:true},carts:0});assert.deepEqual([r.fresh,r.bonus,r.medal],[0,0,false]);
 assert.equal(earned(c),7);assert.equal(earned({n:3,best:1}),1);assert.equal(earned(undefined),0);
});
test('main.js records goals once per rewarded win and shows them in hub and result',()=>{
 const src=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8'),html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(src,/goals = recordGoals\(c, q, MONSTERS\[q\.mon\], res\); save\.shards \+= goals\.bonus;/);
 assert.equal((src.match(/recordGoals\(/g)||[]).length,1);
 for(const id of ['heroGoals','resGoals'])assert.ok(html.includes(`id="${id}"`)&&src.includes(`$('${id}')`),id);
 assert.match(src,/goalPips\(q\)/);assert.match(src,/chapterMedals\(q\.ch\)/);
});
test('goal text exists in every language',async()=>{
 const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
 for(const lang of ['D.ko','D.en',"D['zh-TW']"]){const line=src.split('\n').find(l=>l.startsWith('Object.assign('+lang+', { goals'));assert.ok(line,lang);for(const k of ['g_win','g_break','g_clean','g_new','medal','medal_get'])assert.ok(line.includes(k+':'),lang+' '+k);assert.ok(/g_break: '[^']*\{p\}/.test(line));}
});
