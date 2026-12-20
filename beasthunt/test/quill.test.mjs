import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q57');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q57e':'q57'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('GaleQuill: Atlas alone unlocks all thirty side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'quill');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44','q45','q46','q47','q48','q49','q50','q51','q52','q53','q54','q55','q56','q57'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q57e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q57e'),{q22:{n:1},q57:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('quill','fire'),1.35);
  assert.equal(elemMult('quill','ice'),1.15);
  assert.equal(elemMult('quill','thunder'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_quill','qs_q57','a_harrow','a_quill_nip','a_quill_maul','a_quill_dart',
      'brk_head_quill','brk_arms_quill','brk_tail_quill','tro_windcomb'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_gq_|m_gq/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'windcomb'),false);save.clears.q57={n:1};
  assert.equal(save.mats.gq_blade,2);assert.ok(makeTrophy(save,'windcomb'));assert.equal(wornTrophy(save),'windcomb');
  assert.deepEqual([save.shards,save.mats.gq_horn,save.mats.gq_blade,save.mats.gq_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'windcomb'),false);
});
test('GaleQuill: all melee openers reach incisors, guard quills, feet and tail at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        const a=part==='tail'?0:c.x?-Math.sign(c.x)*Math.PI/2:Math.PI;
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

test('GaleQuill: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('harrow');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.7*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.quillRows(),s.quillRows());
  }
  s.m.t=1.7*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.quillRows(),s.quillRows());

  assert.equal(s.quillRows().x,0);
  assert.equal(s.quillRows().z,11);
  s.p.x+=6;
  assert.equal(s.quillRows().x,0);
  s.m.broke.head=true;
  assert.equal(s.quillRows().depth,.63);
  s.m.broke.arms=true;
  assert.equal(s.quillRows().reach,2.16);
  s.m.t+=1.12;
  assert.ok(s.quillRows().split&&s.quillRows().hot);
  s.m.broke.tail=true;
  assert.equal(s.quillRows(),null);
  s.setMon('flinch',.3);assert.equal(s.m.scoreLine,undefined);
});
test('GaleQuill: a stationary fence splits across a rotated target; edge contacts and interrupts',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('harrow');
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.7*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v+11,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    for(const sign of [-1,1]){
      for(const t of [.001,.319,1.201,1.539]){
        const z=t<1?0:2.48;
        assert.ok(contact(t,5.359*sign,(z+1.229)*sign));
        assert.ok(!contact(t,5.361*sign,z));
        assert.ok(!contact(t,0,(z+1.231)*sign));
        assert.ok(contact(t,2.159*sign,z,'arms'));
        assert.ok(!contact(t,2.161*sign,z,'arms'));
        assert.ok(contact(t,0,(z+.629)*sign,'head'));
        assert.ok(!contact(t,0,(z+.631)*sign,'head'));
        assert.equal(contact(t,0,z,'tail'),t<1);
        assert.equal(contact(t,0,0),t<1);
        assert.equal(contact(t,0,2.48*sign),t>1);
      }
    }
    for(const t of [-.01,.321,1.199,1.541])for(const z of [0,-2.48,2.48])assert.ok(!contact(t,0,z));
  }
});
test('GaleQuill: at most one hit per hunter over both volleys',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('harrow');
  for(const t of [.02,.11,1.21,1.29]){
    s.m.t=1.7+t;
    for(const p of [s.p,ally])Object.assign(p,{x:0,z:11+(t<1?0:2.48),inv:p===ally&&t<1?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,t===.02);
    assert.equal(ally.hp<1000,t===1.21);
  }
});
test('GaleQuill: planted feet and raising crest on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('quill',4.32*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Chime','Whistle'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','harrow','hush']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<5.89,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.7*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('harrow');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.54+2.16*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }

      const fan=()=>pos('Crest').y;
      sample(1.46*r);const load=fan();
      const lit=name=>glow.some(m=>m.name===name&&m.emissiveIntensity>4);
      assert.ok(lit('Whistle')&&!lit('Chime'));
      sample(wind+.17);assert.ok(load-fan()>.32);
      sample(wind+1.14);assert.ok(lit('Chime')&&!lit('Whistle'));
      assert.equal(w.current.getClip().name,'harrow');
      const raised=pos('Rattle').y;
      sim.m.broke.tail=true;sample(wind+1.14);
      assert.equal(w.current.getClip().name,'hush');
      assert.ok(!lit('Chime')&&pos('Rattle').y<raised-.14);
      assert.equal(sim.quillRows(),null);
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='arms'?2:1);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('GaleQuill: walk out, return to the first row, punish during recovery',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','linger','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=6.8*scale;
    s.m.enr=elite;s.startMonAtk('harrow');
    const wind=1.7*(elite?.85*ELITE.pace:1);
    for(let tick=1;tick<=Math.ceil((wind+1.65)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.tail=true;
      const dt=tick/60-wind;
      const out=mode!=='wait'&&tick/60<.42*scale;
      const back=mode==='step'&&dt>.36&&dt<.36+.42*scale;
      s.step({p1:{moveZ:out?-127:back?127:0}});
      if(mode==='step'&&dt>=1.1&&dt<1.12)assert.ok(Math.abs(s.p.z/scale-6.8)<1.25);
    }
    const notes=s.drainEvents().filter(e=>e.name==='reedFall'||e.name==='reedSplit').map(e=>e.name);
    assert.deepEqual(notes,mode==='cut'?['reedFall']:['reedFall','reedSplit']);
    assert.equal(s.p.hp<1000,mode==='wait'||mode==='linger',size+':'+mode+':'+s.p.z/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.quillRows(),null);
    if(mode==='step'){
      Object.assign(s.p,{x:0,z:2.84*scale+1.15*scale+.86,yaw:Math.PI});
      s.p.input.aimYaw=Math.PI;
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});
