import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q55');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q55e':'q55'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('ScrollWeevil: Atlas alone unlocks all twenty-eight side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'weevil');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44','q45','q46','q47','q48','q49','q50','q51','q52','q53','q54','q55'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q55e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q55e'),{q22:{n:1},q55:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('weevil','fire'),1.35);
  assert.equal(elemMult('weevil','ice'),1.15);
  assert.equal(elemMult('weevil','poison'),.55);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_weevil','qs_q55','a_leafroll','a_weevil_nip','a_weevil_maul','a_weevil_dart',
      'brk_head_weevil','brk_arms_weevil','brk_tail_weevil','tro_maple'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_lw_|m_lw/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'maple'),false);save.clears.q55={n:1};
  assert.equal(save.mats.lw_blade,2);assert.ok(makeTrophy(save,'maple'));assert.equal(wornTrophy(save),'maple');
  assert.deepEqual([save.shards,save.mats.lw_horn,save.mats.lw_blade,save.mats.lw_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'maple'),false);
});
test('ScrollWeevil: all melee openers reach snout, shears, feet and tail at every size extreme',()=>{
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

test('ScrollWeevil: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('leafroll');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.7*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<214;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.leafPath(),s.leafPath());
  }
  s.m.t=1.7*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.leafPath(),s.leafPath());

  s.m.broke.head=true;
  assert.deepEqual(s.leafPath().lanes,[[-4.85,-.61],[2.82,4.85]]);
  s.m.broke.arms=true;
  assert.deepEqual(s.leafPath().lanes,[[-4.85,-.61]]);
  s.m.broke.tail=true;s.m.t+=.69;
  assert.equal(s.leafPath(),null);
  s.setMon('flinch',.3);assert.equal(s.m.scroll,undefined);
});
test('ScrollWeevil: two coiled leaves share their painted edges at oblique yaw',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function contact(t,x,dz,cut){
      const s=hunt(size,'kt',elite),yaw=1.294;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.m.yaw=yaw;s.startMonAtk('leafroll');
      if(cut)s.m.broke[cut]=true;
      s.m.t=1.7*(elite?.85*ELITE.pace:1)+t;
      const [u,v]=s.mPt(x,3.61+5.5*t+dz);
      for(const p of [s.p,ally])Object.assign(p,{x:u,z:v,inv:0,state:'idle',hp:1000});
      s.updMonAtk(1/60,8,-1,0,0);
      assert.equal(s.m.yaw,yaw);assert.equal(ally.hp,s.p.hp);
      return s.p.hp<1000;
    }
    for(const t of [.001,.39,.89,1.399]){
      for(const sign of [-1,1]){
        assert.ok(contact(t,4.849*sign,.779*sign));assert.ok(!contact(t,4.851*sign,0));
        assert.ok(!contact(t,4*sign,.781*sign));
      }
      assert.ok(contact(t,.479,0));assert.ok(!contact(t,.481,0));
      assert.ok(!contact(t,2.819,0));assert.ok(contact(t,2.821,0));
      assert.ok(!contact(t,0,0,'head'));assert.ok(contact(t,-.611,0,'head'));
      assert.ok(!contact(t,3,0,'arms'));assert.ok(contact(t,-2,0,'arms'));
      assert.equal(contact(t,-2,0,'tail'),t<.69);
    }
    assert.ok(!contact(-.001,0,0));assert.ok(!contact(1.401,0,0));
  }
});
test('ScrollWeevil: single hit per owner, independent invulnerability and roll timing',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.startMonAtk('leafroll');
  for(const t of [.02,.11,1.1,1.2]){
    s.m.t=1.7+t;
    for(const p of [s.p,ally])Object.assign(p,{x:(p===ally?-1:3.2)*s.def.scale,z:(3.61+5.5*t)*s.def.scale,inv:p===ally&&t<1?1:0,state:'idle',hp:1000});
    s.updMonAtk(1/60,8,0,0,0);
    assert.equal(s.p.hp<1000,t===.02);
    assert.equal(ally.hp<1000,t===1.1);
  }
});
test('ScrollWeevil: planted feet and raised shear on both normal and elite timelines',async()=>{
  const actor=buildMonsterActor('weevil',4.95*hunt().def.scale);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Saplight')glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','leafroll']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.42,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.7*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('leafroll');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.4+2.3*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }

      const angle=()=>pos('JawR').y;
      sample(1.45*r);const load=angle();
      assert.ok(load>pos('JawL').y+.48);sample(1.46*r);assert.ok(glow.some(m=>m.emissiveIntensity>4));
      sample(wind);assert.ok(load-angle()>1.2);
      assert.equal(w.current.getClip().name,'leafroll');
    }
    for(const part of ['head','arms','tail']){
      assert.equal(w.breaks.snap(part).length,part==='arms'?2:1);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('ScrollWeevil: walk through the seam or break the short roll, punish recovery',()=>{
  for(const size of [.82,1,1.24])for(const mode of ['wait','step','far','cut','snout','spike']){
    const s=hunt(size,'gs');
    s.p.x=(mode==='cut'||mode==='far'?3.7:0)*s.def.scale;s.p.z=(mode==='spike'?10:7.6)*s.def.scale;
    s.startMonAtk('leafroll');
    for(let tick=1;tick<=202;tick++){
      if(tick===103){
        if(mode==='cut')s.m.broke.arms=true;
        if(mode==='snout')s.m.broke.head=true;
        if(mode==='spike')s.m.broke.tail=true;
      }
      const side=mode==='step'&&tick>=38&&tick<38+Math.round(18*size);
      s.step({p1:{moveX:side?-127:0}});
      if(tick===95){
        assert.equal(s.p.hp,1000);
        if(mode==='step')assert.ok(Math.abs(s.p.x/s.def.scale-1.65)<.12);
      }
    }
    const notes=s.drainEvents().filter(e=>e.name==='leafRip'||e.name==='leafRustle').map(e=>e.name);
    assert.deepEqual(notes,['leafRip','leafRustle']);
    assert.equal(s.p.hp<1000,mode==='wait'||mode==='far',size+':'+mode);
    assert.equal(s.m.state,'atk');assert.equal(s.leafPath(),null);
  }
});
