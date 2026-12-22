import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q68');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q68e':'q68'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('AshFrill: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'frill');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q68e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q68e'),{q22:{n:1},q68:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('frill','ice'),1.35);
  assert.equal(elemMult('frill','thunder'),1.15);
  assert.equal(elemMult('frill','fire'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_frill','qs_q68','a_sunshade','a_frill_nip','a_frill_stamp','a_frill_run',
      'brk_head_frill','brk_arms_frill','brk_tail_frill','tro_ashdiadem'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_af_|m_af/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'ashdiadem'),false);save.clears.q68={n:1};
  assert.equal(save.mats.af_blade,2);assert.ok(makeTrophy(save,'ashdiadem'));assert.equal(wornTrophy(save),'ashdiadem');
  assert.deepEqual([save.shards,save.mats.af_horn,save.mats.af_blade,save.mats.af_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'ashdiadem'),false);
});
test('AshFrill: all melee openers reach horn, webs, feet and radiator at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        // Approach the toes from the end away from the other foot.
        const flank=part==='legs' ? (c.z>0?.74:.36) : .48;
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

test('AshFrill: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('sunshade');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=2*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.ashField(),s.ashField());
  }
  s.m.t=2*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.ashField(),s.ashField());

  assert.equal(s.ashField().z,0);
  assert.ok(s.ashField().hot);
  s.m.broke.tail=true;assert.equal(s.ashField().range,7.1);
  s.m.broke.arms=true;s.m.broke.head=true;
  assert.equal(s.ashField(),null);
  s.setMon('flinch',.3);assert.equal(s.m.ashPose,undefined);
});
test('AshFrill: only active beams hit; pillar shadows stay safe at all sizes and cuts',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,a,r,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('sunshade');
      if(cut)s.m.broke[cut]=true;
      s.m.t=2*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(r*Math.sin(a),r*Math.cos(a));
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    for(const d of [-1,1]){
      for(const t of [-.01,.01,.67,1.09,1.11]){
        const hot=t>=0&&t<1.1;
        for(const r of [2.601,7.099,7.101,12.199]){
          for(const a of [0,.2149,.2151,.36,.5059,.5061,.8969,.8971,2.64]){
            const center=a<=.215,wing=a>=.506&&a<=.897;
            assert.equal(contact(t,d*a,r),hot&&(center||wing));
            assert.equal(contact(t,d*a,r,'arms'),hot&&center);
            assert.equal(contact(t,d*a,r,'head'),hot&&wing);
            assert.equal(contact(t,d*a,r,'tail'),hot&&r<7.1&&(center||wing));
          }
        }
        assert.ok(!contact(t,0,2.599));assert.ok(!contact(t,.61,12.201));
      }
    }
  }
});
test('AshFrill: the sustained burn hits once per hunter, invulnerability does not spend it',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('sunshade');
  for(let i=0;i<3;i++){
    s.m.t=[2.01,2.38,3.09][i];
    for(const p of [s.p,ally])Object.assign(p,{x:0,z:7.16,inv:p===ally&&!i?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,i===0);assert.equal(ally.hp<1000,i===1);
  }
});
test('AshFrill: frill and light follow the heat on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('frill',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Caldera'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','sunshade']){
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
      sim.m.enr=enr;sim.startMonAtk('sunshade');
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
      const spread=()=>new T.Box3().setFromObject(w.breaks.parts.arms.tips[0],true).getSize(new T.Vector3()).x;
      sample(1.19*r);
      const folded=spread(),low=pos('Cranium').y;
      sample(wind+.09);
      assert.ok(pos('Cranium').y>low+.43);
      assert.ok(spread()>folded+1);
      assert.ok(lights('Caldera')>3.5);
      sample(wind+1.1+.84*r);
      assert.ok(spread()<folded+.5);
      assert.ok(pos('Cranium').y<low+.06);
      assert.ok(lights('Caldera')<1);
      assert.equal(w.current.getClip().name,'sunshade');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='arms'?2:1);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('AshFrill: move into shade or break the horn, then reach the head in recovery',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=6.6*scale;s.m.enr=elite;s.startMonAtk('sunshade');
    const wind=2*(elite?.85*ELITE.pace:1);
    for(let tick=1;tick<=Math.ceil((wind+1.12)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.head=true;
      s.step({p1:{moveX:mode==='step'&&s.p.x<2.25*scale?-127:0}});
    }
    const notes=s.drainEvents().filter(e=>['frillSet','frillBurn'].includes(e.name)).map(e=>e.name);
    assert.deepEqual(notes,['frillSet','frillBurn']);
    assert.equal(s.p.hp<1000,mode==='wait',size+':'+mode+':'+s.p.x/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.ashField(),null);
    if(mode==='step'){
      for(let i=0;i<60&&Math.abs(s.p.x)>.13;i++)s.step({p1:{moveX:127*Math.sign(s.p.x),moveZ:-110}});
      s.p.yaw=Math.PI;s.p.input.aimYaw=Math.PI;
      assert.equal(s.m.state,'atk');
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});
test('AshFrill: diagonal gait keeps a foot planted and flexes the spine',async()=>{
  const actor=buildMonsterActor('frill',4.993);await actor.ready;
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
        assert.ok(Math.abs(Math.min(...levels)-1)<.005);
        if(i%16===0)assert.ok(levels.filter(y=>y>1.17).length===2);
        zs.push(pos('Whip').x);
      }
      assert.ok(Math.max(...zs)-Math.min(...zs)>.39);
    }
  }finally{actor.dispose();}
});

test('AshFrill: a fully broken sunshade cannot create a late invisible hit',()=>{
  const s=hunt();
  s.startMonAtk('sunshade');
  Object.assign(s.m.broke,{head:true,arms:true,tail:true});
  for(let tick=0;tick<=330;tick++){
    s.m.t=tick/60;
    Object.assign(s.p,{x:2,z:6});
    assert.equal(s.ashField(),null);
    if(s.m.state==="atk")s.updMonAtk(1/60,6,0,0,0);
  }
  assert.equal(s.p.hp,1000);
  assert.ok(!s.drainEvents().some(e=>e.name==='frillBurn'));
  s.random=()=>0;
  assert.ok(s.pickAttack(7,0));assert.notEqual(s.m.ak,'sunshade');
});

test('AshFrill: no short beam is chosen for a hunter outside its reach',()=>{
  for(const size of [.82,1,1.24]){
    const s=hunt(size);
    s.random=()=>0;
    s.m.broke.tail=true;
    assert.ok(s.pickAttack(7.2*size,0));assert.notEqual(s.m.ak,'sunshade');
    assert.ok(s.pickAttack(6*size,0));assert.equal(s.m.ak,'sunshade');
  }
});
