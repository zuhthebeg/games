import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q31');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q31e':'q31'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('Rime: Atlas alone unlocks all four side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'rime');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q31e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q31e'),{q22:{n:1},q31:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('rime','fire'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_rime','qs_q31','a_trace','a_rime_fang','a_rime_paw','a_rime_chase',
      'brk_head_rime','brk_arms_rime','brk_tail_rime','tro_earfrost'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_rl_|m_rl/);
  }
  const save={mats:rollLoot(q,{arms:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'earfrost'),false);save.clears.q31={n:1};
  assert.equal(save.mats.rl_blade,2);assert.ok(makeTrophy(save,'earfrost'));assert.equal(wornTrophy(save),'earfrost');
  assert.deepEqual([save.shards,save.mats.rl_horn,save.mats.rl_blade,save.mats.rl_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'earfrost'),false);
});
test('Rime: all melee openers reach the sabres, spurs and tail at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('Rime: the off-axis fan can be cut from the outside and loses its contact circle',()=>{
  for(const weapon of ['kt','gs','ln','db','hm']){
    const s=hunt(1,weapon);
    const tip=s.mParts().find(c=>c.n==='tail' && c.x>1);
    Object.assign(s.p,{x:tip.x+tip.r+.86,z:tip.z,yaw:-Math.PI/2});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk.tail>0);
    s.breakPart('tail');assert.ok(!s.mParts().some(c=>c.n==='tail'));
  }
});
test('Rime: record actual tracks newest first, freeze on cast, restore and interrupt',()=>{
  const s=hunt(),copy=hunt();
  for(let i=1;i<=12;i++){
    s.tick=i*10;s.p.x=i;s.p.z=30;s.updMon(1/60);
  }
  assert.equal(s.p.trail.length,8);
  s.p.x=13;s.startMonAtk('trace');
  assert.deepEqual(s.m.prints,[[13,30],[9,30],[5,30]]);
  s.p.x=-11;s.m.t=1.44;s.updMon(1/60);
  assert.equal(s.rimePrint(0).x,13);
  copy.restore(s.snapshot());
  for(let i=0;i<3;i++)assert.deepEqual(copy.rimePrint(i),s.rimePrint(i));
  copy.breakPart('tail');assert.equal(copy.rimePrint(1),null);
  assert.equal(copy.m.prints,undefined);
});
test('Rime: host selects the tracks, not the local player, and preserves late warning time',()=>{
  const s=hunt(1,'kt',true),owner=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;
  s.p.trail=Array.from({length:8},(_,i)=>[i*2,-i]);
  s.startMonAtk('trace');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  owner.network={role:'owner',localId:owner.p.id};
  owner.p.x=-14;
  const result=owner.receiveMonsterEvent(e,e.startTick+150);
  assert.ok(result.compressed<=1.4*.85*ELITE.pace-.799);
  assert.deepEqual(owner.m.prints,[[0,11],[6,-3],[14,-7]]);
  assert.ok(!owner.rimePrint(0).active);
  owner.m.enr=false;
  for(let tick=0;tick<184;tick++){
    s.m.t=owner.m.t=tick/60;
    for(let i=0;i<3;i++)assert.deepEqual(owner.rimePrint(i),s.rimePrint(i));
  }
});
test('Rime: independent contact windows and all three breaks, even if rage expires',()=>{
  for(const elite of [false,true])for(let i=0;i<3;i++){
    const damage=(part,dx,roll=false)=>{
      const s=hunt(1,'kt',elite);
      if(part)s.breakPart(part);
      s.m.enr=elite;s.p.trail=Array.from({length:8},(_,j)=>[j*2,11]);s.startMonAtk('trace');
      const wind=MA.trace.w*(elite?.85*ELITE.pace:1);
      s.m.enr=false;
      const hp=s.p.hp;
      Object.assign(s.p,{x:[0,6,14][i],z:11+dx,state:roll?'roll':'idle',t:.04});
      let hits=0;
      for(let tick=0;tick<187;tick++){
        s.m.t=tick/60;
        const before=s.p.hp;
        s.updMonAtk(1/60,9,0,0,0);
        if(s.p.hp<before){
          hits++;const t=s.m.t-wind-.7*i;
          assert.ok(t>=-1e-8&&t<.19);assert.ok(s.rimePrint(i).active);
        }
      }
      assert.ok(hits<=1);assert.equal(s.rimePrint(i),null);return hp-s.p.hp;
    };
    const full=damage(null,0),weaker=damage('head',0);
    assert.ok(full>weaker&&weaker>0);
    assert.ok(damage(null,2.5)>0);
    assert.equal(damage('arms',2.5),0);
    assert.equal(damage('tail',0)>0,!i);
    assert.equal(damage(null,3.2),0);assert.equal(damage(null,0,true),0);
  }
});
test('Rime: stacked footprints can hurt each hunter only once',()=>{
  const s=hunt(),second=s.addPlayer('second',{weapon:'gs',w:{gs:15},armor:15});
  second.hp=second.maxHp=1000;s.startMonAtk('trace');
  for(const t of [1.41,2.11,2.81]){
    s.m.t=t;
    for(const p of s.players)Object.assign(p,{x:p===second&&t<2?8:0,z:11,inv:0,state:'idle'});
    const before=s.players.map(p=>p.hp);
    s.updMonAtk(1/60,11,0,0,0);
    assert.deepEqual(s.players.map((p,j)=>p.hp<before[j]),[t===1.41,t===2.11]);
  }
});
test('Rime: GLB actions stay grounded, plant four feet, light and retract on both clocks',async()=>{
  const actor=buildMonsterActor('rime',4.16);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,lights={},pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    actor.root.traverse(o=>{if(o.isMesh)lights[o.material.name]=o.material});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','trace','tracecut']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<23;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/23;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.012&&box.min.y<.05&&box.max.y<6,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,wind=1.4*(enr?.85:1)*rate;
      const sample=(t,tail=false)=>w.sync({state:'atk',ak:'trace',atk:MA.trace,t,enr,traceEnr:enr,broke:{tail}},0,rate);
      sample(0);
      const names=['PadFL','PadFR','PadHL','PadHR'],feet=names.map(pos);
      for(let tick=0;tick<230;tick++){
        sample(tick/60);
        names.forEach((k,i)=>assert.ok(pos(k).distanceTo(feet[i])<.009,k+' drift at '+tick));
      }

      sample(.43*wind);assert.ok(pos('Skull').y<2.2);
      for(const t of [wind,wind+.7,wind+1.4]){
        sample(t);assert.ok(pos('Skull').y>2.7&&lights.ColdFire.emissiveIntensity>3);
      }
      sample(wind+1.4,true);assert.equal(w.current.getClip().name,'tracecut');
      assert.ok(pos('Skull').y<2.45&&lights.ColdFire.emissiveIntensity<1);
      sample(wind+1.6+.6*rate*(enr?.85:1));assert.ok(pos('Skull').y<2.3);
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
