import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q52');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q52e':'q52'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('MirageFox: Atlas alone unlocks all twenty-five side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'fennec');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44','q45','q46','q47','q48','q49','q50','q51','q52'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q52e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q52e'),{q22:{n:1},q52:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('fennec','ice'),1.35);
  assert.equal(elemMult('fennec','crystal'),1.15);
  assert.equal(elemMult('fennec','fire'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_fennec','qs_q52','a_spoor','a_fennec_nip','a_fennec_dig','a_fennec_dash',
      'brk_head_fennec','brk_arms_fennec','brk_tail_fennec','tro_sunears'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_mf_|m_mf/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'sunears'),false);save.clears.q52={n:1};
  assert.equal(save.mats.mf_blade,2);assert.ok(makeTrophy(save,'sunears'));assert.equal(wornTrophy(save),'sunears');
  assert.deepEqual([save.shards,save.mats.mf_horn,save.mats.mf_blade,save.mats.mf_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'sunears'),false);
});
test('MirageFox: all melee openers reach ears, spurs, hind paws and tail at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        // Side-on for the tail root; the tip is also accessible from behind.
        const a=part==='tail'?(c.x?0:Math.PI/2):c.x?-Math.sign(c.x)*Math.PI/2:Math.PI;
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

test('MirageFox: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('spoor');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.65*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.miragePrint(),s.miragePrint());
  }
  s.m.t=1.65*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.miragePrint(),s.miragePrint());
  copy.m.t=1.65*.85*ELITE.pace+.88;
  assert.equal(copy.miragePrint().prints.at(-1).r,copy.def.scale*2.65);
  copy.m.broke.head=true;assert.equal(copy.miragePrint().prints.at(-1).r,copy.def.scale*1.89);
  copy.m.broke.tail=true;assert.equal(copy.miragePrint(),null);
});
test('MirageFox: toe and pad boundaries, spent toes and a single ledger for both beats',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part,next){
      const s=hunt(size,'kt',elite);
      if(part)s.m.broke[part]=true;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.p.z=6*s.def.scale;s.m.enr=elite;s.startMonAtk('spoor');
      const w=1.65*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<90;tick++){
        s.m.t=w+tick/60+.000001;
        const [u,v]=tick>=20&&next?next:[x,z];
        for(const p of [s.p,ally])Object.assign(p,{x:u*s.def.scale,z:(6+v)*s.def.scale,inv:0,state:'idle',hp:1000});
        const f=s.miragePrint();
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000){assert.ok(f.hot);hits.push(tick)}
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    for(const side of [-1,1]){
      assert.equal(run(side*4.989,1.97),0);
      assert.equal(run(side*4.991,1.97),-1);
      assert.equal(run(side*4.549,1.97,'head'),0);
      assert.equal(run(side*4.551,1.97,'head'),-1);
      assert.equal(run(side*3.55,1.97,'arms'),-1);
      assert.equal(run(side*1.34,3.98,'arms'),0);
      assert.equal(run(side*1.34,3.98,null,[0,0]),0);
      assert.equal(run(0,0,null,[side*1.34,3.98]),-1);
      assert.equal(run(side*2.649,0),60);
      assert.equal(run(side*2.651,0),-1);
      assert.equal(run(side*1.889,0,'head'),60);
      assert.equal(run(side*1.891,0,'head'),-1);
    }
    assert.equal(run(0,0,'tail'),-1);
    assert.equal(run(0,3.98,'tail'),0);
  }
});
test('MirageFox: aim freezes, a cut only subtracts and flinch clears the print',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.m.yaw=1.23;s.startMonAtk('spoor');
  const a=s.miragePrint();s.p.z=-10;s.updMonAtk(.01,10,-1,1,0);
  assert.equal(s.m.yaw,a.yaw);
  const {x,z}=a.prints[0];
  Object.assign(s.p,{x,z,inv:0});Object.assign(ally,{x,z,inv:1,hp:1000});
  s.m.t=1.77;s.updMonAtk(.01,10,-1,1,0);
  assert.ok(s.p.hp<1000);assert.equal(ally.hp,1000);
  s.m.broke.arms=true;
  assert.deepEqual(s.miragePrint().prints,[a.prints[0],a.prints[2],a.prints[4]]);
  s.m.t=1.901;assert.ok(s.miragePrint().pad);assert.ok(!s.miragePrint().hot);
  s.m.t=2.649;assert.ok(!s.miragePrint().hot);
  s.m.t=2.651;assert.ok(s.miragePrint().hot);
  s.m.broke.tail=true;assert.equal(s.miragePrint(),null);
  s.setMon('flinch',.3);assert.equal(s.m.paw,undefined);
});
test('MirageFox: planted hind paws, two forepaw strikes, no heel after a cut',async()=>{
  const actor=buildMonsterActor('fennec',4.64*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Echo')glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','scuff','topple','flinch','swipe','rush','smash','spoor']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.04,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.65*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('spoor');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.3+2.45*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }
      const height=()=>pos('ForeLPad').y;
      sample(.68*r);
      const low=height();
      sample(1.31*r);assert.ok(height()>low+.71);
      sample(1.47*r);assert.ok(glow.some(m=>m.emissiveIntensity>4));
      sample(wind);assert.ok(height()<.4);
      sample(wind+.66);assert.ok(height()>.99);
      sample(wind+.82);assert.ok(glow.some(m=>m.emissiveIntensity>4));
      assert.equal(w.current.getClip().name,'spoor');
      sim.m.broke.arms=true;sample(wind+.66);
      assert.equal(w.current.getClip().name,'spoor');
      sim.m.broke.tail=true;sample(wind+.66);
      assert.equal(w.current.getClip().name,'scuff');
      assert.ok(height()<.4);
    }
    for(const [part,count] of [['head',2],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('MirageFox: walking onto spent toes or rolling out beats the heel, waiting does not',()=>{
  for(const size of [.82,1,1.24])for(const mode of ['wait','walk','roll','cut']){
    const s=hunt(size,'gs');
    s.p.z=6;
    s.startMonAtk('spoor');
    for(let tick=1;tick<=190;tick++){
      if(tick===115&&mode==='cut')s.m.broke.tail=true;
      const move=(mode==='walk'||mode==='roll')&&tick>=115&&tick<115+Math.round(35*size);
      s.step({p1:{moveZ:move?127:0,dodge:mode==='roll'&&tick===115}});
      if(tick===114)assert.equal(s.p.hp,1000);
    }
    const notes=s.drainEvents().filter(e=>e.name?.startsWith('dune')).map(e=>e.name);
    assert.deepEqual(notes,mode==='cut'?['duneScratch']:['duneScratch','duneHeel']);
    assert.equal(s.p.hp<1000,mode==='wait');
    assert.equal(s.m.state,'atk');assert.equal(s.miragePrint(),null);
    if(mode==='walk'||mode==='roll')assert.ok(s.p.z-6>2.65*size);
  }
});
