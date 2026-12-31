import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import{QUESTS,MONSTERS,questStars,questOpen,migrateClears,keptOpen}from'../js/data.js';
const source=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');const expression=source.match(/cards\.innerHTML = (?=visible\.map\()([\s\S]*?)\.join\(''\);/)[1]+".join('')";
function render(clears={}){const save={clears},before=JSON.stringify(save);const html=vm.runInNewContext(expression,{visible:QUESTS,boardMode:"all",MONSTERS,questStars,save,sel:'q1',unlocked:q=>questOpen(q,save.clears),t:k=>k,fmtT:String,chapterMedals:()=>'',lockHint:q=>'why_'+q.id,goalPips:()=>''});assert.equal(JSON.stringify(save),before);return html;}
function card(html,id){return html.match(new RegExp('<button[^>]*data-q="'+id+'"[^>]*>[\\s\\S]*?</button>'))[0];}
test('locked roster still identifies every monster including Warrok',()=>{const html=render();for(const q of QUESTS)assert.ok(card(html,q.id).includes('mon_'+q.mon),q.id+' must name its monster');});
test('naming locked Warrok does not grant quest access',()=>{const c=card(render(),'q7');assert.match(c,/<button[^>]*disabled/);assert.match(c,/class="[^"]*lock/);assert.match(c,/<span class="qlk">why_q7<\/span>/,'a locked card says how to open it');});
test('story opens one at a time through Atlas, then forty-seven side hunts',()=>{assert.deepEqual(QUESTS.map(q=>q.id),['q9','q13','q23','q10','q14','q11','q12','q1','q2','q3','q7','q27','q15','q16','q17','q18','q19','q20','q21','q22','q24','q25','q26','q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44','q45','q46','q47','q48','q49','q50','q51','q52','q53','q54','q55','q56','q57','q58','q59','q60','q61','q62','q63','q64','q65','q66','q67','q68','q69','q70','q71','q72','q73','q74']);assert.deepEqual(QUESTS.map(q=>q.ch),[1,1,1,1,1,1,1,2,2,2,3,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5]);
 let clears={};for(const [i,q] of QUESTS.entries()){const h=render(clears);for(const [j,x] of QUESTS.entries()){if(j<=i || ((x.id==="q29"||x.id==="q30"||x.id==="q31"||x.id==="q32"||x.id==="q33"||x.id==="q34"||x.id==="q35"||x.id==="q36"||x.id==="q37"||x.id==="q38"||x.id==="q39"||x.id==="q40"||x.id==="q41"||x.id==="q42"||x.id==="q43"||x.id==="q44"||x.id==="q45"||x.id==="q46"||x.id==="q47"||x.id==="q48"||x.id==="q49"||x.id==="q50"||x.id==="q51"||x.id==="q52"||x.id==="q53"||x.id==="q54"||x.id==="q55"||x.id==="q56"||x.id==="q57"||x.id==="q58"||x.id==="q59"||x.id==="q60"||x.id==="q61"||x.id==="q62"||x.id==="q63"||x.id==="q64"||x.id==="q65"||x.id==="q66"||x.id==="q67"||x.id==="q68"||x.id==="q69"||x.id==="q70"||x.id==="q71"||x.id==="q72"||x.id==="q73"||x.id==="q74") && clears.q26))assert.doesNotMatch(card(h,x.id),/<button[^>]*disabled/,x.id);else assert.match(card(h,x.id),/<button[^>]*disabled/,x.id);}clears={...clears,[q.id]:{n:1,best:30}};}});
test('old-order saves keep every quest they could open; retired dusk clears fold into dawn',()=>{
 // Cleared old q1-q3 (Maw, Mutant, Pumpkinhulk): chapter 1 and the next quest, Warrok, are open.
 let h=render({q1:{n:1},q2:{n:1},q3:{n:1}});for(const id of ['q9','q13','q23','q10','q14','q11','q12','q1','q2','q3','q7'])assert.doesNotMatch(card(h,id),/<button[^>]*disabled/,id);
 // A retired dusk clear counts as its dawn quest even before the save migrates.
 h=render({q6:{n:1}});assert.doesNotMatch(card(h,'q7'),/<button[^>]*disabled/);
 const c={q1:{n:2,best:90},q4:{n:3,best:70},q8:{n:1,best:300},q12:{n:1,best:200}};assert.equal(migrateClears(c),true);
 assert.deepEqual(c,{q1:{n:5,best:70},q7:{n:1,best:300},q12:{n:1,best:200}});assert.equal(migrateClears(c),false);
 for(const id of ['q4','q5','q6','q8'])assert.equal(QUESTS.some(q=>q.id===id),false,id);});
test('open roster keeps existing names and rewards',()=>{const html=render(Object.fromEntries(QUESTS.map(q=>[q.id,{n:1,best:20}])));for(const q of QUESTS){const c=card(html,q.id);assert.ok(c.includes('mon_'+q.mon));assert.ok(c.includes(String(q.shards)));assert.doesNotMatch(c,/<button[^>]*disabled/);}});
test('a save from before the Swamp Weaver keeps the quest it had open; new saves meet the weaver first',()=>{
 // Cleared only q9 under the old order: q10 was open. It stays open through the recorded list, and q13 opens too.
 const keep=keptOpen({q9:{n:1}});assert.deepEqual(keep,['q9','q10']);
 const q=(id)=>QUESTS.find((x)=>x.id===id);
 assert.equal(questOpen(q('q10'),{q9:{n:1}},keep),true);assert.equal(questOpen(q('q13'),{q9:{n:1}},keep),true);
 // A new player who clears q9 now faces the weaver before the snowfield.
 assert.equal(questOpen(q('q10'),{q9:{n:1}},[]),false);assert.equal(questOpen(q('q13'),{q9:{n:1}},[]),true);
 // main.js records the list once, only for saves written before this change.
 const main=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');assert.match(main,/if \(!Array\.isArray\(s\.open\)\) migrated\.open = keptOpen\(migrated\.clears\)/);assert.match(main,/open: \[\] \}\);/);assert.match(main,/const persist = \(\) => \{ recordOpen\(save\);/);});
