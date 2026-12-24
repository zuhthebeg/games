import {Sim} from '../js/sim.js';
import {QUESTS,plusCost} from '../js/data.js';
import {PETS} from '../js/pets.js';
import test from 'node:test';
import assert from 'node:assert/strict';
function hunt(){
 const s=new Sim(QUESTS.find(q=>q.id==='q22'),{weapon:'gs',w:{gs:15},armor:1,we:{gs:'thunder15'},wp:{gs:{thunder15:10}}},5);
 s.events=[];return s;
}
test('no single-hit status; thunder needs at least four contacts shared with the pet',()=>{
 const s=hunt(),p=s.p,m=s.m,pet={k:Object.keys(PETS)[0],lv:5,id:'pet'};
 for(let n=0;n<3;n++)s.elemBuild(p,m.maxHp);
 assert.equal(m.hold,undefined);s.petElem(pet,'thunder',m.maxHp);assert.equal(m.hold,'para');
 assert.equal(m.eb.thunder,0);
 for(const e of ['ice','thunder']){
  for(const hold of ['para','freeze']){
   m.hold=hold;s.elemBuild({...p,elem:e},100);s.petElem(pet,e,100);
   assert.equal(m.eb[e]||0,0);
  }
 }
 delete m.hold;s.elemBuild(p,50);assert.ok(m.eb.thunder>0);
});
test('other elements cannot proc in one or two huge hits',()=>{
 for(const elem of ['fire','ice','crystal','poison']){
  const s=hunt(),p={...s.p,elem};
  for(let i=0;i<2;i++)s.elemBuild(p,s.m.maxHp);
  assert.ok(!s.events.some(e=>e.type==='proc'));s.elemBuild(p,s.m.maxHp);
  assert.ok(s.events.some(e=>e.type==='proc'));
 }
});
test('iron needs no crystals to enhance; every element weapon pays in its own',()=>{
 assert.deepEqual(plusCost(0,'none',1).mats,{});
 for(let n=0;n<10;n++)assert.deepEqual(plusCost(n,'fire',3).mats,{core_fire1:Math.floor(n/3)+1});
});
