import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q70');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q70e':'q70'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('AuroraGlider: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'glider');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q70e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q70e'),{q22:{n:1},q70:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('glider','fire'),1.35);
  assert.equal(elemMult('glider','thunder'),1.15);
  assert.equal(elemMult('glider','ice'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_glider','qs_q70','a_skyrail','a_glider_bite','a_glider_stamp','a_glider_run',
      'brk_head_glider','brk_arms_glider','brk_tail_glider','tro_polarbrush'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_ag_|m_ag/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'polarbrush'),false);save.clears.q70={n:1};
  assert.equal(save.mats.ag_blade,2);assert.ok(makeTrophy(save,'polarbrush'));assert.equal(wornTrophy(save),'polarbrush');
  assert.deepEqual([save.shards,save.mats.ag_horn,save.mats.ag_blade,save.mats.ag_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'polarbrush'),false);
});
test('AuroraGlider: all melee openers reach face, ears, spurs, paws and brush at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        // Approach the toes from the end away from the other foot.
        const flank=part==='legs' ? (c.z>0?.685:.31) : part==='head'?.825:.59;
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

test('AuroraGlider: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('skyrail');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=2*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.glideField(),s.glideField());
  }
  s.m.t=2*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.glideField(),s.glideField());

  assert.equal(s.glideField().z,0);
  assert.ok(s.glideField().hot);
  s.m.broke.tail=true;assert.equal(s.glideField().gap,2.91);
  s.m.broke.arms=true;s.m.broke.head=true;
  assert.equal(s.glideField().rails,false);assert.equal(s.glideField().radius,0);
  s.updMonAtk(.016,10,0,0,0);
  assert.ok(s.m.air&&s.m.y>0);
  s.setMon('flinch',.3);assert.equal(s.m.glidePose,undefined);
  assert.equal(s.m.y,0);assert.ok(!s.m.air);
});
test('AuroraGlider: only the moving edges and landing disc hit in a rotated frame',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.p.z=11*s.def.scale;s.startMonAtk('skyrail');
      if(cut)s.m.broke[cut]=true;
      s.m.t=2*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    for(const x of [-5.081,-5.079,-2.911,-2.909,-1.421,0,1.419,1.421,2.909,2.911,5.079,5.081]){
      for(const t of [-.01,.03,.7,1.39,1.41,1.59,1.61]){
        for(const d of [-.911,-.909,0,.909,.911]){
          const z=Math.min(11,11*t/1.4+1.3)+d;
          const rail=t>=0&&t<1.4&&Math.abs(d)<=.91&&Math.abs(x)>=1.42&&Math.abs(x)<=5.08;
          const impact=t>=1.4&&t<1.6&&Math.hypot(z-11,x)<=3.36;
          assert.equal(contact(t,x,z),rail||impact);
          assert.equal(contact(t,x,z,'head'),rail);
          assert.equal(contact(t,x,z,'arms'),impact);
          assert.equal(contact(t,x,z,'tail'),(rail&&Math.abs(x)>=2.91)||impact);
        }
      }
    }
  }
});
test('AuroraGlider: one hit per hunter, invulnerability does not spend it',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('skyrail');
  for(let i=0;i<3;i++){
    s.m.t=[3.29,3.45,3.58][i];
    for(const p of [s.p,ally])Object.assign(p,{x:2,z:11,inv:p===ally&&!i?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,i===0);assert.equal(ally.hp<1000,i===1);
  }
});
test('AuroraGlider: wings and light follow the glide on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('glider',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Borealis'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','skyrail']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        const flying=k==='skyrail'&&ac.time>=2&&ac.time<3.4;
        assert.ok(box.min.y>-.01&&box.min.y<(flying?.51:.04)&&box.max.y<6.8,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=2*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('skyrail');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.6+2*r)*60;tick+=3){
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
      const span=()=>pos('ForeR').distanceTo(pos('ForeL'));
      sample(1.71*r);
      const tucked=span(),low=pos('Spine').y;
      sample(wind+.67);
      assert.ok(pos('Spine').y>low+.24);
      assert.ok(span()>tucked+4);
      assert.ok(lights('Borealis')>3.5);
      sample(wind+1.42);
      assert.ok(span()<tucked+.8);
      assert.ok(w.model.getObjectByName('LidL').scale.z<.3);
      sample(wind+1.6+.54*r);
      assert.ok(pos('Spine').y<low+.27);
      assert.ok(lights('Borealis')<1);
      assert.equal(w.current.getClip().name,'skyrail');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='tail'?1:2);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('AuroraGlider: run under the glide, then counter the tail during recovery',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=11*scale;s.m.enr=elite;s.startMonAtk('skyrail');
    const wind=2*(elite?.85*ELITE.pace:1);
    for(let tick=1;tick<=Math.ceil((wind+1.63)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.head=true;
      s.step({p1:{moveZ:mode==='step'&&s.p.z>6.43*scale?-127:0}});
    }
    const notes=s.drainEvents().filter(e=>['gliderWhistle','gliderSail'].includes(e.name)).map(e=>e.name);
    assert.deepEqual(notes,['gliderWhistle','gliderSail']);
    assert.equal(s.p.hp<1000,mode==='wait',size+':'+mode+':'+s.p.z/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.glideField(),null);
    assert.equal(s.m.y,0);assert.ok(!s.m.air);
    assert.ok(Math.abs(s.m.z-11*scale)<.01);
    if(mode==='step'){
      s.p.yaw=0;s.p.input.aimYaw=0;
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.tail>0);
    }
  }
});
test('AuroraGlider: diagonal gait keeps a foot planted and swings the brush',async()=>{
  const actor=buildMonsterActor('glider',5.3);await actor.ready;
  try{
    const w=actor.motion;
    for(const name of ['walk','run']){
      const a=w.actions[name];
      w.mixer.stopAllAction();a.reset().play();a.paused=true;
      const zs=[];
      for(let i=0;i<32;i++){
        a.time=a.getClip().duration*i/32;w.mixer.update(0);w.ground();
        const pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
        const levels=['ForeL','HindR','ForeR','HindL'].map(k=>pos(k).y/w.model.scale.y);
        assert.ok(Math.abs(Math.min(...levels)-1.22)<.005);
        if(i%16===0)assert.ok(levels.filter(y=>y>1.38).length===2);
        zs.push(new T.Box3().setFromObject(w.breaks.parts.tail.tips[0],true).getCenter(new T.Vector3()).x);
      }
      assert.ok(Math.max(...zs)-Math.min(...zs)>(name==='run'?1.1:.7));
    }
  }finally{actor.dispose();}
});

