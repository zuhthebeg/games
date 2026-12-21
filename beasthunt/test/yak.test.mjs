import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q66');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q66e':'q66'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('CloudYak: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'yak');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q66e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q66e'),{q22:{n:1},q66:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('yak','fire'),1.35);
  assert.equal(elemMult('yak','thunder'),1.15);
  assert.equal(elemMult('yak','ice'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_yak','qs_q66','a_cloudgate','a_yak_gore','a_yak_stamp','a_yak_rush',
      'brk_head_yak','brk_arms_yak','brk_tail_yak','tro_skyhorn'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_yk_|m_yk/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'skyhorn'),false);save.clears.q66={n:1};
  assert.equal(save.mats.yk_blade,2);assert.ok(makeTrophy(save,'skyhorn'));assert.equal(wornTrophy(save),'skyhorn');
  assert.deepEqual([save.shards,save.mats.yk_horn,save.mats.yk_blade,save.mats.yk_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'skyhorn'),false);
});
test('CloudYak: all melee openers reach brow, horns, hooves and brush at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        // Reach the shoulder from behind the horn.
        const flank=part==='legs' ? .5 : .56;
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

test('CloudYak: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('cloudgate');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.9*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.cloudField(),s.cloudField());
  }
  s.m.t=1.9*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.cloudField(),s.cloudField());

  assert.equal(s.cloudField().z,0);
  assert.ok(s.cloudField().hot);
  s.m.broke.tail=true;assert.equal(s.cloudField().limit,7.28);
  s.m.broke.arms=true;s.m.broke.head=true;
  assert.equal(s.cloudField(),null);
  s.setMon('flinch',.3);assert.equal(s.m.gatePose,undefined);
});
test('CloudYak: the opening, trailing edge and all three cuts agree for both hunters',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false])for(const side of [-1,1]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('cloudgate');s.m.gatePose.side=side;
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.9*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x*side,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    for(const t of [.01,.53,.87,1.48]){
      const z=2.41+t*7.4;
      assert.ok(!contact(t,0,z-.001));assert.ok(contact(t,0,z+.001));
      assert.ok(!contact(t,0,Math.min(13.84,z+1.58)+.001));
      for(const x of [-5.649,-2.75,1.339,4.161,5.649]){
        const part=x===1.339?'head':'arms';
        assert.ok(contact(t,x,z+.18));
        assert.ok(!contact(t,x,z+.18,part));
        assert.equal(contact(t,x,z+.18,'tail'),z+.18<=7.28);
      }
      for(const x of [-5.651,1.341,2.75,4.159,5.651])assert.ok(!contact(t,x,z+.18));
    }
    assert.ok(!contact(-.001,0,3));
  }
});
test('CloudYak: one hit per hunter per cast; invulnerability does not spend it',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('cloudgate');
  for(let i=0;i<3;i++){
    s.m.t=2+.5*i;
    for(const p of [s.p,ally])Object.assign(p,{x:0,z:3.7+3.7*i,inv:p===ally&&!i?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,i===0);assert.equal(ally.hp<1000,i===1);
  }
});
test('CloudYak: the lower horn always points to the pass on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('yak',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Zephyr'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','cloudgate','westgate']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.8,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true])for(const side of [-1,1]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.9*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('cloudgate');sim.m.gatePose.side=side;
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.55+2.05*r)*60;tick+=3){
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
      sample(1.63*r);
      const horns=w.breaks.parts.arms.tips.map(o=>new T.Box3().setFromObject(o,true).getCenter(new T.Vector3()));
      horns.sort((a,b)=>a.y-b.y);
      assert.ok(horns[1].y-horns[0].y>.8);
      assert.equal(Math.sign(horns[0].x),side);
      const low=pos('Withers').y;
      assert.ok(lights('Zephyr')>3.5);
      sample(wind+.17);
      assert.ok(pos('Withers').y>low+.46);
      sample(wind+1.55+.45*r);
      assert.ok(pos('Withers').y<low+.1);
      assert.ok(glow.every(m=>m.emissiveIntensity<1.2));
      assert.equal(w.current.getClip().name,side>0?'cloudgate':'westgate');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='arms'?2:1);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('CloudYak: take the pass or break the brow; punish in recovery',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=6.5*scale;s.m.enr=elite;s.startMonAtk('cloudgate');
    const wind=1.9*(elite?.85*ELITE.pace:1);
    for(let tick=1;tick<=Math.ceil((wind+1.56)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.head=true;
      s.step({p1:{moveX:mode==='step'&&Math.abs(s.p.x)<2.68*scale?-127*s.m.gatePose.side:0}});
    }
    const notes=s.drainEvents().filter(e=>['hoofScrape','cloudRush'].includes(e.name)).map(e=>e.name);
    assert.deepEqual(notes,['hoofScrape','cloudRush']);
    assert.equal(s.p.hp<1000,mode==='wait',size+':'+mode+':'+s.p.x/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.cloudField(),null);
    if(mode==='step'){
      for(let i=0;i<60&&Math.abs(s.p.x)>.13;i++)s.step({p1:{moveX:127*Math.sign(s.p.x),moveZ:-110}});
      s.p.yaw=Math.PI;s.p.input.aimYaw=Math.PI;
      assert.equal(s.m.state,'atk');
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});
test('CloudYak: diagonal hooves take turns carrying the weight',async()=>{
  const actor=buildMonsterActor('yak',4.517);await actor.ready;
  try{
    const w=actor.motion;
    for(const name of ['walk','run']){
      const a=w.actions[name];
      w.mixer.stopAllAction();a.reset().play();a.paused=true;
      for(const phase of [.25,.75]){
        a.time=a.getClip().duration*phase;w.mixer.update(0);w.ground();
        for(const s of ['L','R'])for(let i=0;i<2;i++){
          const foot=actor.root.getObjectByName('Toe'+s+i);
          const y=foot.getWorldPosition(new T.Vector3()).y;
          const lift=((s==='L')!==(i===1))===(phase===.25);
          assert.ok(lift?y>1.22:Math.abs(y-1)<.04,name+':'+foot.name+':'+y);
        }
      }
    }
  }finally{actor.dispose();}
});

test('CloudYak: a broken brush stops out-of-range casts',()=>{
  for(const size of [.82,1,1.24]){
    const s=hunt(size);
    s.random=()=>0;s.m.broke.tail=true;
    s.pickAttack(7.29*size,0);
    assert.notEqual(s.m.ak,'cloudgate');
    s.pickAttack(6.9*size,0);
    assert.equal(s.m.ak,'cloudgate');
  }
});
test('CloudYak: a fully broken cloudgate cannot create a late invisible hit',()=>{
  const s=hunt();
  s.startMonAtk('cloudgate');
  Object.assign(s.m.broke,{head:true,arms:true,tail:true});
  for(let tick=0;tick<=330;tick++){
    s.m.t=tick/60;
    Object.assign(s.p,{x:2,z:6});
    assert.equal(s.cloudField(),null);
    s.updMonAtk(1/60,6,0,0,0);
  }
  assert.equal(s.p.hp,1000);
  assert.ok(!s.drainEvents().some(e=>e.name==='cloudRush'));
  s.random=()=>0;
  assert.ok(s.pickAttack(7,0));assert.notEqual(s.m.ak,'cloudgate');
});
