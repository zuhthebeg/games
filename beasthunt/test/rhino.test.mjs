import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q71');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q71e':'q71'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('LodestoneRhino: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'rhino');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q71e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q71e'),{q22:{n:1},q71:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('rhino','ice'),1.35);
  assert.equal(elemMult('rhino','fire'),1.15);
  assert.equal(elemMult('rhino','thunder'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_rhino','qs_q71','a_polarity','a_rhino_bite','a_rhino_stamp','a_rhino_run',
      'brk_head_rhino','brk_arms_rhino','brk_tail_rhino','tro_fluxhelm'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_lr_|m_lr/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'fluxhelm'),false);save.clears.q71={n:1};
  assert.equal(save.mats.lr_blade,2);assert.ok(makeTrophy(save,'fluxhelm'));assert.equal(wornTrophy(save),'fluxhelm');
  assert.deepEqual([save.shards,save.mats.lr_horn,save.mats.lr_blade,save.mats.lr_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'fluxhelm'),false);
});
test('LodestoneRhino: all melee openers reach horn, shoulders, hooves and weight at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        // Approach the toes from the end away from the other foot.
        const flank=part==='legs' ? (c.z>0?.755:.31) : part==='head'?.825:.59;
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

test('LodestoneRhino: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('polarity');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=2*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.oreField(),s.oreField());
  }
  s.m.t=2*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.oreField(),s.oreField());

  assert.equal(s.oreField().z,0);
  assert.ok(s.oreField().hot);
  s.m.broke.tail=true;assert.equal(s.oreField().radius,.58);
  s.m.broke.arms=true;assert.equal(s.oreField().rocks.length,1);
  s.m.broke.head=true;s.m.t+=1;assert.equal(s.oreField(),null);
  s.setMon('flinch',.3);assert.equal(s.m.orePose,undefined);
});
test('LodestoneRhino: actual moving discs, harmless pause and two return paths, solo + party',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('polarity');
      if(cut)s.m.broke[cut]=true;
      s.m.t=2*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    for(const t of [-.01,.01,.33,.879,.881,1.42,1.431,1.81,2.099,2.101]){
      const out=t>=.88,active=t>0&&(t<.88||t>1.43&&t<2.1);
      const d=13*Math.max(0,Math.min(1,out?(t-1.43)/.67:1-t/.88));
      for(const a of [0,.5,-.5,.25,-.25])for(const e of [-1.061,-1.059,-.581,-.579,0,.579,.581,1.059,1.061]){
        const x=d*Math.sin(a)+e*Math.cos(a),z=d*Math.cos(a)-e*Math.sin(a);
        for(const part of ['head','arms','tail',null]){
          const dirs=out?(part==='head'?[]:[.25,-.25]):part==='arms'?[0]:[0,.5,-.5];
          const hit=active&&dirs.some(b=>Math.hypot(x-d*Math.sin(b),z-d*Math.cos(b))<=(part==='tail'?.58:1.06));
          assert.equal(contact(t,x,z+3.1,part),hit,[t,a,e,part].join('/'));
        }
      }
    }
  }
});
test('LodestoneRhino: each hunter gets at most one hit, not spent on a dodge',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('polarity');
  for(let i=0;i<3;i++){
    s.m.t=[2.34,3.65,3.67][i];
    const {x,z}=s.oreField().rocks[0];
    for(const p of [s.p,ally])Object.assign(p,{x,z,inv:p===ally&&!i?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,i===0);assert.equal(ally.hp<1000,i===1);
  }
});
test('LodestoneRhino: armour, horn and weight track the same beats on both timelines',async()=>{
  const actor=buildMonsterActor('rhino',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Magnetic flux'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','polarity']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.8,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=2*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('polarity');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const base=pos('Skull');
      assert.ok(glow.length);
      const idle=glow[0].emissiveIntensity;
      sample(wind+.44);assert.ok(glow[0].emissiveIntensity>idle+1);
      assert.ok(pos('Skull').y<base.y);
      for(let tick=0;tick<=(wind+2.1+1.9*r)*60;tick+=3){
        sample(tick/60);
        const parts=sim.mParts();
        for(const id of ['head','tail','arms'])for(const tip of w.breaks.parts[id].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(parts.some(p=>p.n===id&&Math.hypot(p.x-v.x,p.z-v.z)<p.r),id+':'+tick);
        }
      }
    }
  }finally{actor.dispose()}
});
test('LodestoneRhino: a frontal approach triggers the ore draw before a rush',()=>{
  for(const size of [.82,1,1.24]){
    const s=hunt(size);s.p.z=23;
    for(let i=0;i<360&&!s.m.last;i++)s.step({p1:{}});
    assert.equal(s.m.last,'polarity');assert.equal(s.oreField().rocks.length,3);
  }
});