test('AuroraGlider: both cuts stop the attack, even during a cast',()=>{
  const s=hunt();
  s.startMonAtk('skyrail');
  Object.assign(s.m.broke,{head:true,arms:true,tail:true});
  for(let tick=0;tick<=330;tick++){
    s.m.t=tick/60;
    Object.assign(s.p,{x:2,z:10});
    if(s.m.state==="atk")s.updMonAtk(1/60,6,0,0,0);
  }
  assert.equal(s.p.hp,1000);
  s.random=()=>0;
  s.pickAttack(11,.27);assert.notEqual(s.m.ak,'skyrail');
});

test('AuroraGlider: a wall clips travel without rotating the lane or snapping on landing',()=>{
  const s=hunt();s.m.z=s.R-11;s.p.z=s.R;
  s.startMonAtk('skyrail');
  assert.equal(s.glideField().length,9);
  for(let i=0;i<240;i++){
    s.m.t=i/60;s.updMonAtk(1/60,11,0,0,0);
    assert.equal(s.m.x,0);assert.ok(s.m.z<=s.R-2);
  }
  assert.equal(s.m.z,s.R-2);
  s.setMon('chase');s.pickAttack(11,0);
  assert.notEqual(s.m.ak,'skyrail');
});

test('AuroraGlider: a frontal approach leaves room for the glide before the first rush',()=>{
  for(const size of [.82,1,1.24]){
    const s=hunt(size);s.p.z=23;
    for(let i=0;i<360&&!s.m.last;i++)s.step({p1:{}});
    assert.equal(s.m.last,'skyrail');
    assert.ok(s.glideField().length>=12&&s.glideField().length<=15);
  }
});
