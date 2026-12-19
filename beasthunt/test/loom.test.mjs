import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q51');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q51e':'q51'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('HarpSteed: Atlas alone unlocks all twenty-four side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'loom');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44','q45','q46','q47','q48','q49','q50','q51'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q51e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q51e'),{q22:{n:1},q51:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('loom','thunder'),1.35);
  assert.equal(elemMult('loom','crystal'),1.15);
  assert.equal(elemMult('loom','ice'),.6);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_loom','qs_q51','a_arpeggio','a_loom_nip','a_loom_dip','a_loom_glide',
      'brk_head_loom','brk_arms_loom','brk_tail_loom','tro_lyre'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_hs_|m_hs/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'lyre'),false);save.clears.q51={n:1};
  assert.equal(save.mats.hs_blade,2);assert.ok(makeTrophy(save,'lyre'));assert.equal(wornTrophy(save),'lyre');
  assert.deepEqual([save.shards,save.mats.hs_horn,save.mats.hs_blade,save.mats.hs_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'lyre'),false);
});
test('HarpSteed: all melee openers reach tusks, harps, pelvic fins and tail at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        // Pelvic fins are behind the harps: approach off the rear quarter.
        const a=c.x?-Math.sign(c.x)*Math.PI/(part==='legs'?4:2):part==='tail'?0:Math.PI;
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

test('HarpSteed: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('arpeggio');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.75*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.tideStrings(),s.tideStrings());
  }
  s.m.t=1.75*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.tideStrings(),s.tideStrings());
  copy.m.t=1.75*.85*ELITE.pace+.82;
  assert.equal(copy.tideStrings().r,copy.def.scale*.91);
  copy.m.broke.head=true;assert.equal(copy.tideStrings().r,copy.def.scale*.51);
  copy.m.broke.arms=true;assert.equal(copy.tideStrings(),null);
});
test('HarpSteed: string edges, safe gaps, both beats and one hit per hunter',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part,after=x){
      const s=hunt(size,'kt',elite);
      if(part)s.m.broke[part]=true;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.p.z=6*s.def.scale;s.m.enr=elite;s.startMonAtk('arpeggio');
      const w=1.75*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<111;tick++){
        s.m.t=w+tick/60+.000001;
        for(const p of [s.p,ally])Object.assign(p,{x:(tick<20?x:after)*s.def.scale,z:z*s.def.scale,inv:0,state:'idle',hp:1000});
        const f=s.tideStrings();
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000){assert.ok(f.hot);hits.push(tick)}
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    for(const side of [-1,1]){
      assert.equal(run(side*.909,6),0);
      assert.equal(run(side*.911,6),51);
      assert.equal(run(side*.509,6,'head'),0);
      assert.equal(run(side*.511,6,'head'),-1);
      assert.equal(run(side*1.65,6,'arms'),-1);
      assert.equal(run(side*1.65,6,'tail'),51);
      assert.equal(run(side*1.65,7.001,'tail'),-1);
      assert.equal(run(side*1.65,6,null,0),-1);
      assert.equal(run(0,6,null,side*1.65),0);
      assert.equal(run(side*4.209,6),0);
      assert.equal(run(side*4.211,6),-1);
    }
    assert.equal(run(0,1.499),-1);
    assert.equal(run(0,1.501),0);
    assert.equal(run(0,11.499),0);
    assert.equal(run(0,11.501),-1);
    assert.equal(run(0,6,'arms'),0);
  }
});
test('HarpSteed: second note is a safe time to cross until the announced beat',()=>{
  const s=hunt();
  s.startMonAtk('arpeggio');
  s.m.t=1.99;const f=s.tideStrings();
  assert.equal(f.beat,1);assert.ok(!f.hot);
  assert.deepEqual(f.offsets,[-1.65,1.65]);
  s.m.t=2.599;assert.ok(!s.tideStrings().hot);
  s.m.t=2.601;assert.ok(s.tideStrings().hot);
  s.m.broke.tail=true;assert.equal(s.tideStrings().far,7);
  s.setMon('flinch',.3);assert.equal(s.m.strings,undefined);
});
test('HarpSteed: locked yaw, invulnerability, in-flight cuts and interruption',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.m.yaw=1.23;s.startMonAtk('arpeggio');
  const a=s.tideStrings();s.p.z=-10;s.updMonAtk(.01,10,-1,1,0);
  assert.equal(s.m.yaw,a.yaw);
  const [x,z]=s.mPt(0,6);
  Object.assign(s.p,{x,z,inv:0});Object.assign(ally,{x,z,inv:1,hp:1000});
  s.m.t=1.78;s.updMonAtk(.01,10,-1,1,0);
  assert.ok(s.p.hp<1000);assert.equal(ally.hp,1000);
  s.m.broke.head=true;assert.equal(s.tideStrings().r,.51);
  s.m.t=2.41;assert.equal(s.tideStrings().beat,1);assert.ok(!s.tideStrings().hot);
  s.m.t=2.69;assert.ok(s.tideStrings().hot);
  s.m.broke.tail=true;assert.equal(s.tideStrings().far,7);
  s.m.broke.arms=true;assert.equal(s.tideStrings(),null);
  s.startMonAtk('arpeggio');s.m.state='flinch';assert.equal(s.tideStrings(),null);
});
test('HarpSteed: planted coil, two distinct harp strokes, broken reply',async()=>{
  const actor=buildMonsterActor('loom',5.562*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Strings')glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','unplugged','topple','flinch','swipe','rush','smash','arpeggio']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.04,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.75*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('arpeggio');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.15+2.55*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }
      const high=()=>new T.Box3().setFromObject(w.breaks.parts.arms.tips[0],true).max.y;
      sample(.59*r);
      const low=high();
      sample(1.32*r);
      assert.ok(high()>low+1.1);
      sample(1.54*r);assert.ok(glow.some(m=>m.emissiveIntensity>4));
      sample(wind);
      const down=high();
      sample(wind+.52);
      assert.ok(high()>down+.68);
      sample(wind+.72);
      assert.ok(glow.some(m=>m.emissiveIntensity>4));
      assert.equal(w.current.getClip().name,'arpeggio');
      sim.m.broke.tail=true;sample(wind+.82);
      assert.equal(w.current.getClip().name,'arpeggio');
      sim.m.broke.arms=true;sample(wind+.82);
      assert.equal(w.current.getClip().name,'unplugged');
    }
    for(const [part,count] of [['head',2],['arms',2],['tail',2]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('HarpSteed: a step into a spent string or an outward roll beats the answer; standing still does not',()=>{
  for(const size of [.82,1,1.24])for(const mode of ['centre','gap','walk','roll','cut']){
    const s=hunt(size,'gs');
    s.p.z=6;s.p.x=mode==='centre'?0:1.65*size;
    s.startMonAtk('arpeggio');
    for(let tick=1;tick<=190;tick++){
      if(tick===121&&mode==='cut')s.m.broke.arms=true;
      const move=(mode==='walk'||mode==='roll')&&tick>=123&&tick<123+Math.round(15*size);
      s.step({p1:{moveX:move?-127:0,dodge:mode==='roll'&&tick===123}});
      if(tick===119)assert.equal(s.p.hp<1000,mode==='centre');
    }
    const notes=s.drainEvents().filter(e=>e.name?.startsWith('harp')).map(e=>e.name);
    assert.deepEqual(notes,mode==='cut'?['harpCall']:['harpCall','harpReply']);
    assert.equal(s.p.hp<1000,mode==='centre'||mode==='gap');
    assert.equal(s.m.state,'atk');assert.equal(s.tideStrings(),null);
    if(mode==='walk')assert.ok(Math.abs(s.p.x-3.3*size)<.91*size);
    if(mode==='roll')assert.ok(s.p.x>4.21*size);
  }
});
