import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q48');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q48e':'q48'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('StarMole: Atlas alone unlocks all twenty-one side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'mole');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44','q45','q46','q47','q48'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q48e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q48e'),{q22:{n:1},q48:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('mole','fire'),1.35);
  assert.equal(elemMult('mole','ice'),1.15);
  assert.equal(elemMult('mole','thunder'),.65);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_mole','qs_q48','a_furrow','a_mole_nip','a_mole_heave','a_mole_drill',
      'brk_head_mole','brk_arms_mole','brk_tail_mole','tro_lodestar'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_st_|m_st/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'lodestar'),false);save.clears.q48={n:1};
  assert.equal(save.mats.st_blade,2);assert.ok(makeTrophy(save,'lodestar'));assert.equal(wornTrophy(save),'lodestar');
  assert.deepEqual([save.shards,save.mats.st_horn,save.mats.st_blade,save.mats.st_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'lodestar'),false);
});
test('StarMole: all melee openers reach crest, claws, hind paws and tail at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        const a=c.x?-Math.sign(c.x)*Math.PI/2:part==='tail'?0:Math.PI;
        s.p.lock=lock;
        // The lock ray is the camera input, independent of the hunter's yaw.
        s.p.input.aimYaw=a;
        Object.assign(s.p,{x:c.x-Math.sin(a)*(c.r+.86),z:c.z-Math.cos(a)*(c.r+.86),yaw:a});
        const label=[size,weapon,part,c.x,lock].join(':');
        if(lock)assert.equal(s.aimPart().n,part,label);
        assert.ok(s.meleeHit(WTYPES[weapon].light[0]),label);
        assert.ok(s.m.brk[part]>0,label);
      }
    }
  }
});

test('StarMole: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('furrow');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.75*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.faultLines(),s.faultLines());
  }
  s.m.t=1.75*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.faultLines(),s.faultLines());
  copy.m.t=1.75*.85*ELITE.pace+.82;
  assert.equal(copy.faultLines().rows[0].lo,3.14);
  copy.m.broke.head=true;assert.equal(copy.faultLines().rows[0].lo,6.85);
  copy.m.broke.tail=true;assert.equal(copy.faultLines(),null);
});
test('StarMole: furrows, safe centre, far-to-near return, breaks and single-hit ledger',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part,after=x){
      const s=hunt(size,'kt',elite);
      if(part)s.m.broke[part]=true;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.startMonAtk('furrow');
      const w=1.75*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<111;tick++){
        s.m.t=w+tick/60+.000001;
        for(const p of [s.p,ally])Object.assign(p,{x:(tick<20?x:after)*size,z:z*size,inv:0,state:'idle',hp:1000});
        const f=s.faultLines();
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000){assert.ok(f.hot);hits.push(tick)}
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    for(const side of [-1,1]){
      assert.equal(run(side*4.369,6),0);assert.equal(run(side*4.371,6),-1);
      assert.equal(run(side*3.779,6,'arms'),0);assert.equal(run(side*3.781,6,'arms'),-1);
      assert.equal(run(side*3,2.259),-1);assert.equal(run(side*3,2.261),0);
      assert.equal(run(side*3,10.649),0);assert.equal(run(side*3,10.651),-1);
      assert.equal(run(0,5,null,side*3),-1);
      assert.equal(run(side*3,5,null,0),0);
    }
    assert.equal(run(0,3.139),-1);
    assert.ok(run(0,3.141)>run(0,6));
    assert.ok(run(0,6)>run(0,10)&&run(0,10)>60);
    assert.equal(run(0,6.849,'head'),-1);
    assert.equal(run(0,6.851,'head'),run(0,6.851));
    assert.equal(run(0,8,'tail'),-1);assert.ok(run(0,8,'arms')>60);
  }
});
test('StarMole: locked yaw, invulnerability, in-flight cuts and interruption',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.m.yaw=1.23;s.startMonAtk('furrow');
  const a=s.faultLines();s.p.z=-10;s.updMonAtk(.01,10,-1,1,0);
  assert.equal(s.m.yaw,a.yaw);
  const [x,z]=s.mPt(3,6);
  Object.assign(s.p,{x,z,inv:0});Object.assign(ally,{x,z,inv:1,hp:1000});
  s.m.t=1.78;s.updMonAtk(.01,10,-1,1,0);
  assert.ok(s.p.hp<1000);assert.equal(ally.hp,1000);
  s.m.broke.arms=true;assert.equal(s.faultLines().rows[0].width,.78);
  s.m.t=2.41;assert.equal(s.faultLines().beat,1);assert.ok(!s.faultLines().hot);
  s.m.t=3.05;const [{lo,hi}]=s.faultLines().rows;
  assert.ok(Math.abs(lo-6.214615384615)<1e-8&&Math.abs(hi-8.314615384615)<1e-8);
  s.m.broke.head=true;
  assert.deepEqual(s.faultLines().rows,[{u:0,width:1.63,lo:6.85,hi}]);
  s.m.broke.tail=true;assert.equal(s.faultLines(),null);
  s.startMonAtk('furrow');s.m.state='flinch';assert.equal(s.faultLines(),null);
});
test('StarMole: planted feet, lifting arms and moving break targets',async()=>{
  const actor=buildMonsterActor('mole',4.328);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Quartz')glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','hollow','topple','flinch','swipe','rush','smash','furrow']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.3,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.75*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('furrow');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.65+2.05*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }
      sample(1.326*r);const high=pos('Skull').y,raised=pos('PalmR').y;
      sample(1.37*r);assert.ok(glow.some(m=>m.emissiveIntensity>4));
      sample(wind);
      assert.ok(high-pos('Skull').y>.3);
      assert.ok(raised-pos('PalmR').y>.48);
      const foot=part=>new T.Box3().setFromObject(w.breaks.parts[part].tips[0],true).min.y;
      assert.ok(foot('arms')<.09);
      sample(wind+.64);assert.ok(foot('tail')>1.65);
      sample(wind+1);assert.ok(foot('tail')<.1);
      sample(wind+.71);assert.equal(glow.filter(m=>m.emissiveIntensity>4).length,1);
      assert.equal(w.current.getClip().name,'furrow');
      sim.m.broke.arms=true;sample(wind+.82);
      assert.equal(w.current.getClip().name,'furrow');
      sim.m.broke.tail=true;sample(wind+.82);
      assert.equal(w.current.getClip().name,'hollow');
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
