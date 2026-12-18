import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q39');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q39e':'q39'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('SickleDrake: Atlas alone unlocks all twelve side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'sickle');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q39e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q39e'),{q22:{n:1},q39:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('sickle','fire'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_sickle','qs_q39','a_floe','a_sickle_fang','a_sickle_slam','a_sickle_crawl',
      'brk_head_sickle','brk_arms_sickle','brk_tail_sickle','tro_frostcomb'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_sd_|m_sd/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'frostcomb'),false);save.clears.q39={n:1};
  assert.equal(save.mats.sd_blade,2);assert.ok(makeTrophy(save,'frostcomb'));assert.equal(wornTrophy(save),'frostcomb');
  assert.deepEqual([save.shards,save.mats.sd_horn,save.mats.sd_blade,save.mats.sd_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'frostcomb'),false);
});
test('SickleDrake: all melee openers reach the crest, sickles and plumes at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    // Approach the blade from the flank.
    if(part==='arms')Object.assign(s.p,{x:c.x-c.r-.86,z:c.z,yaw:Math.PI/2});
    else Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('SickleDrake: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('floe');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.4*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<184;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.drakeIce(),s.drakeIce());
  }
  s.m.t=2.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.drakeIce(),s.drakeIce());
  copy.m.t=1.4*.85*ELITE.pace+.82;
  assert.equal(copy.drakeIce().flip,true);
  copy.m.broke.arms=true;assert.equal(copy.drakeIce(),null);
});
test('SickleDrake: two complementary sets of ice, breaks can only remove cells',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part){
      const s=hunt(size,'kt',elite);
      if(part)s.m.broke[part]=true;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.startMonAtk('floe');
      const w=1.4*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<86;tick++){
        s.m.t=w+tick/60;
        for(const p of [s.p,ally])Object.assign(p,{x,z:1.36*size+z,inv:0,state:'idle',hp:1000});
        const f=s.drakeIce();
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000){assert.ok(f.active);hits.push(tick)}
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    for(let j=0;j<4;j++)for(let i=-1;i<=1;i++){
      const beat=((i+j)&1)?68:0,x=i*4,z=2+j*4;
      assert.equal(run(x,z),beat);
      assert.equal(run(x,z,'arms'),beat?-1:0);
      assert.equal(run(x,z,'head'),j===3?-1:beat);
      assert.equal(run(x,z,'tail'),j===0?-1:beat);
    }
    assert.equal(run(0,-.02),-1);assert.equal(run(0,16.01),-1);
    assert.equal(run(6.01,6),-1);assert.equal(run(5.99,6),0);
    assert.equal(run(1.99,2),0);assert.equal(run(2.01,2),68);
  }
});
test('SickleDrake: escape onto a spent tile without rolling; either stationary tile is unsafe',()=>{
  for(const plan of ['first','second','move']){
    const s=hunt(1,'gs');s.p.z=plan==='first'?11.36:7.36;s.startMonAtk('floe');
    for(let tick=1;tick<=186;tick++){
      s.step({p1:{moveX:0,moveZ:plan==='move'&&tick>=102&&s.p.z<11?127:0}});
    }
    assert.equal(s.p.hp===1000,plan==='move',plan+':'+s.p.z);
    assert.equal(s.m.state,'atk');assert.equal(s.drakeIce(),null);
    s.setMon('flinch',.7);assert.ok(!s.m.iceGrid);
  }
});
test('SickleDrake: rotated cells hit only the exposed owner, never turn after windup',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.m.yaw=1.23;s.startMonAtk('floe');
  const a=s.drakeIce();s.p.z=-10;s.updMonAtk(.01,10,-1,1,0);
  assert.equal(s.m.yaw,a.yaw);
  Object.assign(s.p,a.cells[0],{inv:0});Object.assign(ally,a.cells[1],{inv:1,hp:1000});
  s.m.t=1.42;s.updMonAtk(.01,10,-1,1,0);
  assert.ok(s.p.hp<1000);assert.equal(ally.hp,1000);
});
test('SickleDrake: loaded contacts, planted feet, alternating claw lift, shortened follow-up',async()=>{
  const actor=buildMonsterActor('sickle',4.92);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    let glow;
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Glacial')glow=o.material});
    for(const k of ['idle','walk','run','roar','dead','blunt','topple','flinch','swipe','rush','smash','floe']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.3,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.4*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('floe');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.4+2*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }
      sample(1.06*r);const high=pos('KnifeL').y;
      sample(wind);assert.ok(glow.emissiveIntensity>3);
      assert.ok(high-pos('KnifeL').y>.95);
      sample(wind+.79);assert.ok(pos('KnifeR').y>pos('KnifeL').y+.28);
      sample(wind+1.13);assert.ok(glow.emissiveIntensity>3);
      sim.m.broke.arms=true;sample(wind+1.13);assert.ok(glow.emissiveIntensity<1);
      assert.equal(w.current.getClip().name,'blunt');
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
