import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q41');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q41e':'q41'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('VoltCaiman: Atlas alone unlocks all fourteen side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'caiman');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q41e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q41e'),{q22:{n:1},q41:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('caiman','ice'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_caiman','qs_q41','a_fork','a_caiman_fang','a_caiman_slam','a_caiman_crawl',
      'brk_head_caiman','brk_arms_caiman','brk_tail_caiman','tro_stormfin'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_vc_|m_vc/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'stormfin'),false);save.clears.q41={n:1};
  assert.equal(save.mats.vc_blade,2);assert.ok(makeTrophy(save,'stormfin'));assert.equal(wornTrophy(save),'stormfin');
  assert.deepEqual([save.shards,save.mats.vc_horn,save.mats.vc_blade,save.mats.vc_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'stormfin'),false);
});
test('VoltCaiman: all melee openers reach the horns, electrodes and rudder at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    // Approach the electrode from the flank.
    if(part==='arms')Object.assign(s.p,{x:c.x-c.r-.86,z:c.z,yaw:Math.PI/2});
    else Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('VoltCaiman: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('fork');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.4*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<184;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.liveChannels(),s.liveChannels());
  }
  s.m.t=2.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.liveChannels(),s.liveChannels());
  copy.m.t=1.4*.85*ELITE.pace+.82;
  const n=copy.liveChannels().lines.length;
  copy.m.broke.tail=true;assert.equal(copy.liveChannels().lines.length,n-2);
});
test('VoltCaiman: trunk to branches to tips, rounded caps and once-only hits on all owners',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part){
      const s=hunt(size,'kt',elite);
      if(part)s.m.broke[part]=true;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.startMonAtk('fork');
      const w=1.4*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<86;tick++){
        s.m.t=w+tick/60;
        for(const p of [s.p,ally])Object.assign(p,{x:x*size,z:z*size,inv:0,state:'idle',hp:1000});
        const f=s.liveChannels();
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000){assert.ok(f.beat>=0);hits.push(tick)}
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    assert.equal(run(0,7),0);assert.equal(run(0,10),29);assert.equal(run(0,10,'head'),-1);
    for(const side of [-1,1]){
      assert.equal(run(side*7,-7),58);assert.equal(run(side*7,-7,'tail'),-1);
      assert.equal(run(side*8,3.6),0);assert.equal(run(side*8,3.6,'arms'),-1);
      assert.equal(run(side*5,10,'arms'),29);assert.equal(run(side*7,16),58);
      assert.equal(run(side*13.17,9),58);assert.equal(run(side*13.19,9),-1);
      assert.equal(run(side*1.19,12),-1);assert.equal(run(side*1.17,12),29);
    }
  }
});
test('VoltCaiman: a sidestep into the dry gap beats standing still, recovery is safe',()=>{
  for(const move of [false,true]){
    const s=hunt(1,'gs');s.p.z=12;s.startMonAtk('fork');
    for(let tick=1;tick<=186;tick++){
      s.step({p1:{moveX:move&&tick>=41&&s.p.x<2.3?127:0}});
    }
    assert.equal(s.p.hp===1000,move,move+':'+s.p.x);
    assert.equal(s.m.state,'atk');assert.equal(s.liveChannels(),null);
    s.setMon('flinch',.7);assert.ok(!s.m.drainage);
  }
});
test('VoltCaiman: rotated branches respect invulnerability, locked yaw and in-flight cuts',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.m.yaw=1.23;s.startMonAtk('fork');
  const a=s.liveChannels();s.p.z=-10;s.updMonAtk(.01,10,-1,1,0);
  assert.equal(s.m.yaw,a.yaw);
  const at=c=>({x:c.ex,z:c.ez});
  Object.assign(s.p,at(a.lines[0]),{inv:0});Object.assign(ally,at(a.lines[0]),{inv:1,hp:1000});
  s.m.t=1.42;s.updMonAtk(.01,10,-1,1,0);
  assert.ok(s.p.hp<1000);assert.equal(ally.hp,1000);
  const keep=s.liveChannels().lines;
  s.m.broke.tail=true;
  assert.equal(s.liveChannels().lines.length,keep.length-2);
  for(const c of s.liveChannels().lines)assert.ok(keep.some(l=>l.ex===c.ex&&l.ez===c.ez));
});
test('VoltCaiman: loaded contacts, planted feet, jaw snap and tail flick',async()=>{
  const actor=buildMonsterActor('caiman',4.6);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    let glow;
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Current')glow=o.material});
    for(const k of ['idle','walk','run','roar','dead','drained','topple','flinch','swipe','rush','smash','fork']){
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
      sim.m.enr=enr;sim.startMonAtk('fork');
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
      sample(1.08*r);const high=pos('Jaw').y;
      sample(wind);assert.ok(glow.emissiveIntensity>3);
      assert.ok(high-pos('Jaw').y>.75);
      sample(wind+.97);const tip=pos('Paddle').y;
      sim.m.broke.tail=true;sample(wind+.97);
      assert.ok(tip-pos('Paddle').y>.27);
      assert.equal(w.current.getClip().name,'drained');
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
