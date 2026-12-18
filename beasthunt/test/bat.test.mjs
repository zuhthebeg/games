import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q38');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q38e':'q38'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('ChordBat: Atlas alone unlocks all eleven side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'chord');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q38e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q38e'),{q22:{n:1},q38:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('chord','ice'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_chord','qs_q38','a_sonar','a_chord_fang','a_chord_slam','a_chord_crawl',
      'brk_head_chord','brk_arms_chord','brk_tail_chord','tro_echowing'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_cb_|m_cb/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'echowing'),false);save.clears.q38={n:1};
  assert.equal(save.mats.cb_blade,2);assert.ok(makeTrophy(save,'echowing'));assert.equal(wornTrophy(save),'echowing');
  assert.deepEqual([save.shards,save.mats.cb_horn,save.mats.cb_blade,save.mats.cb_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'echowing'),false);
});
test('ChordBat: all melee openers reach the ears, hooks and rudder at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    // Approach the blade from the flank.
    if(part==='arms')Object.assign(s.p,{x:c.x-c.r-.86,z:c.z,yaw:Math.PI/2});
    else Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('ChordBat: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('sonar');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.4*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<184;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.batCall(),s.batCall());
  }
  s.m.t=2.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.batCall(),s.batCall());
  copy.m.t=1.4*.85*ELITE.pace+.82;
  assert.equal(copy.batCall().echo,true);
  copy.m.broke.head=true;assert.equal(copy.batCall(),null);
});
test('ChordBat: independent owners, one hit budget for both beats and no invisible hit',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part){
      const s=hunt(size,'kt',elite);
      if(part)s.m.broke[part]=true;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.startMonAtk('sonar');
      const w=1.4*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<86;tick++){
        s.m.t=w+tick/60;
        for(const p of [s.p,ally])Object.assign(p,{x,z:1.35*size+z,inv:0,state:'idle',hp:1000});
        const f=s.batCall();
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000){assert.ok(f.active);hits.push(tick)}
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    assert.equal(run(0,-.02),-1);assert.equal(run(0,14.01),-1);
    assert.equal(run(0,7),0);
    assert.ok(run(5,3)>=67);assert.equal(run(5,3,'head'),-1);
    assert.equal(run(5,3,'arms'),-1);assert.equal(run(5,11,'arms'),-1);
    assert.equal(run(5,11),0);assert.equal(run(5,11,'tail'),-1);
    assert.equal(run(0,7.99,'tail'),0);assert.ok(run(0,8.01,'tail')>=67);
    assert.equal(run(4*Math.tan(.62)-.001,4,'head'),0);
    assert.equal(run(4*Math.tan(.62)+.001,4,'head'),-1);
  }
});
test('ChordBat: moving a hunter does not turn the cone, breaks only remove danger',()=>{
  const s=hunt();s.startMonAtk('sonar');
  const a=s.batCall();s.p.z=-10;s.updMonAtk(.01,10,Math.PI,1,0);
  assert.equal(s.m.yaw,a.yaw);
  s.m.t=1.7;const b=s.batCall();assert.equal(b.echo,true);
  s.m.broke.tail=true;assert.deepEqual(s.batCall(),b);
  s.m.broke.arms=true;assert.deepEqual(s.batCall(),{...b,angle:.31});
  s.m.broke.head=true;assert.equal(s.batCall(),null);
  s.setMon('flinch',.7);assert.ok(!s.m.note);
});
test('ChordBat: roll diagonally twice; a single forward roll is trapped by the echo',()=>{
  for(const rolls of [0,1,2]){
    const s=hunt(1,'gs');s.p.z=4.78;s.startMonAtk('sonar');
    let rolled=false;
    for(let tick=1;tick<=198;tick++){
      const roll=rolls>0&&tick===81||rolls===2&&tick===148;
      s.step({p1:{moveX:roll&&rolls===2?91:0,moveZ:roll?(rolls===2?-91:-127):0,dodge:roll}});
      if(s.p.justRoll)rolled=true;
    }
    assert.equal(rolled,rolls>0);
    assert.equal(s.p.hp===1000,rolls===2);
    assert.equal(s.m.state,'atk');assert.equal(s.batCall(),null);
    if(rolls===2)assert.ok(s.p.z<1.35);
  }
});
test('ChordBat: loaded contact centres, four-point stance, wing spread, call and ruptured ears',async()=>{
  const actor=buildMonsterActor('chord',5.26);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    let echo;
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Echo')echo=o.material});
    for(const k of ['idle','walk','run','roar','dead','muted','topple','flinch','swipe','rush','smash','sonar']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.3,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.4*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('sonar');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.4+2*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(pos('Hips').distanceTo(hip)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }
      sample(1.08*r);const low=pos('Jaw'),fold=pos('BendL');
      sample(wind);assert.ok(echo.emissiveIntensity>3);
      assert.ok(pos('Jaw').y>low.y+.48);assert.ok(Math.abs(pos('BendL').x)>Math.abs(fold.x)+.36);
      sample(wind+1.11);assert.ok(echo.emissiveIntensity>3);
      sim.m.broke.head=true;sample(wind+1.11);assert.ok(echo.emissiveIntensity<1);
      assert.equal(w.current.getClip().name,'muted');
    }
    for(const [part,count] of [['head',2],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
