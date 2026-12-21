import test from 'node:test';
import assert from 'node:assert/strict';
import {hunter,pose,syncs,V} from './r20-pose-helpers.mjs';
import {WTYPES} from '../js/data.js';
const {strokeId}=await import('../js/gs-flow.js');
const W=WTYPES.gs;
const move=n=>W.light[n]||W.combo.moves[n];
function sample(h,p,dt){
  syncs.gs(Object.freeze(p),h,dt);
  const g=h.gs;
  const tip=g.sword.getObjectByName('hunter-blade').localToWorld(V().set(0,0,2.12));
  assert.ok(Number.isFinite(tip.length()));
  assert.ok(g.ikDistance<.005,'offhand '+g.ikDistance);
  return tip;
}
function frame(n,t,yaw=0){
  return pose('gs','atk',t,{yaw,combo:n,attackTick:n+1,cur:move(n)});
}
for(const fps of [24,60,120])test('greatsword carries the previous grip and edge through all branches at '+fps+'Hz',async()=>{
  const h=await hunter('gs');
  for(const path of [[0,1],[0,3],[0,1,4],[6],[6,6]]){
    const yaw=path.length*.47;
    let prev=sample(h,pose('gs','idle',0,{yaw}),1/fps);
    for(const n of path){
      const a=move(n), limit=n<3?Math.max(a.dur*.7,a.h1):a.dur;
      for(let i=0;i<Math.ceil(limit*fps);i++){
        const p=frame(n,i/fps,yaw), tip=sample(h,p,1/fps);
        assert.equal(h.gs.stroke.n,n);
        if(!i)assert.ok(tip.distanceTo(prev)<.02,'link '+n+': '+tip.distanceTo(prev));
        if(i && fps>=60)assert.ok(tip.distanceTo(prev)<1.7,'step '+n+': '+tip.distanceTo(prev));
        assert.ok(tip.y>=.01,'floor '+n+': '+tip.y);
        if(i===4)assert.ok(tip.distanceTo(sample(h,p,0))<1e-5,'paused sample');
        prev=tip;
      }
    }
  }
  h.dispose();
});
test('late entry uses elapsed time, quick cut ascends, finisher stays planted, interruption clears flow',async()=>{
  const h=await hunter('gs'),remote=await hunter('gs');
  for(const n of [0,1,2,3,4,5,6]){
    const a=move(n);
    for(let i=0;i/60<a.h0;i++)sample(h,frame(n,i/60),1/60);
    const at=sample(h,frame(n,a.h0),1/60);
    assert.ok(at.distanceTo(sample(remote,frame(n,a.h0),0))<.001,'contact '+n);
    const end=sample(h,frame(n,a.h1),1/60);
    if(n===3)assert.ok(end.y-at.y>1.4);
    if(n===5||n===6)assert.ok(at.y<.1&&end.y<.1);
  }
  for(const state of ['roll','hit','stun','charge','dead']){
    syncs.gs(frame(0,.24),h,1/60);
    syncs.gs(pose('gs',state,0),h,1/60);
    assert.ok(h.gs.stroke===null,state);
  }
  assert.equal(strokeId({...frame(0,.2),weapon:'hm'}),-1);
  // The charged spinning flash (2026-12-21) plays the rig's own clips, not a stroke.
  assert.equal(strokeId({...frame(5,.2),combo:-1,cur:W.heavy}),-1);
  assert.equal(strokeId({...frame(5,.2),combo:-1,cur:W.heavyFull}),-1);
  h.dispose();remote.dispose();
});
test('legacy spin clears the ground and the old charge carry releases completely',async()=>{
  const h=await hunter('gs');
  for(let i=0;i<=188;i++){
    const p=frame(0,.78*i/188,.7);p.cur={...move(0),sw:'spin'};
    const tip=sample(h,p,0);assert.ok(tip.y>=.001968,'floor '+tip.y);
  }
  h.dispose();
  for(const state of ['idle','heavy','h2']){
    const A=await hunter('gs'),B=await hunter('gs');
    for(let i=0;i<=90;i++)syncs.gs(pose('gs','charge',i/60,{z:i/60}),A,1/60);
    const a=state!=='idle',cur=state==='heavy'?{...W.heavy,charge:1}:{...W.light[0],sw:'h2'};
    const p=pose('gs',a?'atk':'idle',0,{combo:state==='heavy'?-1:0,cur});
    syncs.gs(p,A,1/60);
    for(let i=0;i<=(a?Math.ceil(cur.dur*240):44);i++){p.t=i/240;syncs.gs(p,A,1/240)}
    syncs.gs(p,A,0);B.gs.idleTime=A.gs.idleTime;syncs.gs(p,B,0);
    for(const [key,b] of Object.entries(A.gs.bones)){
      const c=B.gs.bones[key];
      assert.ok(1-Math.abs(b.quaternion.dot(c.quaternion))<1e-5 && b.position.distanceTo(c.position)<1e-5,state+' '+key);
    }
    A.dispose();B.dispose();
  }
});

test('GS neutral and repeat B wind up; each A routes to its own single finish',()=>{
  assert.deepEqual(W.combo.next.map(x=>x[1]),[3,4,5,6,6,6,6]);
  assert.deepEqual([6,3,4,5].map(n=>move(n).h0),[.62,.36,.44,.60]);
  assert.deepEqual([6,3,4,5].map(n=>move(n).mv),[1.25,1.25,1.8,2.65]);
});

test('body drives the steel: grounded front foot and loaded pelvis through the catch',async()=>{
 const h=await hunter('gs');
 for(const n of [6,5]){
  const a=move(n), read=name=>h.root.worldToLocal(h.gs.bones[name].getWorldPosition(V()));
  sample(h,frame(n,0),1/60);
  sample(h,frame(n,a.h0*.48),1/60);
  const load=read('Hips'),high=read('Head');
  sample(h,frame(n,a.h0*1.09),1/60);
  const plant=read('LeftFoot');
  assert.ok(read('Hips').z-load.z>.23);
  assert.ok(high.y-read('Head').y>.30);
  assert.ok(plant.z>.39&&plant.y<.19);
  sample(h,frame(n,a.h1),1/60);
  assert.ok(plant.distanceTo(read('LeftFoot'))<.025);
  for(let i=0;i<20;i++){
   sample(h,frame(n,a.h1+(a.dur-a.h1)*i/20),1/60);
   assert.ok(Math.min(read('LeftFoot').y,read('RightFoot').y)>.162);
  }
 }
 h.dispose();
});

test('the third A is the rig jump slam again, not a flow stroke (user 2026-12-21)',async()=>{
  const {strokeId}=await import('../js/gs-flow.js'),{gsClipName}=await import('../js/gs-phase.js');
  const p={weapon:'gs',state:'atk',combo:2,cur:move(2),t:.2};
  assert.equal(strokeId(p),-1);assert.equal(gsClipName(p),'heavy');
});
