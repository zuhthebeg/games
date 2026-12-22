import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {HALO_RATIO} from '../js/mutant.js';
import {questById} from '../js/data.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function make(x,z,network){
  const s=new Sim(questById('q2'),{weapon:'gs',w:{gs:4},armor:4},18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x,z});
  return s;
}
function strike(s,t){
  s.m.t=t;
  s.updMonAtk(1/60,3,0,0,5);
}

test('Mutant: fixed disc, then hollow annulus; inner and outer edges agree with the warning',()=>{
  for(const [radius,hit] of [[0,false],[.999,false],[1,true],[1.65,true],[HALO_RATIO-.001,true],[HALO_RATIO,false]]){
    const s=make(0,13),{p,m}=s;s.step({});
    const f=m.freeze;assert.equal(m.ak,'iceHalo');
    assert.equal(f.x,0);assert.equal(f.z,13);assert.ok(f.wind>=1);
    p.x=f.r*1.4;
    strike(s,.5);
    assert.deepEqual(s.events.at(-1).args.slice(0,6),['circle',0,13,0,f.r,f.r]);
    strike(s,f.wind);
    assert.equal(p.hp,p.maxHp);
    const outer=HALO_RATIO*f.r;
    assert.deepEqual(s.events.at(-1).args.slice(0,6),['halo',0,13,0,outer,outer]);
    p.x=radius*f.r;
    strike(s,f.wind+f.delay+.001);
    assert.equal(m.flag,2);assert.equal(p.hp<p.maxHp,hit);
  }
});
test('Mutant: centre and rim share one hit and leave time for retaliation',()=>{
  const s=make(0,10),{m,p}=s;s.step({});
  const f=m.freeze;strike(s,f.wind);
  const hp=p.hp;assert.ok(hp<p.maxHp);
  Object.assign(p,{state:'idle',inv:0,x:f.r*1.4,z:f.z});
  const rim=f.wind+f.delay+.001;
  strike(s,rim);assert.equal(p.hp,hp);
  strike(s,rim+1);assert.equal(m.state,'atk');
  strike(s,rim+1.5);assert.equal(m.state,'chase');assert.equal(m.freeze,undefined);
  s.pickAttack(10,0);assert.notEqual(m.ak,'iceHalo');
});
test('Mutant: one shoulder, no turning after the commitment',()=>{
  for(const side of [-1,1])for(const evade of [false,true]){
    const s=make(side*2,-2);s.step({});
    assert.equal(s.m.ak,'sweep');
    if(evade)s.p.x*=-1;
    strike(s,s.m.freeze.wind);assert.equal(s.p.hp===s.p.maxHp,evade);
  }
});
test('Mutant: only armour or anger channels the ring in melee',()=>{
  for(const state of ['normal','armour','rage']){
    const s=make(0,3),m=s.m;
    if(state==='armour')m.coat={hp:100,until:20};
    if(state==='rage')m.enr=true;
    s.pickAttack(3,0);assert.equal(m.ak,state==='normal'?'bite':'iceHalo');
  }
});
test('Mutant: shatter the horn for a lone pulse or the weapon to stop casting',()=>{
  const s=make(0,11),{m}=s;s.step({});
  const f=m.freeze;strike(s,f.wind);s.breakPart('head');
  assert.equal(m.freeze,undefined);assert.equal(m.state,'flinch');
  delete m.haloUntil;delete m.last;s.pickAttack(11,0);
  assert.equal(m.freeze.delay,0);assert.ok(m.freeze.rest>f.rest+.3);
  s.breakPart('arms');delete m.haloUntil;delete m.last;
  s.pickAttack(11,0);assert.notEqual(m.ak,'iceHalo');
  m.coatCd=20;s.pickAttack(3,0);assert.equal(m.ak,'bite');assert.ok(m.freeze.r<f.r);
});
test('Mutant: a pet can bait one axe blow but cannot trigger a pursuit or a ring',()=>{
  const s=make(0,10),{m}=s;
  s.pets=[{id:'pet',x:0,z:3,st:'idle'}];
  m.petFocus='pet';m.coat={hp:100,until:9};m.hunterBeats=3;
  assert.equal(s.pickAttack(10,0),false);
  assert.ok(s.pickAttack(3,0));assert.equal(m.ak,'bite');
  s.setMon('flinch',1);assert.equal(m.petAt,undefined);assert.equal(m.hunterBeats,0);
  assert.equal(s.petAggro(),null);
});
test('Mutant: late owners keep the same footprint; coat loss interrupts the rim on both',()=>{
  const w=make(1,10,{role:'world',partySize:2,localId:'p1'});
  w.m.coat={hp:1,until:40};w.startMonAtk('iceHalo');
  const e=w.drainEvents().find(e=>e.type==='monsterState');
  w.m.coat.hp=0;w.updCoat();
  const down=w.drainEvents().find(e=>e.type==='monsterState');
  for(const late of [0,90]){
    const s=make(-2,-3,{role:'owner',localId:'p1'});
    s.receiveMonsterEvent(e,e.startTick+late);
    const f=s.m.freeze;assert.deepEqual(f,e.monster.freeze);
    assert.ok(f.wind-s.m.t>=.619);strike(s,f.wind);
    assert.equal(s.m.flag,1);s.drainEvents();
    s.receiveMonsterEvent(down,down.startTick);
    assert.equal(s.m.state,'topple');assert.equal(s.m.freeze,undefined);
    assert.ok(s.events.some(e=>e.type==='hideTele'));
    assert.ok(s.events.some(e=>e.name==='mutShatter'));
  }
});
test('Mutant: lowest ice edge reaches every mark on the authored rig; restore the hips',async()=>{
  const s=make(0,3),a=buildMonsterActor('frost',s.def.scale*3.8);
  await a.ready;
  try{
    const w=a.motion,v=new T.Vector3(),edge=w.weapon.head;
    for(const k of ['bite','sweep'])for(const x of [-2,2]){
      Object.assign(s.p,{x,z:k==='sweep'?-2:3});s.startMonAtk(k);
      const f=s.m.freeze;s.m.t=f.wind;
      for(let i=0;i<3;i++)w.sync(s.m,0);
      let low=Infinity,dist;
      for(let j=0;j<edge.geometry.attributes.position.count;j++){
        edge.getVertexPosition(j,v);v.applyMatrix4(edge.matrixWorld);
        if(v.y<low){low=v.y;dist=Math.hypot(v.x-f.x,v.z-f.z)}
      }
      assert.ok(dist<.1 && low>-.01 && low<2.1,k+' '+x);
    }
    const hip=w.model.getObjectByName('mixamorigHips');
    s.setMon('topple',4.6);w.sync(s.m,0);const initial=hip.quaternion.clone();
    s.m.t=.52;w.sync(s.m,0);assert.ok(initial.angleTo(hip.quaternion)>1.6);
    s.m.t=4.6;w.sync(s.m,0);assert.ok(initial.angleTo(hip.quaternion)<.001);
  }finally{a.dispose()}
});
test('Mutant: no blade teleport when entering or leaving the Mixamo excerpts at 120 Hz',async()=>{
  const s=make(0,3),a=buildMonsterActor('frost',s.def.scale*3.8);
  await a.ready;
  try{
    const w=a.motion,v=new T.Vector3(),prev=new T.Vector3();
    for(const k of ['bite','sweep','iceHalo'])for(const x of [-2,2]){
      Object.assign(s.p,{x,z:k==='sweep'?-2:3});s.startMonAtk(k);
      const f=s.m.freeze,dur=f.wind+f.delay+f.rest+s.m.atk.a;
      for(let i=-1;i<=Math.ceil(dur*120);i++){
        s.m.t=i/120;
        w.sync(i<0||s.m.t>=dur?{state:'idle',t:0}:s.m,1/120);
        w.weapon.head.getWorldPosition(v);
        if(i>=0)assert.ok(prev.distanceTo(v)<(i===0||s.m.t>=dur?.05:.45),k+' '+x+' '+i);
        prev.copy(v);
      }
    }
  }finally{a.dispose()}
});
