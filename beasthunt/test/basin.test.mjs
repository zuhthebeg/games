import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q69');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q69e':'q69'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('BasinHippo: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'basin');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q69e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q69e'),{q22:{n:1},q69:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('basin','thunder'),1.35);
  assert.equal(elemMult('basin','fire'),1.15);
  assert.equal(elemMult('basin','ice'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_basin','qs_q69','a_floodjaw','a_basin_bite','a_basin_stamp','a_basin_run',
      'brk_head_basin','brk_arms_basin','brk_tail_basin','tro_pondlotus'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_bh_|m_bh/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'pondlotus'),false);save.clears.q69={n:1};
  assert.equal(save.mats.bh_blade,2);assert.ok(makeTrophy(save,'pondlotus'));assert.equal(wornTrophy(save),'pondlotus');
  assert.deepEqual([save.shards,save.mats.bh_horn,save.mats.bh_blade,save.mats.bh_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'pondlotus'),false);
});
test('BasinHippo: all melee openers reach tusks, spillways, feet and fan at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        // Approach the toes from the end away from the other foot.
        const flank=part==='legs' ? (c.z>0?.62:.31) : part==='head'?.84:.48;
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

test('BasinHippo: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('floodjaw');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=2*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.pondField(),s.pondField());
  }
  s.m.t=2*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.pondField(),s.pondField());

  assert.equal(s.pondField().z,0);
  assert.ok(s.pondField().hot);
  s.m.broke.tail=true;assert.equal(s.pondField().half,2.43);
  s.m.broke.arms=true;s.m.broke.head=true;
  assert.equal(s.pondField(),null);
  s.setMon('flinch',.3);assert.equal(s.m.pondPose,undefined);
});
test('BasinHippo: curved closing edges, not their warning bed, hit at all sizes and cuts',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('floodjaw');
      if(cut)s.m.broke[cut]=true;
      s.m.t=2*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    for(const x of [-4.339,-2,0,2.429,2.431,4.339,4.341]){
      for(const t of [-.01,0,.46,.92,1.09,1.11]){
        const hot=t>=0&&t<1.1&&Math.abs(x)<=4.34;
        const h=(4.19-.126*x*x)*(t<=0?1:t===.46?.5:0);
        for(const sign of [-1,1])for(const d of [-.651,-.649,0,.649,.651]){
          const z=7.6+sign*h+d;
          const near=Math.abs(z-7.6+h)<=.65,far=Math.abs(z-7.6-h)<=.65;
          assert.equal(contact(t,x,z),hot&&(near||far));
          assert.equal(contact(t,x,z,'head'),hot&&far);
          assert.equal(contact(t,x,z,'arms'),hot&&near);
          assert.equal(contact(t,x,z,'tail'),hot&&Math.abs(x)<=2.43&&(near||far));
        }
      }
    }
  }
});
test('BasinHippo: one bite per hunter, invulnerability does not spend it',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('floodjaw');
  for(let i=0;i<3;i++){
    s.m.t=[2.92,3,3.09][i];
    for(const p of [s.p,ally])Object.assign(p,{x:0,z:7.16,inv:p===ally&&!i?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,i===0);assert.equal(ally.hp<1000,i===1);
  }
});
test('BasinHippo: jaws and pool follow the snap on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('basin',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Spring'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','floodjaw']){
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
      sim.m.enr=enr;sim.startMonAtk('floodjaw');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.1+2*r)*60;tick+=3){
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
      // Measure between the lip margins, not the nearly stationary hinges.
      const lip=(k,y,z)=>w.model.getObjectByName(k).localToWorld(new T.Vector3(0,y,z)).y;
      const gap=()=>lip('Mask',2.42,-.46)-lip('Mandible',2.12,.36);
      sample(.89*r);
      const shut=gap(),low=pos('Pond').y;
      sample(wind+.24);
      assert.ok(pos('Pond').y>low+.36);
      assert.ok(gap()>shut+1.67);
      assert.ok(w.model.getObjectByName('LidL').scale.z>.99);
      assert.ok(lights('Spring')>3.5);
      sample(wind+.93);
      assert.ok(gap()<shut+.32);
      assert.ok(w.model.getObjectByName('LidL').scale.z<.3);
      sample(wind+1.1+.72*r);
      assert.ok(pos('Pond').y<low+.21);
      assert.ok(lights('Spring')<1);
      assert.equal(w.current.getClip().name,'floodjaw');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='tail'?1:2);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('BasinHippo: step out or break the tusks, then reach the head in recovery',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=6.46*scale;s.m.enr=elite;s.startMonAtk('floodjaw');
    const wind=2*(elite?.85*ELITE.pace:1);
    for(let tick=1;tick<=Math.ceil((wind+1.12)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.head=true;
      s.step({p1:{moveX:mode==='step'&&s.p.x<4.63*scale?-127:0}});
    }
    const notes=s.drainEvents().filter(e=>['basinDraw','basinClose'].includes(e.name)).map(e=>e.name);
    assert.deepEqual(notes,['basinDraw','basinClose']);
    assert.equal(s.p.hp<1000,mode==='wait',size+':'+mode+':'+s.p.x/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.pondField(),null);
    if(mode==='step'){
      for(let i=0;i<70&&Math.abs(s.p.x)>.19;i++)s.step({p1:{moveX:127*Math.sign(s.p.x),moveZ:Math.abs(s.p.z)>5.44*scale?-93:0}});
      s.p.yaw=Math.PI;s.p.input.aimYaw=Math.PI;
      assert.equal(s.m.state,'atk');
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});
test('BasinHippo: diagonal gait keeps a foot planted and swings the fan tip',async()=>{
  const actor=buildMonsterActor('basin',4.36);await actor.ready;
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
      assert.ok(Math.max(...zs)-Math.min(...zs)>1.1);
    }
  }finally{actor.dispose();}
});

test('BasinHippo: a fully broken floodjaw cannot create a late invisible hit',()=>{
  const s=hunt();
  s.startMonAtk('floodjaw');
  Object.assign(s.m.broke,{head:true,arms:true,tail:true});
  for(let tick=0;tick<=330;tick++){
    s.m.t=tick/60;
    Object.assign(s.p,{x:2,z:6});
    assert.equal(s.pondField(),null);
    if(s.m.state==="atk")s.updMonAtk(1/60,6,0,0,0);
  }
  assert.equal(s.p.hp,1000);
  assert.ok(!s.drainEvents().some(e=>e.name==='basinClose'));
  s.random=()=>0;
  assert.ok(s.pickAttack(7,0));assert.notEqual(s.m.ak,'floodjaw');
});

test('BasinHippo: the AI avoids casting through a lost bank or beyond a cut tail',()=>{
  for(const size of [.82,1,1.24]){
    for(const [part,dist,angle] of [['tail',10,.29],['arms',10,0],['head',5,0]]){
      const s=hunt(size);s.random=()=>0;
      s.m.broke[part]=true;
      s.pickAttack(dist*size,angle);assert.notEqual(s.m.ak,'floodjaw');
      assert.ok(s.pickAttack(7.6*size,0));assert.equal(s.m.ak,'floodjaw');
    }
  }
});
