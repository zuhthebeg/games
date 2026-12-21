import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q60');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q60e':'q60'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('HourglassCamel: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'camel');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q60e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q60e'),{q22:{n:1},q60:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('camel','ice'),1.35);
  assert.equal(elemMult('camel','poison'),1.15);
  assert.equal(elemMult('camel','fire'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_camel','qs_q60','a_hourglass','a_camel_nip','a_camel_maul','a_camel_dart',
      'brk_head_camel','brk_arms_camel','brk_tail_camel','tro_saltdial'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_hc_|m_hc/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'saltdial'),false);save.clears.q60={n:1};
  assert.equal(save.mats.hc_blade,2);assert.ok(makeTrophy(save,'saltdial'));assert.equal(wornTrophy(save),'saltdial');
  assert.deepEqual([save.shards,save.mats.hc_horn,save.mats.hc_blade,save.mats.hc_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'saltdial'),false);
});
test('HourglassCamel: all melee openers reach horns, vanes, feet and brush at every size extreme',()=>{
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

test('HourglassCamel: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('hourglass');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.7*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.sandFlow(),s.sandFlow());
  }
  s.m.t=1.7*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.sandFlow(),s.sandFlow());

  assert.equal(s.sandFlow().z,0);
  s.m.t+=1.31;
  assert.ok(s.sandFlow().out);
  s.m.broke.arms=true;
  assert.equal(s.sandFlow(),null);
  s.setMon('flinch',.3);assert.equal(s.m.sandDial,undefined);
});
test('HourglassCamel: inward and outward fronts, dry seams and subtractive breaks',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('hourglass');
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.7*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    assert.ok(!contact(-.01,0,11.98));
    assert.ok(!contact(.04,0,5));
    assert.ok(!contact(.837,0,1.37));
    assert.ok(!contact(.843,0,1.45));
    assert.ok(!contact(1.318,1.51,0));
    assert.ok(!contact(2.102,11.82,0));
    for(const side of [-1,1]){
      const t=.42,u=1.71;
      for(const z of [5.51,6.5,7.89]){
        const r=z*.62;
        assert.ok(contact(t,r-.001,side*z));assert.ok(!contact(t,r+.001,side*z));
        assert.ok(contact(u,side*z,r-.001));assert.ok(!contact(u,side*z,r+.001));
        assert.ok(!contact(t,0,side*z,side>0?'head':'tail'));
        assert.ok(contact(t,0,side*z,side<0?'head':'tail'));
        assert.ok(!contact(u,side*z,0,'arms'));assert.ok(contact(u,side*z,0,'tail'));
        assert.ok(!contact(t,side*z,side*z));assert.ok(!contact(u,side*z,side*z));
      }
      for(const z of [5.49,7.91]){
        assert.ok(!contact(t,0,side*z));assert.ok(!contact(u,side*z,0));
      }
    }
  }
});
test('HourglassCamel: only one hit per hunter, even when crossing both attacks',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('hourglass');
  for(const t of [.42,.46,1.71,1.74]){
    s.m.t=1.7+t;
    for(const p of [s.p,ally])Object.assign(p,{x:t<1?0:6.36,z:t<1?6.36:0,inv:p===ally&&t<1?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,t===.42);
    assert.equal(ally.hp<1000,t===1.71);
  }
});
test('HourglassCamel: planted feet and vanes on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('camel',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Salt'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','hourglass']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.52,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.7*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('hourglass');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+2.1+2.2*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }

      sample(1.44*r);
      assert.ok(glow.length&&glow.every(m=>m.emissiveIntensity>2.5));
      const folded=pos('PadKneeR');
      sample(wind+1.05);assert.ok(pos('PadKneeR').y>folded.y+.26);
      sample(wind+1.46);assert.ok(pos('PadKneeR').y<folded.y+.06);
      sample(wind+2.55);
      assert.ok(glow.every(m=>m.emissiveIntensity<1.2));
      assert.equal(w.current.getClip().name,'hourglass');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='arms'?2:1);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('HourglassCamel: diagonal exit, broken front and late punish with the greatsword',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=5.2*scale;s.m.enr=elite;s.startMonAtk('hourglass');
    const wind=1.7*(elite?.85*ELITE.pace:1),length=Math.ceil(.68*scale*60);
    for(let tick=1;tick<=Math.ceil((wind+2.15)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.head=true;
      const back=tick-Math.ceil((wind+.89)*60);
      s.step({p1:{moveX:mode!=='step'?0:tick<=length?127:back>0&&back<=length?-127:0}});
    }
    const notes=s.drainEvents().filter(e=>['saltChime','duneDraw','duneCast'].includes(e.name)).map(e=>e.name);
    assert.deepEqual(notes,['saltChime','duneDraw','duneCast']);
    assert.equal(s.p.hp<1000,mode==='wait',size+':'+mode+':'+s.p.x/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.sandFlow(),null);
    if(mode==='step'){
      assert.ok(Math.abs(s.p.x)<.38);
      s.p.yaw=Math.PI;s.p.input.aimYaw=Math.PI;
      for(let i=0;i<5;i++)s.step({p1:{moveZ:-127}});
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});
