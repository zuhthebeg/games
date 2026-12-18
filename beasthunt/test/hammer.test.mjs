import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q43');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q43e':'q43'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('KilnHammer: Atlas alone unlocks all sixteen side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'shark');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q43e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q43e'),{q22:{n:1},q43:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('shark','ice'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_shark','qs_q43','a_press','a_shark_fang','a_shark_slam','a_shark_glide',
      'brk_head_shark','brk_arms_shark','brk_tail_shark','tro_smokeglass'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_kh_|m_kh/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'smokeglass'),false);save.clears.q43={n:1};
  assert.equal(save.mats.kh_blade,2);assert.ok(makeTrophy(save,'smokeglass'));assert.equal(wornTrophy(save),'smokeglass');
  assert.deepEqual([save.shards,save.mats.kh_horn,save.mats.kh_blade,save.mats.kh_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'smokeglass'),false);
});
test('KilnHammer: all melee openers reach the wedge, fins and tail at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    // Approach the fin from the flank.
    if(part==='arms')Object.assign(s.p,{x:c.x-c.r-.86,z:c.z,yaw:Math.PI/2});
    else Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('KilnHammer: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('press');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.4*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<184;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.kilnPress(),s.kilnPress());
  }
  s.m.t=2.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.kilnPress(),s.kilnPress());
  copy.m.t=1.4*.85*ELITE.pace+.82;
  const n=copy.kilnPress().boxes.length;
  copy.m.broke.tail=true;assert.equal(copy.kilnPress().boxes.length,n-1);
});
test('KilnHammer: hammer, moving presses, rear jet and once-only hits on all owners',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part){
      const s=hunt(size,'kt',elite);
      if(part)s.m.broke[part]=true;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.startMonAtk('press');
      const w=1.4*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<86;tick++){
        s.m.t=w+tick/60;
        for(const p of [s.p,ally])Object.assign(p,{x:x*size,z:z*size,inv:0,state:'idle',hp:1000});
        const f=s.kilnPress();
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000){assert.ok(f.hot);hits.push(tick)}
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    assert.equal(run(0,5.3),0);assert.equal(run(0,6.53),-1);
    assert.equal(run(0,-5.2),53);assert.equal(run(0,-5.2,'tail'),-1);
    for(const side of [-1,1]){
      assert.equal(run(side*5,5.3),0);assert.equal(run(side*5,5.3,'head'),57);
      assert.equal(run(side*6.5,8),53);assert.equal(run(side*6.5,8,'arms'),-1);
      assert.equal(run(side*1.39,8),-1);assert.equal(run(side*1.41,8),81);
      assert.equal(run(side*7.59,8),53);assert.equal(run(side*7.61,8),-1);
    }
  }
});
test('KilnHammer: the middle channel can be reached on foot before contact',()=>{
  for(const size of [.82,1,1.24])for(const move of [false,true]){
    const s=hunt(size,'gs');s.p.x=4.2*size;s.p.z=8*size;s.startMonAtk('press');
    for(let tick=1;tick<=186;tick++){
      s.step({p1:{moveX:move&&tick>=100&&s.p.x>0?127:0,sprint:size>1}});
    }
    assert.equal(s.p.hp===1000,move,move+':'+s.p.x);
    if(move)assert.ok(Math.abs(s.p.x)<1.4*size);
    assert.equal(s.m.state,'atk');assert.equal(s.kilnPress(),null);
    s.setMon('flinch',.7);assert.ok(!s.m.furnace);
  }
});
test('KilnHammer: rotated overlap respects invulnerability, locked yaw and in-flight cuts',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.m.yaw=1.23;s.startMonAtk('press');
  const a=s.kilnPress();s.p.z=-10;s.updMonAtk(.01,10,-1,1,0);
  assert.equal(s.m.yaw,a.yaw);
  const at={x:Math.sin(a.yaw)*5.3,z:Math.cos(a.yaw)*5.3};
  Object.assign(s.p,at,{inv:0});Object.assign(ally,at,{inv:1,hp:1000});
  s.m.t=1.42;s.updMonAtk(.01,10,-1,1,0);
  assert.ok(s.p.hp<1000);assert.equal(ally.hp,1000);
  s.m.t=1.9;const keep=s.kilnPress().boxes;
  s.m.broke.arms=true;
  assert.deepEqual(s.kilnPress().boxes,[keep[2]]);
  s.m.broke.tail=true;assert.equal(s.kilnPress(),null);
});
test('KilnHammer: loaded contacts, grounded skid, hammer strike and folding fins',async()=>{
  const actor=buildMonsterActor('shark',4.66);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    let glow;
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Melt')glow=o.material});
    for(const k of ['idle','walk','run','roar','dead','vented','topple','flinch','swipe','rush','smash','press']){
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
      sim.m.enr=enr;sim.startMonAtk('press');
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
      sample(1.08*r);const high=pos('TipL').y;
      sample(wind);assert.ok(glow.emissiveIntensity>3);
      assert.ok(high-pos('TipL').y>1);
      sample(wind+.66);const second=pos('TipL').y;
      sample(wind+1.18);assert.ok(second-pos('TipL').y>.71);
      sim.m.broke.arms=true;sample(wind+.66);
      assert.ok(second-pos('TipL').y>.71);
      assert.equal(w.current.getClip().name,'vented');
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
