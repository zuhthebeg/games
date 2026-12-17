import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q32');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q32e':'q32'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('Forge: Atlas alone unlocks all five side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'forge');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q32e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q32e'),{q22:{n:1},q32:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('forge','ice'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_forge','qs_q32','a_smelting','a_forge_hook','a_forge_crush','a_forge_rush',
      'brk_head_forge','brk_arms_forge','brk_tail_forge','tro_kiln'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_fb_|m_fb/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'kiln'),false);save.clears.q32={n:1};
  assert.equal(save.mats.fb_blade,2);assert.ok(makeTrophy(save,'kiln'));assert.equal(wornTrophy(save),'kiln');
  assert.deepEqual([save.shards,save.mats.fb_horn,save.mats.fb_blade,save.mats.fb_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'kiln'),false);
});
test('Forge: all melee openers reach the tusks, shoulders and tail at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    // Approach the shoulder from the flank: the entire front arc is guarded by the tusks.
    if(part==='arms')Object.assign(s.p,{x:c.x-c.r-.86,z:c.z,yaw:Math.PI/2});
    else Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('Forge: lateral tusk hit zones track the intact iron only',()=>{
  for(const weapon of ['kt','gs','ln','db','hm'])for(const side of [-1,1]){
    const s=hunt(1,weapon),tip=s.mParts().find(c=>c.n==='head'&&c.x*side>1);
    Object.assign(s.p,{x:tip.x+side*(tip.r+.86),z:tip.z,yaw:-side*Math.PI/2});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk.head>0);
    s.breakPart('head');assert.equal(s.mParts().filter(c=>c.n==='head').length,1);
  }
});
test('Forge: world heading, rage clock and late warning are independent of local movement',()=>{
  const s=hunt(1,'kt',true),owner=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=2.96;
  s.startMonAtk('smelting');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  owner.network={role:'owner',localId:owner.p.id};
  owner.p.x=-14;
  const result=owner.receiveMonsterEvent(e,e.startTick+150);
  assert.ok(result.compressed<=1.4*.85*ELITE.pace-.799);
  assert.ok(!owner.forgeFan().active);
  owner.m.enr=false;
  for(let tick=0;tick<184;tick++){
    s.m.t=owner.m.t=tick/60;
    assert.deepEqual(owner.forgeFan(),s.forgeFan());
    if(tick<50)owner.updMonAtk(1/60,12,-1,0,0);
  }
  s.m.t=2.3;const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.forgeFan(),s.forgeFan());
  copy.breakPart('head');assert.equal(copy.forgeFan(),null);
});
test('Forge: four spokes, then diagonals, with a full warning, asymmetric breaks and roll immunity',()=>{
  for(const elite of [false,true])for(const i of [0,1]){
    const run=(part,delta=0,r=7,roll=false,spoke=0)=>{
      const s=hunt(1,'kt',elite);
      if(part)s.breakPart(part);
      s.m.enr=elite;s.m.yaw=-2.1;s.startMonAtk('smelting');
      const wind=MA.smelting.w*(elite?.85*ELITE.pace:1);
      s.m.enr=false;
      const angle=s.m.yaw+i*Math.PI/4+spoke*Math.PI/2+delta;
      Object.assign(s.p,{x:r*Math.sin(angle),z:r*Math.cos(angle),state:roll?'roll':'idle',t:.04});
      const hp=s.p.hp;
      let hits=0;
      for(let tick=-59;tick<=13;tick++){
        s.m.t=wind+i*1.2+tick/60;
        const before=s.p.hp;
        s.updMonAtk(1/60,r,0,0,0);
        if(s.p.hp<before){
          hits++;assert.ok(tick>=0&&tick<11);assert.ok(s.forgeFan().active);
          assert.equal(s.forgeFan().diagonal,!!i);
        }
      }
      assert.ok(hits<=1);return hp-s.p.hp;
    };
    for(let j=0;j<4;j++){
      assert.ok(run(null,.428,7,false,j)>0);
      assert.equal(run(null,-.435,7,false,j),0);
    }
    const full=run(),weaker=run('tail');
    assert.ok(full>weaker&&weaker>0);
    assert.equal(run('head')>0,!i);
    assert.ok(run(null,0,12)>0);assert.equal(run('arms',0,12),0);
    assert.equal(run(null,0,16),0);assert.equal(run(null,0,7,true),0);
  }
});
test('Forge: crossing the hot gaps can damage each hunter once, never double a hit',()=>{
  const s=hunt(),other=s.addPlayer('second',{weapon:'gs',w:{gs:15},armor:15});
  other.hp=other.maxHp=1000;s.startMonAtk('smelting');
  for(const t of [1.42,1.51,2.63,2.71]){
    s.m.t=t;
    for(const p of s.players)Object.assign(p,{x:t<2&&p!==other?0:5,z:5,inv:0,state:'idle'});
    const before=s.players.map(p=>p.hp);
    s.updMonAtk(1/60,7,0,0,0);
    assert.deepEqual(s.players.map((p,j)=>p.hp<before[j]),[t===1.42,t===2.63]);
  }
});
test('Forge: GLB actions stay grounded, plant four feet, light and retract on both clocks',async()=>{
  const actor=buildMonsterActor('forge',5.2);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,lights={},pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    actor.root.traverse(o=>{if(o.isMesh)lights[o.material.name]=o.material});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','smelting','quench']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<23;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/23;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.012&&box.min.y<.05&&box.max.y<6,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,wind=1.4*(enr?.85:1)*rate;
      const sample=(t,head=false)=>w.sync({state:'atk',ak:'smelting',atk:MA.smelting,t,enr,kilnEnr:enr,broke:{head}},0,rate);
      sample(0);
      const names=['PadFL','PadFR','PadHL','PadHR'],feet=names.map(pos);
      for(let tick=0;tick<230;tick++){
        sample(tick/60);
        names.forEach((k,i)=>assert.ok(pos(k).distanceTo(feet[i])<.009,k+' drift at '+tick));
      }

      sample(.43*wind);assert.ok(pos('Skull').y<2.2);
      sample(wind);assert.ok(pos('Skull').y<1.95&&lights.Slag.emissiveIntensity>3);
      sample(wind+1.2);assert.ok(pos('Skull').y>2.7&&lights.Slag.emissiveIntensity>3);
      sample(wind+1.2,true);assert.equal(w.current.getClip().name,'quench');
      assert.ok(pos('Skull').y<2.45&&lights.Slag.emissiveIntensity<1);
      sample(wind+1.5+.75*rate*(enr?.85:1));assert.ok(pos('Skull').y<2.3);
    }
    for(const [part,count] of [['head',2],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
