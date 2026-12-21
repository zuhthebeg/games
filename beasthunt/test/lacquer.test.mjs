import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q62');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q62e':'q62'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('LacquerStag: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'lacquer');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q62e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q62e'),{q22:{n:1},q62:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('lacquer','fire'),1.35);
  assert.equal(elemMult('lacquer','ice'),1.15);
  assert.equal(elemMult('lacquer','poison'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_lacquer','qs_q62','a_vise','a_lacquer_nip','a_lacquer_maul','a_lacquer_dart',
      'brk_head_lacquer','brk_arms_lacquer','brk_tail_lacquer','tro_giltfork'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_ls_|m_ls/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'giltfork'),false);save.clears.q62={n:1};
  assert.equal(save.mats.ls_blade,2);assert.ok(makeTrophy(save,'giltfork'));assert.equal(wornTrophy(save),'giltfork');
  assert.deepEqual([save.shards,save.mats.ls_horn,save.mats.ls_blade,save.mats.ls_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'giltfork'),false);
});
test('LacquerStag: all melee openers reach horn, mandibles, all six legs and tail at every size extreme',()=>{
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

test('LacquerStag: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('vise');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.8*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.viseField(),s.viseField());
  }
  s.m.t=1.8*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.viseField(),s.viseField());

  assert.equal(s.viseField().z,0);
  s.m.t+=1.49;
  assert.ok(s.viseField().jets);
  s.m.broke.tail=true;
  assert.equal(s.viseField(),null);
  s.setMon('flinch',.3);assert.equal(s.m.clampPose,undefined);
});
test('LacquerStag: each tooth, jet and break has the same boundary for both hunters',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('vise');
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.8*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    assert.ok(!contact(-.01,0,8));
    assert.ok(!contact(.392,0,8));
    assert.ok(!contact(1.509,4,-7));
    assert.ok(!contact(1.912,4,-7));
    for(const [z,d,part] of [[1.601,1,'arms'],[4.699,1,'arms'],[4.701,-1,'head'],[7.799,-1,'head'],[7.801,1,'arms'],[10.899,1,'arms']]){
      for(const x of [-7.199,0,1.219]){
        assert.ok(contact(.14,d*x,z));
        assert.ok(!contact(.14,d*x,z,part));
        assert.ok(contact(.14,d*x,z,part==='head'?'arms':'head'));
        assert.ok(contact(.14,d*x,z,'tail'));
      }
      for(const x of [-7.201,1.221,4])assert.ok(!contact(.14,d*x,z));
    }
    assert.ok(!contact(.14,0,1.599));assert.ok(!contact(.14,0,10.901));
    for(const d of [-1,1])for(const z of [-7.499,0,10.899]){
      for(const x of [1.501,7.199]){
        assert.ok(contact(1.68,d*x,z));
        assert.ok(!contact(1.68,d*x,z,'tail'));
        for(const p of ['arms','head'])assert.ok(contact(1.68,d*x,z,p));
      }
      for(const x of [1.499,7.201])assert.ok(!contact(1.68,d*x,z));
    }
  }
});
test('LacquerStag: only one hit per hunter, even when crossing both attacks',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('vise');
  for(const t of [.21,.26,1.71,1.74]){
    s.m.t=1.8+t;
    for(const p of [s.p,ally])Object.assign(p,{x:t<1?0:3,z:6.36,inv:p===ally&&t<1?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,t===.21);
    assert.equal(ally.hp<1000,t===1.71);
  }
});
test('LacquerStag: planted claws and both jaw beats on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('lacquer',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Resin','Amber'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','vise']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<5.55,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.8*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('vise');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.91+2.29*r)*60;tick+=3){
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
      sample(1.45*r);
      const lifted=pos('Gena');
      assert.ok(lights('Amber')>2.5&&lights('Resin')<1);
      sample(wind+.11);assert.ok(pos('Gena').y<lifted.y-.4);
      const tail=pos('Abdomen');
      sample(wind+1.25);
      assert.ok(pos('Abdomen').y>tail.y);
      assert.ok(lights('Resin')>2.5&&lights('Amber')<1);
      sample(wind+1.91+.7*r);
      assert.ok(pos('Gena').y<lifted.y-.3);
      assert.ok(glow.every(m=>m.emissiveIntensity<1.2));
      assert.equal(w.current.getClip().name,'vise');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='arms'?2:1);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('LacquerStag: middle notch, broken horn and late punish with the greatsword',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=5.2*scale;s.m.enr=elite;s.startMonAtk('vise');
    const wind=1.8*(elite?.85*ELITE.pace:1),length=Math.ceil(.42*scale*60);
    for(let tick=1;tick<=Math.ceil((wind+2.05)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.head=true;
      const back=tick-Math.ceil((wind+.41)*60);
      s.step({p1:{moveX:mode!=='step'?0:tick<=length?127:back>0&&s.p.x<-.04?-127:0}});
    }
    const notes=s.drainEvents().filter(e=>['sawWind','sawBite','sapJets'].includes(e.name)).map(e=>e.name);
    assert.deepEqual(notes,['sawWind','sawBite','sapJets']);
    assert.equal(s.p.hp<1000,mode==='wait',size+':'+mode+':'+s.p.x/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.viseField(),null);
    if(mode==='step'){
      assert.ok(Math.abs(s.p.x)<.38);
      s.p.yaw=Math.PI;s.p.input.aimYaw=Math.PI;
      for(let i=0;i<5;i++)s.step({p1:{moveZ:-127}});
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});

test('LacquerStag: the other three feet stay planted as each tripod swings',async()=>{
  const actor=buildMonsterActor('lacquer',3.48);await actor.ready;
  try{
    const w=actor.motion;
    for(const name of ['walk','run']){
      const a=w.actions[name];
      w.mixer.stopAllAction();a.reset().play();a.paused=true;
      for(const phase of [.25,.75]){
        a.time=a.getClip().duration*phase;w.mixer.update(0);w.ground();
        for(const side of ['L','R'])for(const i of [0,1,2]){
          const foot=actor.root.getObjectByName('Foot'+side+i);
          const y=foot.getWorldPosition(new T.Vector3()).y;
          const lift=((i+Number(side==='L'))%2===0)===(phase===.25);
          assert.ok(lift?y>.49:Math.abs(y-.22)<.04,name+':'+foot.name+':'+y);
        }
      }
    }
  }finally{actor.dispose();}
});

test('LacquerStag: a fully broken vise cannot create a late invisible hit',()=>{
  const s=hunt();
  s.startMonAtk('vise');
  Object.assign(s.m.broke,{head:true,arms:true,tail:true});
  for(let tick=0;tick<360;tick++){
    s.m.t=tick/60;
    Object.assign(s.p,{x:2,z:6});
    assert.equal(s.viseField(),null);
    s.updMonAtk(1/60,6,0,0,0);
  }
  assert.equal(s.p.hp,1000);
  assert.ok(!s.drainEvents().some(e=>['sawBite','sapJets'].includes(e.name)));
});
