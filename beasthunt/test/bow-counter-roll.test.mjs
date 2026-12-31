import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { Sim, neutralInput } = await import('../js/sim.js');
const { WTYPES, QUESTS, moveIdOf, DMG_SCALE, moveOf } = await import('../js/data.js');

function solo() {
  const s = new Sim(QUESTS[0], { weapon: 'bow', w: { bow: 1 }, armor: 1 }, 123); s.m.think = 1e4; s.m.state = 'flinch'; s.m.dur = 1e4;
  s.p.x = s.m.x; s.p.z = s.m.z - 12; return s;
}
const tick = (s) => { s.stop = s.slow = 0; s.step({ [s.p.id]: neutralInput() }); s.drainEvents(); };

test('moonshot uses one full draw, inverts at release and lands on the selected side', async()=>{
  const a=WTYPES.bow.dodgeCounter;
  assert.equal(moveOf(WTYPES.bow,'counter'),a);
  assert.equal(a.mv1,WTYPES.bow.heavy.mv1);
  const {bowClipName}=await import('../js/bow-motion.js');
  for(const [dist,yaw,move,cross] of [[4,0,true,true],[4,Math.PI,true,false],[4,0,false,false],[12,0,true,false]]){
    const s=solo(),p=s.p,m=s.m;p.z=m.z-dist;
    const z0=p.z; s.startCounter(yaw,move);
    assert.equal(p.moon.cross,cross);assert.equal(moveIdOf(p),'counter');
    assert.equal(bowClipName(p),'release');
    const shots=[];const fire=s.fireArrow.bind(s);s.fireArrow=(...args)=>{fire(...args);shots.push({...s.arrows.at(-1),t:p.t});};
    for(let i=0;i<80;i++)tick(s);
    assert.equal(shots.length,1);
    const r=shots[0];assert.ok(r.counter&&r.y>4&&r.vy<0&&r.t>=a.h0&&r.t<a.h0+.018);
    assert.equal(r.mv,a.mv1);assert.equal(r.moveId,'counter');
    assert.ok(cross?p.z>m.z+2:p.z<z0-4);
    assert.equal(p.state,'idle');
  }
});

test('moonshot never forces a crossover into a wall or through a flying target',()=>{
  for(const flying of [true,false]){
    const s=solo();s.m.z=flying?0:s.R-1;s.m.x=s.p.x=0;s.m.air=flying;s.p.z=s.m.z-4;
    s.startCounter(0,true);assert.equal(s.p.moon.cross,false);
  }
});

test('only a counter arrow to a weak part doubles break progress; HP damage is unchanged',()=>{
  function strike(part,move){
    const s=solo(),m=s.m,hp=m.hp;
    s.hitMonster(part,10,m.x,m.z,1,move);
    return [hp-m.hp,m.brk[part]];
  }
  const s=solo(),keys=Object.keys(s.def.brk).filter(k=>s.def.brk[k]&&k!=='legs');
  const weak=keys.find(k=>s.def.parts[k]>=1.2),hard=keys.find(k=>s.def.parts[k]<1.2);
  assert.ok(weak&&hard);
  const [d,b]=strike(weak,'heavy');assert.ok(b>0);
  assert.deepEqual(strike(weak,'counter'),[d,b*2]);
  assert.deepEqual(strike(hard,'counter'),strike(hard,'heavy'));
});

test('moonshot clears the monster without snapping aim at release or affecting a later normal arrow',()=>{
  for(const q of QUESTS){
    const s=new Sim(q,{weapon:'bow',w:{bow:1},armor:1},55);
    Object.assign(s.m,{x:0,z:0,yaw:Math.PI,state:'chase'});s.updMon=()=>{};
    const p=s.p;p.x=0;p.z=-4;s.startCounter(0,true);
    let prev=p.yaw, fired=0;
    for(let i=0;i<86;i++){
      s.stop=s.slow=0;s.step({[p.id]:neutralInput()});
      if(s.drainEvents().some(e=>e.type==='moonLoose')){
        fired++;assert.ok(Math.cos(p.yaw-prev)>.45,q.id);
      }
      prev=p.yaw;
    }
    assert.equal(fired,1,q.id);assert.equal(p.state,'idle',q.id);
    s.step({[p.id]:{...neutralInput(),light:true}});
    assert.ok(!p.counter && !p.cur?.moon,q.id);
  }
});
