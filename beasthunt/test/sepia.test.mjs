import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q58');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q58e':'q58'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('InkSepia: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'sepia');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q58e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q58e'),{q22:{n:1},q58:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('sepia','thunder'),1.35);
  assert.equal(elemMult('sepia','poison'),1.15);
  assert.equal(elemMult('sepia','ice'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_sepia','qs_q58','a_inkwash','a_sepia_nip','a_sepia_maul','a_sepia_dart',
      'brk_head_sepia','brk_arms_sepia','brk_tail_sepia','tro_inkbrush'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_is_|m_is/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'inkbrush'),false);save.clears.q58={n:1};
  assert.equal(save.mats.is_blade,2);assert.ok(makeTrophy(save,'inkbrush'));assert.equal(wornTrophy(save),'inkbrush');
  assert.deepEqual([save.shards,save.mats.is_horn,save.mats.is_blade,save.mats.is_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'inkbrush'),false);
});
test('InkSepia: all melee openers reach siphon, brushes, walking arms and shell at every size extreme',()=>{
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

test('InkSepia: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('inkwash');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.7*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.inkStroke(),s.inkStroke());
  }
  s.m.t=1.7*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.inkStroke(),s.inkStroke());

  assert.equal(s.inkStroke().z,0);
  s.m.t+=1.12;
  assert.ok(s.inkStroke().hot);
  s.m.broke.tail=true;
  assert.equal(s.inkStroke(),null);
  s.setMon('flinch',.3);assert.equal(s.m.ink,undefined);
});
test('InkSepia: S stroke hits only under the passing crest, never retargets or expands on a break',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('inkwash');
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.7*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    for(const sign of [-1,1]){
      const z=sign===1?5.8:11.8,x=1.86*sign;
      const arrival=(z-2.8)*1.86/14.4;
      assert.ok(!contact(arrival-.002,x,z));
      assert.ok(contact(arrival+.002,x,z));
      assert.ok(contact(arrival+.303,x,z));
      assert.ok(!contact(arrival+.312,x,z));
      assert.ok(contact(arrival+.14,x,z,'head'));
      assert.ok(!contact(arrival+.15,x,z,'head'));
      assert.equal(contact(arrival+.06,x,z,'tail'),sign===1);
      for(const side of [-1,1]){
        assert.ok(contact(arrival+.11,x+side*2.229,z));
        assert.ok(!contact(arrival+.11,x+side*2.231,z));
        assert.ok(contact(arrival+.11,x+side*.969,z,'arms'));
        assert.ok(!contact(arrival+.11,x+side*.971,z,'arms'));
      }
    }
    assert.ok(!contact(-.03,0,2.8));assert.ok(!contact(.07,0,2.799));
    assert.ok(contact(.07,0,2.801));assert.ok(contact(1.859,0,14.8));
    assert.ok(!contact(1.859,0,14.801));assert.ok(!contact(1.861,0,14.8));
  }
});
test('InkSepia: only one hit per hunter, even when crossing both bends',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('inkwash');
  for(const t of [.43,.55,1.22,1.32]){
    s.m.t=1.7+t;
    for(const p of [s.p,ally])Object.assign(p,{x:0,z:t<1?5.8:11.8,inv:p===ally&&t<1?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,t===.43);
    assert.equal(ally.hp<1000,t===1.22);
  }
});
test('InkSepia: planted arms and siphon aim on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('sepia',4.4*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Wash'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','inkwash']){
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
      sim.m.enr=enr;sim.startMonAtk('inkwash');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.86+2.24*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }

      sample(1.46*r);
      const raised=pos('BrushL').y;
      assert.ok(glow.length&&glow.every(m=>m.emissiveIntensity>4));
      sample(wind+.22);
      assert.ok(raised-pos('BrushL').y>.36);
      const az=pos('Siphon').x;
      sample(wind+1.26);
      assert.ok(az>pos('Siphon').x+.061);
      assert.ok(glow.every(m=>m.emissiveIntensity<1.2));
      assert.equal(w.current.getClip().name,'inkwash');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='arms'?2:1);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('InkSepia: walk to the dry bank, step behind the wave and hit the funnel',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','wrong','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=5.8*scale;
    s.m.enr=elite;s.startMonAtk('inkwash');
    const wind=1.7*(elite?.85*ELITE.pace:1);
    for(let tick=1;tick<=Math.ceil((wind+2)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.arms=true;
      const dt=tick/60-wind;
      const out=['step','wrong'].includes(mode)&&tick/60<.29*scale;
      const back=mode==='step'&&dt>.76&&dt<.76+.29*scale;
      s.step({p1:{moveX:out?(mode==='step'?127:-127):back?-127:0}});
    }
    const notes=s.drainEvents().filter(e=>e.name==='inkDraw'||e.name==='inkJet').map(e=>e.name);
    assert.deepEqual(notes,['inkDraw','inkJet']);
    assert.equal(s.p.hp<1000,mode==='wait'||mode==='wrong',size+':'+mode+':'+s.p.x/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.inkStroke(),null);
    if(mode==='step'){
      assert.ok(Math.abs(s.p.x)<.38);
      Object.assign(s.p,{x:0,z:3.87*scale+.86,yaw:Math.PI});
      s.p.input.aimYaw=Math.PI;
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});
