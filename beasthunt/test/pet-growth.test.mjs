import test from 'node:test';
import assert from 'node:assert/strict';
import {PETS,PET_CAP,PET_MAX,petNeed,petLevel,petUnlocked,petDown,petGain,petMv,ctlEvery,ctlPara,healEvery,healAmt,migratePets} from '../js/pets.js';
import {QUESTS} from '../js/data.js';
import {Sim} from '../js/sim.js';
import {encodeMonster,decodeMonster} from '../js/net/protocol.js';

test('legacy XP keeps levels and fractional progress, converts once, carries stored surplus',()=>{
  for(let n=0;n<=63;n++){
    const save={pets:{reaper:n,bramble:16}};
    let lv=1,x=n;
    while(lv<10&&x>=lv+2)x-=lv++ + 2;
    migratePets(save);
    const a=petLevel(save.pets.reaper);
    assert.equal(a.lv,lv);
    assert.ok(Math.abs(a.xp/a.need-x/(lv+2))<=.501/a.need);
    assert.equal(save.pets.bramble,16);
    const clone=structuredClone(save); migratePets(clone); assert.deepEqual(save,clone);
  }
  const save={pets:{lantern:89,pangolin:99999}}; migratePets(save);
  assert.equal(petLevel(save.pets.lantern).lv,11);
  assert.equal(save.pets.pangolin,PET_CAP);
});
test('growth thresholds, recovery and bounded support',()=>{
  assert.equal(PET_CAP,1044);
  assert.equal(Array.from({length:29},(_,i)=>petNeed(i+1)).reduce((a,b)=>a+b,0),PET_CAP);
  assert.equal(petGain(false,true),1);
  for(const elite of [false,true]){
    const g=petGain(true,elite), wins=elite?36:48;
    assert.equal(petLevel(wins*g-g).lv,9); assert.equal(petLevel(wins*g).lv,10);
    assert.equal(petLevel(PET_CAP-1).lv,29); assert.equal(petLevel(PET_CAP).lv,PET_MAX);
  }
  assert.deepEqual([19,20,29,30].map(petDown),[6,5,5,4]);
  assert.ok(healEvery(30)>15 && healAmt(30,'basin')<.55 && ctlEvery(30,'shrimp')>12);
  assert.ok(ctlPara(30,'penguin')>ctlPara(30) && petMv('atk',30)<.3);
});
test('nine quest unlocks, actual companion creation and co-op replication',()=>{
  assert.equal(Object.keys(PETS).length,9);
  for(const [k,d] of Object.entries(PETS)){
    assert.equal(QUESTS.find(q=>q.id===d.quest).mon,d.mon);
    assert.equal(petUnlocked(k,{}),false);
    const save={weapon:'gs',armor:1,w:{gs:1},pet:k,pets:{[k]:PET_CAP},clears:{[d.quest]:{n:1}}};
    const sim=new Sim(QUESTS[0],save,27);
    for(let i=0;i<120;i++)sim.step({});
    assert.equal(sim.pets[0].k,k);
    assert.equal(sim.pets[0].lv,30);
    const row=decodeMonster(encodeMonster(sim)).pets[0];
    assert.equal(row.k,k);assert.equal(row.lv,30);
  }
});

test('species effects reach attack, status and owner healing logic; late recovery uses pet level',()=>{
  const make=k=>{
    const s=new Sim(QUESTS[0],{weapon:'gs',w:{gs:1},armor:1,pet:k,pets:{[k]:PET_CAP},clears:{[PETS[k].quest]:{n:1}}},37);
    return [s,Object.assign(s.pets[0],{x:0,z:0,cd:0,hc:0,sk:0,sk2:0})];
  };
  for(const k of ['bramble','rhino','penguin','shrimp']){
    const [s,q]=make(k);
    if(k==='bramble')q.sk2=20;
    s.petStart(q,{n:'body'});
    if(k==='bramble')assert.equal(q.sk,15);
    if(k==='rhino')assert.equal(q.sk2,55);
    if(k==='penguin'||k==='shrimp'){
      assert.equal(q.sk,k==='shrimp'?12.6:15.6);
      let time;
      s.elemProc=(_p,_e,_g,opts)=>{time=opts.para;};
      q.t=.56;s.petAct(q,s.p);
      assert.equal(time,k==='penguin'?4.2:3.7);
    }
    s.petDown(q,1,1);s.petStep(q,s.p,3.99);assert.equal(q.st,'down');
    s.petStep(q,s.p,.02);assert.equal(q.st,'idle');
  }
  for(const k of ['stag','basin','lantern']){
    const [s,q]=make(k);
    s.p.hp=s.p.maxHp*.55;s.petHeal(s.p,q,.01);
    assert.equal(!!q.hz,k==='stag');
    s.p.hp=s.p.maxHp*.3;s.petHeal(s.p,q,.01);
    assert.ok(Math.abs(q.hz.rate*4/s.p.maxHp-(k==='basin'?.534:.445))<1e-6);
  }
});
