import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q63');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q63e':'q63'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('KilnPelican: Atlas alone unlocks the new side hunt, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'pelican');assert.equal(questOpen(q,{q25:{n:1}}),false);
  assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q63e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q63e'),{q22:{n:1},q63:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('pelican','ice'),1.35);
  assert.equal(elemMult('pelican','thunder'),1.15);
  assert.equal(elemMult('pelican','fire'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_pelican','qs_q63','a_kilnwind','a_pelican_nip','a_pelican_maul','a_pelican_dart',
      'brk_head_pelican','brk_arms_pelican','brk_tail_pelican','tro_afterglow'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_kp_|m_kp/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'afterglow'),false);save.clears.q63={n:1};
  assert.equal(save.mats.kp_blade,2);assert.ok(makeTrophy(save,'afterglow'));assert.equal(wornTrophy(save),'afterglow');
  assert.deepEqual([save.shards,save.mats.kp_horn,save.mats.kp_blade,save.mats.kp_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'afterglow'),false);
});
test('KilnPelican: all melee openers reach hook, primaries, both feet and rudder at every size extreme',()=>{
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

test('KilnPelican: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('kilnwind');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.8*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.kilnField(),s.kilnField());
  }
  s.m.t=1.8*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.kilnField(),s.kilnField());

  assert.equal(s.kilnField().z,0);
  s.m.t+=1.49;
  assert.ok(s.kilnField().gust);
  s.m.broke.tail=true;assert.equal(s.kilnField().sectors.length,5);
  s.m.broke.arms=true;s.m.broke.head=true;
  assert.equal(s.kilnField(),null);
  s.setMon('flinch',.3);assert.equal(s.m.kilnPose,undefined);
});
test('KilnPelican: clinker, shade, each blast and break has the same boundary for both hunters',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,z,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('kilnwind');
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.8*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,z);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    assert.ok(!contact(-.01,0,4.55));
    assert.ok(!contact(.361,0,4.55));
    assert.ok(!contact(1.529,4,-7));
    assert.ok(!contact(1.912,4,-7));
    for(const sign of [-1,1]){
      assert.ok(contact(.13,sign*2.419,4.55));
      assert.ok(!contact(.13,sign*2.421,4.55));
      assert.ok(!contact(.13,sign*2.419,4.55,'head'));
      for(const [a,part] of [[.371,'head'],[1.039,'head'],[1.041,'arms'],[2.209,'arms'],[2.211,'tail'],[3.14,'tail']]){
        const check=(r,cut)=>contact(1.63,sign*r*Math.sin(a),r*Math.cos(a),cut);
        assert.ok(check(10.899));
        assert.ok(!check(10.901));
        for(const cut of ['head','arms','tail'])assert.equal(check(6,cut),cut!==part);
      }
      for(const a of [0,.369]){
        const check=r=>contact(1.71,sign*r*Math.sin(a),r*Math.cos(a));
        assert.ok(check(4.549));
        assert.ok(!check(4.551));assert.ok(!check(10.899));
      }
    }
  }
});
test('KilnPelican: only one hit per hunter, even when crossing both attacks',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('kilnwind');
  for(const t of [.21,.26,1.71,1.74]){
    s.m.t=1.8+t;
    for(const p of [s.p,ally])Object.assign(p,{x:t<1?0:4,z:5.86,inv:p===ally&&t<1?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,t===.21);
    assert.equal(ally.hp<1000,t===1.71);
  }
});
test('KilnPelican: planted webs, loaded bill, spreading wings on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('pelican',hunt().def.dims.h*2*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&['Lava','Saffron'].includes(o.material.name))glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','kilnwind']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.8,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.8*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('kilnwind');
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
      sample(1.28*r);
      const lifted=pos('Skull'),wrist=pos('HandL');
      assert.ok(lights('Lava')>2.5&&lights('Saffron')<1);
      sample(wind+.04);assert.ok(pos('Skull').y<lifted.y-.45);
      sample(wind+1.22);
      assert.ok(pos('HandL').y>wrist.y+.19);
      assert.ok(lights('Saffron')>3&&lights('Lava')<1);
      sample(wind+1.91+.7*r);
      assert.ok(pos('Skull').y<lifted.y-.3);
      assert.ok(glow.every(m=>m.emissiveIntensity<1.2));
      assert.equal(w.current.getClip().name,'kilnwind');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='arms'?2:1);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('KilnPelican: rock shadow, broken hook and late punish with the greatsword',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const mode of ['wait','step','cut']){
    const s=hunt(size,'gs',elite),scale=s.def.scale;
    s.p.z=5.2*scale;s.m.enr=elite;s.startMonAtk('kilnwind');
    const wind=1.8*(elite?.85*ELITE.pace:1),length=Math.ceil(.48*scale*60);
    for(let tick=1;tick<=Math.ceil((wind+2.05)*60);tick++){
      if(tick===19&&mode==='cut')s.m.broke.head=true;
      const back=tick-Math.ceil((wind+.41)*60);
      s.step({p1:{moveX:mode!=='step'?0:tick<=length?127:back>0&&s.p.x<-.04?-127:0}});
    }
    const notes=s.drainEvents().filter(e=>['gularCall','clinkerFall','ashGust'].includes(e.name)).map(e=>e.name);
    assert.deepEqual(notes,mode==='cut'?['gularCall','ashGust']:['gularCall','clinkerFall','ashGust']);
    assert.equal(s.p.hp<1000,mode==='wait',size+':'+mode+':'+s.p.x/scale);
    assert.equal(s.m.state,'atk');assert.equal(s.kilnField(),null);
    if(mode==='step'){
      assert.ok(Math.abs(s.p.x)<.38);
      s.p.yaw=Math.PI;s.p.input.aimYaw=Math.PI;
      for(let i=0;i<5;i++)s.step({p1:{moveZ:-127}});
      assert.ok(s.meleeHit(WTYPES.gs.light[0]));assert.ok(s.m.brk.head>0);
    }
  }
});

test('KilnPelican: alternating webbed feet plant and clear the floor',async()=>{
  const actor=buildMonsterActor('pelican',5.08);await actor.ready;
  try{
    const w=actor.motion;
    for(const name of ['walk','run']){
      const a=w.actions[name];
      w.mixer.stopAllAction();a.reset().play();a.paused=true;
      for(const phase of [.25,.75]){
        a.time=a.getClip().duration*phase;w.mixer.update(0);w.ground();
        for(const side of ['L','R']){
          const foot=actor.root.getObjectByName('Foot'+side);
          const y=foot.getWorldPosition(new T.Vector3()).y;
          const lift=(side==='R')===(phase===.25);
          assert.ok(lift?y>.41:Math.abs(y-.18)<.04,name+':'+foot.name+':'+y);
        }
      }
    }
  }finally{actor.dispose();}
});

test('KilnPelican: a fully broken kilnwind cannot create a late invisible hit',()=>{
  const s=hunt();
  s.startMonAtk('kilnwind');
  Object.assign(s.m.broke,{head:true,arms:true,tail:true});
  for(let tick=0;tick<360;tick++){
    s.m.t=tick/60;
    Object.assign(s.p,{x:2,z:6});
    assert.equal(s.kilnField(),null);
    s.updMonAtk(1/60,6,0,0,0);
  }
  assert.equal(s.p.hp,1000);
  assert.ok(!s.drainEvents().some(e=>['clinkerFall','ashGust'].includes(e.name)));
});
