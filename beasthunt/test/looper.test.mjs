import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q64');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q64e':'q64'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('FrostLooper: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'looper');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q64e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q64e'),{q22:{n:1},q64:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('looper','fire'),1.35);
  assert.equal(elemMult('looper','thunder'),1.15);
  assert.equal(elemMult('looper','ice'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_looper','qs_q64','a_diamond','a_looper_nip','a_looper_maul','a_looper_dart',
      'brk_head_looper','brk_arms_looper','brk_tail_looper','tro_rimeveil'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_fl_|m_fl/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'rimeveil'),false);save.clears.q64={n:1};
  assert.equal(save.mats.fl_blade,2);assert.ok(makeTrophy(save,'rimeveil'));assert.equal(wornTrophy(save),'rimeveil');
  assert.deepEqual([save.shards,save.mats.fl_horn,save.mats.fl_blade,save.mats.fl_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'rimeveil'),false);
});
test('FrostLooper: all melee openers reach spindles, combs, prolegs and shuttle at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        // Reach the front prolegs from the gap between the comb and mask.
        const flank=part==='legs' && c.z>0 ? .75 : .5;
        const a=part==='tail'?0:c.x?-Math.sign(c.x)*Math.PI*flank:Math.PI;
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

test('FrostLooper: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('diamond');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=2.25*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.silkField(),s.silkField());
  }
  s.m.t=2.25*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.silkField(),s.silkField());

  assert.equal(s.silkField().z,0);
  assert.ok(s.silkField().hot);
  s.m.broke.tail=true;assert.equal(s.silkField().threads.length,6);
  s.m.broke.arms=true;s.m.broke.head=true;
  assert.equal(s.silkField(),null);
  s.setMon('flinch',.3);assert.equal(s.m.silkPose,undefined);
});
test('FrostLooper: each silk thread, gap and break has the same boundary for both hunters',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('diamond');
      if(cut)s.m.broke[cut]=true;
      s.m.t=2.25*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    assert.ok(!contact(-.01,0,6));
    assert.ok(!contact(.451,0,6));
    assert.ok(contact(.12,0,6));
    assert.ok(!contact(.12,0,6,'head'));
    assert.ok(!contact(.22,3,6));
    for(const side of [-1,1])for(let n=-2;n<=2;n++){
      const d=n*4.2,span=Math.sqrt(10.7**2-d**2);
      const check=(u,v,cut)=>contact(.17,(side*u+v)*Math.SQRT1_2,(u-side*v)*Math.SQRT1_2,cut);
      assert.ok(check(d+.839,2.1));assert.ok(!check(d+.841,2.1));
      assert.ok(check(d-.839,-2.1));assert.ok(!check(d-.841,-2.1));
      assert.ok(check(d,span-.001));assert.ok(!check(d,span+.001));
      for(const part of ['head','arms','tail'])assert.equal(check(d,2.1,part),part!==(n>0?'head':n<0?'tail':'arms'));
    }
  }
});
test('FrostLooper: only one hit per hunter, even when standing on a crossing',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('diamond');
  for(const t of [.21,.26,.31,.34]){
    s.m.t=2.25+t;
    for(const p of [s.p,ally])Object.assign(p,{x:0,z:5.86,inv:p===ally&&t<.3?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,t===.21);
    assert.equal(ally.hp<1000,t===.31);
  }
});
test('FrostLooper: arch loads and releases on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('looper',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Aurora'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','diamond']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.8,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=2.25*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('diamond');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+.45+2.3*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }

      function lights(name){
        const mats=glow.filter(m=>m.name===name);
        assert.ok(mats.length);
        return Math.min(...mats.map(m=>m.emissiveIntensity));
      }
      sample(1.92*r);
      const peak=pos('Fold5'),foot=pos('Fold10');
      assert.ok(lights('Aurora')>3.5);
      sample(wind+.13);
      assert.ok(pos('Fold5').y<peak.y-1.42);
      assert.ok(pos('Fold10').z<foot.z-.62);
      sample(wind+.45+.7*r);
      assert.ok(glow.every(m=>m.emissiveIntensity<1.2));
      assert.equal(w.current.getClip().name,'diamond');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='tail'?1:2);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('FrostLooper: sidestep into a diamond or sever the spindles; punish in recovery',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=6*scale;s.m.enr=elite;s.startMonAtk('diamond');
    const wind=2.25*(elite?.85*ELITE.pace:1);
    for(let tick=1;tick<=Math.ceil((wind+.49)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.head=true;
      s.step({p1:{moveX:mode==='step'&&s.p.x<2.67*scale?-127:0}});
    }
    const notes=s.drainEvents().filter(e=>['silkDraw','silkSnap'].includes(e.name)).map(e=>e.name);
    assert.deepEqual(notes,['silkDraw','silkSnap']);
    assert.equal(s.p.hp<1000,mode==='wait',size+':'+mode+':'+s.p.x/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.silkField(),null);
    if(mode==='step'){
      for(let i=0;i<60&&s.p.x>.13;i++)s.step({p1:{moveX:127,moveZ:-51}});
      s.p.yaw=Math.PI;s.p.input.aimYaw=Math.PI;
      assert.equal(s.m.state,'atk');
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});
test('FrostLooper: alternating prolegs plant and clear the floor',async()=>{
  const actor=buildMonsterActor('looper',4);await actor.ready;
  try{
    const w=actor.motion;
    for(const name of ['walk','run']){
      const a=w.actions[name];
      w.mixer.stopAllAction();a.reset().play();a.paused=true;
      for(const phase of [.25,.75]){
        a.time=a.getClip().duration*phase;w.mixer.update(0);w.ground();
        for(const side of [0,10]){
          const foot=actor.root.getObjectByName('Fold'+side);
          const y=foot.getWorldPosition(new T.Vector3()).y;
          const lift=(side===10)===(phase===.25);
          assert.ok(lift?y>1.19:Math.abs(y-1.015)<.04,name+':'+foot.name+':'+y);
        }
      }
    }
  }finally{actor.dispose();}
});

test('FrostLooper: a fully broken diamond cannot create a late invisible hit',()=>{
  const s=hunt();
  s.startMonAtk('diamond');
  Object.assign(s.m.broke,{head:true,arms:true,tail:true});
  for(let tick=0;tick<=300;tick++){
    s.m.t=tick/60;
    Object.assign(s.p,{x:2,z:6});
    assert.equal(s.silkField(),null);
    s.updMonAtk(1/60,6,0,0,0);
  }
  assert.equal(s.p.hp,1000);
  assert.ok(!s.drainEvents().some(e=>e.name==='silkSnap'));
  s.random=()=>0;
  assert.equal(s.pickAttack(7,Math.PI),false);
});
