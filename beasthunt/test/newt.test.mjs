import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q56');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q56e':'q56'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('BellowsNewt: Atlas alone unlocks all twenty-nine side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'newt');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44','q45','q46','q47','q48','q49','q50','q51','q52','q53','q54','q55','q56'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q56e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q56e'),{q22:{n:1},q56:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('newt','ice'),1.35);
  assert.equal(elemMult('newt','thunder'),1.15);
  assert.equal(elemMult('newt','fire'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_newt','qs_q56','a_bellows','a_newt_nip','a_newt_maul','a_newt_dart',
      'brk_head_newt','brk_arms_newt','brk_tail_newt','tro_fronds'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_bn_|m_bn/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'fronds'),false);save.clears.q56={n:1};
  assert.equal(save.mats.bn_blade,2);assert.ok(makeTrophy(save,'fronds'));assert.equal(wornTrophy(save),'fronds');
  assert.deepEqual([save.shards,save.mats.bn_horn,save.mats.bn_blade,save.mats.bn_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'fronds'),false);
});
test('BellowsNewt: all melee openers reach jaw, gills, feet and tail at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        const a=part==='tail'?0:c.x?-Math.sign(c.x)*Math.PI/2:Math.PI;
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

test('BellowsNewt: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('bellows');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.7*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.bellowsPath(),s.bellowsPath());
  }
  s.m.t=1.7*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.bellowsPath(),s.bellowsPath());

  s.m.broke.head=true;
  assert.equal(s.bellowsPath().outer,2.71);
  s.m.broke.arms=true;
  assert.equal(s.bellowsPath().center,true);
  assert.equal(s.bellowsPath().hot,false);
  assert.equal(s.bellowsPath().outer,.72);
  s.m.broke.tail=true;s.m.t+=1.12;
  assert.equal(s.bellowsPath().end,7.23);
  assert.ok(s.bellowsPath().hot);
  s.setMon('flinch',.3);assert.equal(s.m.ventPose,undefined);
});
test('BellowsNewt: tapered gill and throat fields respect locked yaw, breaks and intervals',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('bellows');
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.7*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    for(const sign of [-1,1]){
      for(const t of [.001,.319]){
        assert.ok(contact(t,1.321*sign,1.751));assert.ok(!contact(t,1.319*sign,5));
        assert.ok(!contact(t,2*sign,1.749));assert.ok(!contact(t,2*sign,11.651));
        for(const z of [2.61,7.232,11.649]){
          const edge=2.71+.218*(z-1.75);
          assert.ok(contact(t,(edge-.001)*sign,z));assert.ok(!contact(t,(edge+.001)*sign,z));
          assert.ok(!contact(t,2*sign,z,'arms'));assert.equal(contact(t,2*sign,z,'tail'),z<7.23);
        }
      }
      for(const t of [1.201,1.539]){
        assert.ok(contact(t,1.559*sign,2.841));assert.ok(!contact(t,1.561*sign,5));
        assert.ok(!contact(t,0,2.839));assert.ok(!contact(t,0,11.651));
        assert.ok(contact(t,.719*sign,7,'head'));assert.ok(!contact(t,.721*sign,7,'head'));
        assert.ok(contact(t,0,7.229,'tail'));assert.ok(!contact(t,0,7.231,'tail'));
      }
    }
    for(const t of [-.01,.321,1.199,1.541])for(const x of [0,2])assert.ok(!contact(t,x,5));
  }
});
test('BellowsNewt: at most one hit per hunter over both vents',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('bellows');
  for(const t of [.02,.11,1.21,1.29]){
    s.m.t=1.7+t;
    for(const p of [s.p,ally])Object.assign(p,{x:t<1?2:0,z:6,inv:p===ally&&t<1?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,t===.02);
    assert.equal(ally.hp<1000,t===1.21);
  }
});
test('BellowsNewt: planted feet and folding gills on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('newt',4.04*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Blaze','Gillfire'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','bellows']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<4.88,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.7*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('bellows');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.54+2.16*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }

      const fan=()=>pos('FanR').y;
      sample(1.61*r);const load=fan();
      const lit=name=>glow.some(m=>m.name===name&&m.emissiveIntensity>4);
      assert.ok(lit('Gillfire')&&!lit('Blaze'));
      sample(wind+.17);assert.ok(load-fan()>.32);
      sample(wind+1.14);assert.ok(lit('Blaze')&&!lit('Gillfire'));
      assert.equal(w.current.getClip().name,'bellows');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='arms'?2:1);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('BellowsNewt: GS can walk clear between vents and punish the lowered jaw',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','side','cut','jaw','tail']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.x=(mode==='cut'||mode==='side'?2.6:mode==='jaw'?1:0)*scale;
    s.p.z=(mode==='tail'?9:6.8)*scale;
    s.m.enr=elite;s.startMonAtk('bellows');
    const wind=1.7*(elite?.85*ELITE.pace:1);
    for(let tick=1;tick<=Math.ceil((wind+1.65)*60);tick++){
      if(tick===19){
        if(mode==='cut')s.m.broke.arms=true;
        if(mode==='jaw')s.m.broke.head=true;
        if(mode==='tail')s.m.broke.tail=true;
      }
      const dt=tick/60-wind;
      const side=mode==='step'&&dt>.36&&dt<.36+.45*scale;
      s.step({p1:{moveX:side?-127:0}});
      if(mode==='step'&&dt>=1.1&&dt<1.12)assert.ok(s.p.x>1.57*scale);
    }
    const notes=s.drainEvents().filter(e=>e.name==='gillVent'||e.name==='forgeBreath').map(e=>e.name);
    assert.deepEqual(notes,mode==='cut'?['forgeBreath']:['gillVent','forgeBreath']);
    assert.equal(s.p.hp<1000,mode==='wait'||mode==='side',size+':'+mode);
    assert.equal(s.m.state,'atk');assert.equal(s.bellowsPath(),null);
    if(mode==='step'){
      Object.assign(s.p,{x:0,z:2.91*scale+1.15*scale+.86,yaw:Math.PI});
      s.p.input.aimYaw=Math.PI;
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});
