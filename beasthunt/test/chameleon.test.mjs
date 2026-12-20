import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q59');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q59e':'q59'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('PrismChameleon: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'chameleon');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q59e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q59e'),{q22:{n:1},q59:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('chameleon','ice'),1.35);
  assert.equal(elemMult('chameleon','fire'),1.15);
  assert.equal(elemMult('chameleon','poison'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_chameleon','qs_q59','a_nectar','a_chameleon_nip','a_chameleon_maul','a_chameleon_dart',
      'brk_head_chameleon','brk_arms_chameleon','brk_tail_chameleon','tro_budcirclet'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_pc_|m_pc/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'budcirclet'),false);save.clears.q59={n:1};
  assert.equal(save.mats.pc_blade,2);assert.ok(makeTrophy(save,'budcirclet'));assert.equal(wornTrophy(save),'budcirclet');
  assert.deepEqual([save.shards,save.mats.pc_horn,save.mats.pc_blade,save.mats.pc_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'budcirclet'),false);
});
test('PrismChameleon: all melee openers reach casque, petals, feet and coil at every size extreme',()=>{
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

test('PrismChameleon: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('nectar');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.6*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.nectarTrap(),s.nectarTrap());
  }
  s.m.t=1.6*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.nectarTrap(),s.nectarTrap());

  assert.equal(s.nectarTrap().z,0);
  s.m.t+=1.12;
  assert.ok(s.nectarTrap().burst);
  s.m.broke.head=true;
  assert.equal(s.nectarTrap(),null);
  s.setMon('flinch',.3);assert.equal(s.m.nectar,undefined);
});
test('PrismChameleon: tongue comes back before the pollen blast, breaks never widen it',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('nectar');
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.6*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    assert.ok(!contact(-.01,0,4));
    assert.ok(!contact(.05,0,12));
    assert.ok(contact(.21,0,13.54));assert.ok(!contact(.21,0,13.56));
    assert.ok(contact(.6,0,7));assert.ok(!contact(.6,0,11));
    assert.ok(!contact(.84,0,4));assert.ok(!contact(1.079,0,4));
    assert.ok(contact(1.081,0,4));assert.ok(!contact(1.401,0,4));
    assert.ok(!contact(1.21,0,4,'head'));assert.ok(contact(.22,0,4,'head'));
    for(const side of [-1,1]){
      for(const [part,t,z,r] of [[null,.24,9,1.14],['arms',.24,9,.57],[null,1.16,4.28,3.64],['tail',1.16,4.28,1.83]]){
        assert.ok(contact(t,side*(r-.001),z,part));
        assert.ok(!contact(t,side*(r+.001),z,part));
      }
    }
  }
});
test('PrismChameleon: only one hit per hunter, even when crossing both attacks',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('nectar');
  for(const t of [.43,.55,1.22,1.32]){
    s.m.t=1.6+t;
    for(const p of [s.p,ally])Object.assign(p,{x:0,z:t<1?5.8:4.28,inv:p===ally&&t<1?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,t===.43);
    assert.equal(ally.hp<1000,t===1.22);
  }
});
test('PrismChameleon: planted feet and tongue alignment on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('chameleon',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Pollen'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','nectar']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<5.89,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.6*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('nectar');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.4+2.6*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }

      sample(1.46*r);
      const tip=pos('Tongue');
      assert.ok(glow.length&&glow.every(m=>m.emissiveIntensity>4));
      for(let i=1;i<49;i++){
        sample(wind+i/60);
        const pad=pos('Tongue'),f=sim.nectarTrap();
        assert.ok(Math.abs(pad.x)<.05);
        assert.ok(Math.abs(pad.z+.32-f.tip)<.32, [i,pad.z,f.tip].join('/'));
      }
      sample(wind+.25);
      assert.ok(pos('Tongue').z>tip.z+9.8);
      sample(wind+1.72);
      assert.ok(glow.every(m=>m.emissiveIntensity<1.2));
      assert.equal(w.current.getClip().name,'nectar');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='arms'?2:1);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('PrismChameleon: a short sidestep avoids the tongue but not pollen; return after the flash',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','short','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=5.6*scale;
    s.m.enr=elite;s.startMonAtk('nectar');
    const wind=1.6*(elite?.85*ELITE.pace:1),length=Math.ceil((mode==='step'?.72:.32)*scale*60);
    for(let tick=1;tick<=Math.ceil((wind+2.5)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.head=true;
      const back=tick-Math.ceil((wind+1.42)*60);
      s.step({p1:{moveX:mode==='wait'?0:tick<=length?127:back>0&&back<=length?-127:0}});
    }
    const notes=s.drainEvents().filter(e=>['budFocus','tongueCast','pollenPop'].includes(e.name)).map(e=>e.name);
    assert.deepEqual(notes,mode==='cut'?['budFocus','tongueCast']:['budFocus','tongueCast','pollenPop']);
    assert.equal(s.p.hp<1000,mode==='wait'||mode==='short',size+':'+mode+':'+s.p.x/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.nectarTrap(),null);
    if(mode==='step'){
      assert.ok(Math.abs(s.p.x)<.38);
      s.p.yaw=Math.PI;s.p.input.aimYaw=Math.PI;
      for(let i=0;i<9;i++)s.step({p1:{moveZ:-127}});
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});
