import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q65');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q65e':'q65'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('ReedDarter: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'darter');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q65e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q65e'),{q22:{n:1},q65:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('darter','ice'),1.35);
  assert.equal(elemMult('darter','fire'),1.15);
  assert.equal(elemMult('darter','thunder'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_darter','qs_q65','a_skimmer','a_darter_nip','a_darter_maul','a_darter_dart',
      'brk_head_darter','brk_arms_darter','brk_tail_darter','tro_reedpin'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_rd_|m_rd/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'reedpin'),false);save.clears.q65={n:1};
  assert.equal(save.mats.rd_blade,2);assert.ok(makeTrophy(save,'reedpin'));assert.equal(wornTrophy(save),'reedpin');
  assert.deepEqual([save.shards,save.mats.rd_horn,save.mats.rd_blade,save.mats.rd_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'reedpin'),false);
});
test('ReedDarter: all melee openers reach crown, forewings, legs and paddles at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        // Reach the forelegs at a diagonal, past the extended wing.
        const flank=part==='legs' && c.z>1 ? .81 : c.z>0 ? .36 : .5;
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

test('ReedDarter: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('skimmer');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.8*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.skipField(),s.skipField());
  }
  s.m.t=1.8*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.skipField(),s.skipField());

  assert.equal(s.skipField().z,0);
  assert.ok(s.skipField().hot);
  s.m.broke.tail=true;assert.equal(s.skipField().marks.length,6);
  s.m.broke.arms=true;s.m.broke.head=true;
  assert.equal(s.skipField(),null);
  s.setMon('flinch',.3);assert.equal(s.m.skipPose,undefined);
});
test('ReedDarter: every landing agrees across yaw, sizes, breaks and both hunters',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('skimmer');
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.8*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    for(let i=0;i<3;i++)for(const side of [-1,0,1]){
      const x=side*[3.14,4.45,5.39][i],z=side?2.64+2.88*i:3.5+3*i,t=i*.49,r=1.51+.065*i;
      assert.ok(!contact(t-.001,x,z));assert.ok(!contact(t+.261,x,z));
      assert.ok(contact(t+.12,x,z+r-.001));assert.ok(!contact(t+.12,x,z+r+.001));
      assert.ok(!contact(t+.12,x,z,side?'arms':'head'));
      assert.equal(contact(t+.12,x,z,'tail'),i<2);
      assert.ok(contact(t+.13,x,z,side?'head':'arms'));
      assert.ok(!contact(t+.13,2.2,6.5));
    }
  }
});
test('ReedDarter: one hit per hunter per cast; invulnerability does not spend it',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('skimmer');
  for(let i=0;i<3;i++){
    s.m.t=1.91+.49*i;
    for(const p of [s.p,ally])Object.assign(p,{x:0,z:3.5+3*i,inv:p===ally&&!i?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,i===0);assert.equal(ally.hp<1000,i===1);
  }
});
test('ReedDarter: wings load and strike on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('darter',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Ion'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','skimmer']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.8,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.8*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('skimmer');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.24+1.96*r)*60;tick+=3){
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
      sample(1.5*r);
      const peak=pos('Breast'),paddle=pos('Reed3');
      assert.ok(lights('Ion')>3.5);
      sample(wind+.13);
      assert.ok(pos('Breast').y<peak.y-.28);
      sample(wind+1.24+.61*r);
      assert.ok(pos('Reed3').y<paddle.y-1);
      assert.ok(glow.every(m=>m.emissiveIntensity<1.2));
      assert.equal(w.current.getClip().name,'skimmer');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='tail'?1:2);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('ReedDarter: sidestep the central skips or break the crown; punish in recovery',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=6.5*scale;s.m.enr=elite;s.startMonAtk('skimmer');
    const wind=1.8*(elite?.85*ELITE.pace:1);
    for(let tick=1;tick<=Math.ceil((wind+1.27)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.head=true;
      s.step({p1:{moveX:mode==='step'&&s.p.x<2.11*scale?-127:0}});
    }
    const notes=s.drainEvents().filter(e=>['reedBuzz','reedPop'].includes(e.name)).map(e=>e.name);
    assert.deepEqual(notes,['reedBuzz','reedPop','reedPop','reedPop']);
    assert.equal(s.p.hp<1000,mode==='wait',size+':'+mode+':'+s.p.x/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.skipField(),null);
    if(mode==='step'){
      for(let i=0;i<60&&s.p.x>.13;i++)s.step({p1:{moveX:127,moveZ:-110}});
      s.p.yaw=Math.PI;s.p.input.aimYaw=Math.PI;
      assert.equal(s.m.state,'atk');
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});
test('ReedDarter: a tripod is always planted',async()=>{
  const actor=buildMonsterActor('darter',3.731);await actor.ready;
  try{
    const w=actor.motion;
    for(const name of ['walk','run']){
      const a=w.actions[name];
      w.mixer.stopAllAction();a.reset().play();a.paused=true;
      for(const phase of [.25,.75]){
        a.time=a.getClip().duration*phase;w.mixer.update(0);w.ground();
        for(const s of ['L','R'])for(let i=0;i<3;i++){
          const foot=actor.root.getObjectByName('Toe'+s+i);
          const y=foot.getWorldPosition(new T.Vector3()).y;
          const lift=((s==='L')!==(i===1))===(phase===.25);
          assert.ok(lift?y>1.22:Math.abs(y-1)<.04,name+':'+foot.name+':'+y);
        }
      }
    }
  }finally{actor.dispose();}
});

test('ReedDarter: a fully broken skimmer cannot create a late invisible hit',()=>{
  const s=hunt();
  s.startMonAtk('skimmer');
  Object.assign(s.m.broke,{head:true,arms:true,tail:true});
  for(let tick=0;tick<=300;tick++){
    s.m.t=tick/60;
    Object.assign(s.p,{x:2,z:6});
    assert.equal(s.skipField(),null);
    s.updMonAtk(1/60,6,0,0,0);
  }
  assert.equal(s.p.hp,1000);
  assert.ok(!s.drainEvents().some(e=>e.name==='reedPop'));
  s.random=()=>0;
  assert.ok(s.pickAttack(7,0));assert.notEqual(s.m.ak,'skimmer');
});
