// Quest unlock by weapon rank (user 2026-12-25: "15무기인게도 못잡는 몬스터가 잇는게 좀 이상해").
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import * as D from '../js/data.js';
const {QUESTS,QUEST_REC,FORGE,ELITE_QUESTS,eliteOpen,questOpen,questGate,questRec,topWeaponRank,SIDE_GATE}=D;
const at=id=>QUESTS.find(q=>q.id===id),node=r=>Object.keys(FORGE).find(id=>FORGE[id].rank===r);
const save=(rank,clears={},open=[])=>({wo:{gs:[node(1)],bow:[node(1),node(rank)]},clears,open});
const open=(s,q)=>questOpen(q,s.clears,s.open,topWeaponRank(s));
test('the best owned weapon of any type counts, and a bare save is rank 1',()=>{
 assert.equal(topWeaponRank(save(15)),15);assert.equal(topWeaponRank(save(6)),6);
 for(const s of [undefined,{},{wo:{gs:['nope']}},{wo:{gs:null}}])assert.equal(topWeaponRank(s),1);
});
test('a rank-15 weapon opens every story quest, Stalactite Wing included, with nothing cleared',()=>{
 for(const q of QUESTS)assert.equal(open(save(15),q),true,q.id);
});
test('a lower weapon opens the quests up to its rank and no more',()=>{
 for(let r=1;r<=14;r++)for(const q of QUESTS)assert.equal(open(save(r),q),QUEST_REC[q.id]<=r||questOpen(q),r+' '+q.id);
});
test('nothing that was open closes: rank only adds',()=>{
 for(const clears of [{},{q9:{n:1}},{q7:{n:1}},{q26:{n:1}},{q36:{n:1}}])for(const q of QUESTS)if(questOpen(q,clears))for(const r of [1,8,15])assert.equal(questOpen(q,clears,[],r),true);
 assert.equal(questOpen(at('q38'),{},['q38'],1),true);
});
test('beating the gate still opens every side hunt after it, by place in the list',()=>{
 const side=QUESTS.slice(QUESTS.indexOf(at(SIDE_GATE))+1);assert.ok(side.length>=44);
 for(const q of side){assert.equal(questOpen(q,{[SIDE_GATE]:{n:1}}),true,q.id);assert.equal(questGate(q).quest.id,SIDE_GATE);}
 assert.equal(questRec({id:'q9999'}),15,'a new quest without a rank waits for the top weapon');
});
test('the shown condition is true: beating that quest, or owning that rank, opens it',()=>{
 for(const q of QUESTS.slice(1)){const g=questGate(q);assert.equal(questOpen(q,{[g.quest.id]:{n:1}}),true,q.id);assert.equal(questOpen(q,{},[],g.rank),true,q.id);}
});
test('elite hunts keep their own rule: rank does not open them',()=>{
 for(const q of ELITE_QUESTS){assert.equal(eliteOpen(q,{}),false);assert.equal(questOpen(q,{},[],15),false);}
});
const main=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');
test('the hub, daily bounties, saved list and co-op picker all use the rank',()=>{
 assert.match(main,/const top = topWeaponRank\(sv\)/);
 assert.equal((main.match(/questOpen\(q, save\.clears, save\.open, topWeaponRank\(save\)\)/g)||[]).length,2);
 assert.match(fs.readFileSync(new URL('../js/net/coop.js',import.meta.url),'utf8'),/questOpen\(q,this\.save\.clears,this\.save\.open\|\|\[\],topWeaponRank\(this\.save\)\)/);
});
test('lock hints read right in every language',async()=>{
 const src=main.slice(main.indexOf('function lockHint(q)'),main.indexOf('const ALLQ'));
 const hint=(q,clears={})=>vm.runInNewContext(src+';lockHint(q)',{...D,q,save:{clears},t:k=>({lock_beat:'{m} 토벌',lock_rank:'또는 {n}단계 무기',lock_elite:'본편에서 먼저 토벌',mon_atlas:'해루귀',mon_golem:'수정 거상'})[k]??k});
 assert.equal(hint(at('q38')),'해루귀 토벌 또는 15단계 무기');
 const e=id=>ELITE_QUESTS.find(q=>q.id===id);
 assert.equal(hint(e('q1e'),{q22:{n:1}}),'본편에서 먼저 토벌');assert.equal(hint(e('q1e'),{q1:{n:1}}),'수정 거상 토벌');assert.equal(hint(e('q22e')),'본편에서 먼저 토벌');
 const i18n=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');for(const k of ['lock_beat','lock_rank','lock_elite'])assert.equal((i18n.match(new RegExp(k+':','g'))||[]).length,3,k);
});
