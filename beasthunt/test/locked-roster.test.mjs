import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import{QUESTS,MONSTERS,questStars,questOpen,migrateClears}from'../js/data.js';
const source=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');const expression=source.match(/\$\('quests'\)\.innerHTML = ([\s\S]*?)\.join\(''\);/)[1]+".join('')";
function render(clears={}){const save={clears},before=JSON.stringify(save);const html=vm.runInNewContext(expression,{QUESTS,MONSTERS,questStars,save,sel:'q1',unlocked:q=>questOpen(q,save.clears),t:k=>k,fmtT:String});assert.equal(JSON.stringify(save),before);return html;}
function card(html,id){return html.match(new RegExp('<button[^>]*data-q="'+id+'"[^>]*>[\\s\\S]*?</button>'))[0];}
test('locked roster still identifies every monster including Warrok',()=>{const html=render();for(const q of QUESTS)assert.ok(card(html,q.id).includes('mon_'+q.mon),q.id+' must name its monster');});
test('naming locked Warrok does not grant quest access',()=>{const c=card(render(),'q7');assert.match(c,/<button[^>]*disabled/);assert.match(c,/class="[^"]*lock/);});
test('story order opens one quest at a time: beasts, reaper, the changed, then Warrok',()=>{assert.deepEqual(QUESTS.map(q=>q.id),['q9','q10','q11','q12','q1','q2','q3','q7']);assert.deepEqual(QUESTS.map(q=>q.ch),[1,1,1,1,2,2,2,3]);
 let clears={};for(const [i,q] of QUESTS.entries()){const h=render(clears);for(const [j,x] of QUESTS.entries()){if(j<=i)assert.doesNotMatch(card(h,x.id),/<button[^>]*disabled/,x.id);else assert.match(card(h,x.id),/<button[^>]*disabled/,x.id);}clears={...clears,[q.id]:{n:1,best:30}};}});
test('old-order saves keep every quest they could open; retired dusk clears fold into dawn',()=>{
 // Cleared old q1-q3 (Maw, Mutant, Pumpkinhulk): chapter 1 and the next quest, Warrok, are open.
 let h=render({q1:{n:1},q2:{n:1},q3:{n:1}});for(const id of ['q9','q10','q11','q12','q1','q2','q3','q7'])assert.doesNotMatch(card(h,id),/<button[^>]*disabled/,id);
 // A retired dusk clear counts as its dawn quest even before the save migrates.
 h=render({q6:{n:1}});assert.doesNotMatch(card(h,'q7'),/<button[^>]*disabled/);
 const c={q1:{n:2,best:90},q4:{n:3,best:70},q8:{n:1,best:300},q12:{n:1,best:200}};assert.equal(migrateClears(c),true);
 assert.deepEqual(c,{q1:{n:5,best:70},q7:{n:1,best:300},q12:{n:1,best:200}});assert.equal(migrateClears(c),false);
 for(const id of ['q4','q5','q6','q8'])assert.equal(QUESTS.some(q=>q.id===id),false,id);});
test('open roster keeps existing names and rewards',()=>{const html=render(Object.fromEntries(QUESTS.map(q=>[q.id,{n:1,best:20}])));for(const q of QUESTS){const c=card(html,q.id);assert.ok(c.includes('mon_'+q.mon));assert.ok(c.includes(String(q.shards)));assert.doesNotMatch(c,/<button[^>]*disabled/);}});
