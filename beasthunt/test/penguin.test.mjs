import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q53');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q53e':'q53'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('RimePenguin: Atlas alone unlocks all twenty-six side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'penguin');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44','q45','q46','q47','q48','q49','q50','q51','q52','q53'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q53e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q53e'),{q22:{n:1},q53:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('penguin','fire'),1.35);
  assert.equal(elemMult('penguin','thunder'),1.15);
  assert.equal(elemMult('penguin','ice'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_penguin','qs_q53','a_calving','a_penguin_pick','a_penguin_drop','a_penguin_sprint',
      'brk_head_penguin','brk_arms_penguin','brk_tail_penguin','tro_austral'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_rp_|m_rp/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'austral'),false);save.clears.q53={n:1};
  assert.equal(save.mats.rp_blade,2);assert.ok(makeTrophy(save,'austral'));assert.equal(wornTrophy(save),'austral');
  assert.deepEqual([save.shards,save.mats.rp_horn,save.mats.rp_blade,save.mats.rp_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'austral'),false);
});
test('RimePenguin: all melee openers reach bill, blades, feet and tail at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        // Approach the webbed foot diagonally, clear of the flipper.
        const a=part==='tail'?0:part==='legs'?-Math.sign(c.x)*.75*Math.PI:c.x?-Math.sign(c.x)*Math.PI/2:Math.PI;
        s.p.lock=lock;
        // The lock ray is the camera input, independent of the hunter's yaw.
        s.p.input.aimYaw=a;
        Object.assign(s.p,{x:c.x-Math.sin(a)*(c.r+.86),z:c.z-Math.cos(a)*(c.r+.86),yaw:a});
        const label=[size,weapon,part,c.x,lock].join(':');
        assert.ok(s.mParts().every(q=>Math.hypot(q.x-s.p.x,q.z-s.p.z)>q.r+.45),label);
        if(lock)assert.equal(s.aimPart().n,part,label);
        assert.ok(s.meleeHit(WTYPES[weapon].light[0]),label);
        assert.ok(s.m.brk[part]>0,label);
      }
    }
  }
});

test('RimePenguin: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('calving');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.65*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.floeDrive(),s.floeDrive());
  }
  s.m.t=1.65*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.floeDrive(),s.floeDrive());

  s.m.broke.head=true;
  const narrow=s.floeDrive();
  assert.equal(narrow.width,1.82);
  assert.equal(narrow.inner,copy.floeDrive().inner);
  s.m.t=1.65*.85*ELITE.pace+.58;
  assert.ok(s.floeDrive().open);
  s.m.broke.arms=true;assert.equal(s.floeDrive(),null);
  s.setMon('flinch',.3);assert.equal(s.m.shelf,undefined);
});
test('RimePenguin: both moving edges, front and back match the painted slab at oblique yaw',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false])for(const sign of [-1,1]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('calving');
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.65*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(sign*x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    assert.ok(!contact(-.001,.01,3.6));
    assert.ok(contact(.001,.01,3.6));
    assert.ok(contact(.31,2.939,5.46));assert.ok(!contact(.31,2.941,5.46));
    assert.ok(contact(.31,1.819,5.46,'head'));assert.ok(!contact(.31,1.821,5.46,'head'));
    for(const edge of [-1,1]){
      assert.ok(contact(.86,1.801,8.76+edge*1.309));
      assert.ok(!contact(.86,1.801,8.76+edge*1.311));
    }
    assert.ok(!contact(.86,1.799,8.76));
    assert.ok(contact(.86,4.739,8.76));assert.ok(!contact(.86,4.741,8.76));
    assert.ok(!contact(.86,3,8.76,'arms'));
    assert.ok(contact(1.03,4,9.78));assert.ok(!contact(1.03,4,9.78,'tail'));
  }
});
test('RimePenguin: one hit per hunter across the seam, invulnerability never spent by an ally',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('calving');
  for(const t of [.02,.11,.51,1.1]){
    s.m.t=1.65+t;
    const f=s.floeDrive(),[x,z]=s.mPt(f.inner,f.z0);
    for(const p of [s.p,ally])Object.assign(p,{x,z,inv:p===ally&&t<.51?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,t===.02);
    assert.equal(ally.hp<1000,t===.51);
  }
});
test('RimePenguin: planted feet and bill impact on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('penguin',5.28*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Brine')glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','calving']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.42,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.65*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('calving');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.55+2.2*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }

      const tip=w.breaks.parts.head.tips[0];
      const height=()=>new T.Box3().setFromObject(tip,true).min.y;
      sample(.68*r);const low=height();
      sample(1.29*r);assert.ok(height()>low+.99);
      sample(1.49*r);assert.ok(glow.some(m=>m.emissiveIntensity>4));
      sample(wind);assert.ok(height()<.22,'pick '+height());
      sample(wind+.85);assert.ok(height()>2);
      assert.equal(w.current.getClip().name,'calving');
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('RimePenguin: sidestep near the beak, walk the distant channel or cut the oars',()=>{
  for(const size of [.82,1,1.24])for(const mode of ['wait','step','gap','far','cut']){
    const s=hunt(size,'gs');
    const x=['far','cut'].includes(mode)?3.7:0;
    s.p.x=x*s.def.scale;s.p.z=(mode==='wait'||mode==='step'?5.35:10.68)*s.def.scale;
    s.startMonAtk('calving');
    for(let tick=1;tick<=202;tick++){
      if(tick===107&&mode==='cut')s.m.broke.arms=true;
      const move=mode==='step'&&tick>=34&&tick<34+Math.round(48*size);
      s.step({p1:{moveX:move?127:0}});
      if(tick===95)assert.equal(s.p.hp,1000);
    }
    const notes=s.drainEvents().filter(e=>e.name==='shelfCrack'||e.name==='iceRow').map(e=>e.name);
    assert.deepEqual(notes,mode==='cut'?['shelfCrack']:['shelfCrack','iceRow']);
    assert.equal(s.p.hp<1000,mode==='wait'||mode==='far',size+':'+mode);
    assert.equal(s.m.state,'atk');assert.equal(s.floeDrive(),null);
  }
});
