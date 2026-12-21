import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q67');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q67e':'q67'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('LanternEel: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'eel');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q67e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q67e'),{q22:{n:1},q67:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('eel','thunder'),1.35);
  assert.equal(elemMult('eel','ice'),1.15);
  assert.equal(elemMult('eel','fire'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_eel','qs_q67','a_undertow','a_eel_snap','a_eel_pound','a_eel_dive',
      'brk_head_eel','brk_arms_eel','brk_tail_eel','tro_lurepin'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_ge_|m_ge/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'lurepin'),false);save.clears.q67={n:1};
  assert.equal(save.mats.ge_blade,2);assert.ok(makeTrophy(save,'lurepin'));assert.equal(wornTrophy(save),'lurepin');
  assert.deepEqual([save.shards,save.mats.ge_horn,save.mats.ge_blade,save.mats.ge_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'lurepin'),false);
});
test('LanternEel: all melee openers reach lure, fans, feet and torch at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        // Slip between the fan and lower jaw to hit the foot.
        const flank=part==='legs' ? .78 : .46;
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

test('LanternEel: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('undertow');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.9*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.mawField(),s.mawField());
  }
  s.m.t=1.9*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.mawField(),s.mawField());

  assert.equal(s.mawField().z,0);
  assert.ok(s.mawField().hot);
  s.m.broke.tail=true;assert.equal(s.mawField().head,true);
  s.m.broke.arms=true;s.m.broke.head=true;
  assert.equal(s.mawField(),null);
  s.setMon('flinch',.3);assert.equal(s.m.mawPose,undefined);
});
test('LanternEel: the two bites hit their announced sectors and respect cuts on the same tick',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('undertow');
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.9*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x*4.68,z*5.36+7.16);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    for(const d of [-1,1]){
      for(const t of [-.01,.01,.285,.3,1.2,1.22,1.49,1.51]){
        const snap=t>=0&&t<.29,gulp=t>=1.21&&t<1.5;
        for(const r of [.5901,.86,.9999]){
          assert.equal(contact(t,d*r,0),snap);assert.equal(contact(t,0,r*d),snap);
          assert.ok(!contact(t,d*r,0,'arms'));assert.ok(!contact(t,0,d*r,'head'));
        }
        assert.ok(!contact(t,d*1.001,0));
        assert.equal(contact(t,.5899*d,0),gulp);assert.equal(contact(t,0,0),gulp);
        assert.ok(!contact(t,0,0,'tail'));
        assert.equal(contact(t,.53,.531,'arms'),snap);
        assert.equal(contact(t,.531,.53,'head'),snap);
      }
    }
  }
});
test('LanternEel: one hit per hunter across both bites, invulnerability does not spend it',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('undertow');
  for(let i=0;i<3;i++){
    s.m.t=[2,3.13,3.21][i];
    for(const p of [s.p,ally])Object.assign(p,{x:i?0:4,z:7.16,inv:p===ally&&!i?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,i===0);assert.equal(ally.hp<1000,i===1);
  }
});
test('LanternEel: jaws and lights follow both bites on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('eel',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Beacon','Candle'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','undertow','ebb']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.8,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.9*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('undertow');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.5+2.1*r)*60;tick+=3){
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
      const lift=()=>pos('Angler').y-pos('Chin').y;
      sample(1.62*r);
      const peak=lift();
      assert.ok(peak>1.62&&lights('Beacon')>3.5);
      sample(wind+.07);
      assert.ok(lift()<peak-.57);
      sample(wind+.95);
      assert.ok(lift()>1.54&&lights('Candle')>3.5);
      sample(wind+1.28);
      assert.ok(lift()<1.26);
      sample(wind+1.5+.72*r);
      assert.ok(glow.every(m=>m.emissiveIntensity<1.2));
      assert.equal(w.current.getClip().name,'undertow');
      sim.m.broke.tail=true;
      sample(wind+.95);
      assert.equal(w.current.getClip().name,'ebb');
      assert.equal(sim.mawField(),null);
      assert.ok(lift()<1.3&&lights('Candle')<1);
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='arms'?2:1);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('LanternEel: sidestep after the bite or cut the torch; punish in recovery',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=6.92*scale;s.m.enr=elite;s.startMonAtk('undertow');
    const wind=1.9*(elite?.85*ELITE.pace:1);
    for(let tick=1;tick<=Math.ceil((wind+1.51)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.tail=true;
      s.step({p1:{moveX:mode==='step'&&tick/60>wind+.31&&s.p.x<3.27*scale?-127:0}});
    }
    const notes=s.drainEvents().filter(e=>['eelDraw','eelBite','eelGulp'].includes(e.name)).map(e=>e.name);
    assert.deepEqual(notes,mode==='cut'?['eelDraw','eelBite']:['eelDraw','eelBite','eelGulp']);
    assert.equal(s.p.hp<1000,mode==='wait',size+':'+mode+':'+s.p.x/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.mawField(),null);
    if(mode==='step'){
      for(let i=0;i<60&&Math.abs(s.p.x)>.13;i++)s.step({p1:{moveX:127*Math.sign(s.p.x),moveZ:-110}});
      s.p.yaw=Math.PI;s.p.input.aimYaw=Math.PI;
      assert.equal(s.m.state,'atk');
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});
test('LanternEel: walking and rushing whip the tail while one paddle always bears weight',async()=>{
  const actor=buildMonsterActor('eel',4.431);await actor.ready;
  try{
    const w=actor.motion;
    for(const name of ['walk','run']){
      const a=w.actions[name];
      w.mixer.stopAllAction();a.reset().play();a.paused=true;
      const xs=[];
      for(let i=0;i<32;i++){
        a.time=a.getClip().duration*i/32;w.mixer.update(0);w.ground();
        const pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
        const levels=[pos('HeelL').y,pos('HeelR').y];
        assert.ok(Math.abs(Math.min(...levels)/w.model.scale.y-.89)<.005);
        if(i%16===0)assert.ok(levels[i?1:0]/w.model.scale.y>1.04);
        xs.push(pos('Torch').x);
      }
      assert.ok(Math.max(...xs)-Math.min(...xs)>.75);
    }
  }finally{actor.dispose();}
});

test('LanternEel: a fully broken undertow cannot create a late invisible hit',()=>{
  const s=hunt();
  s.startMonAtk('undertow');
  Object.assign(s.m.broke,{head:true,arms:true,tail:true});
  for(let tick=0;tick<=330;tick++){
    s.m.t=tick/60;
    Object.assign(s.p,{x:2,z:6});
    assert.equal(s.mawField(),null);
    s.updMonAtk(1/60,6,0,0,0);
  }
  assert.equal(s.p.hp,1000);
  assert.ok(!s.drainEvents().some(e=>e.name==='eelBite'));
  s.random=()=>0;
  assert.ok(s.pickAttack(7,0));assert.notEqual(s.m.ak,'undertow');
});
