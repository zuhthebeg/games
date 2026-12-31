import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
const {transfer,undoTransfer,turnIntoRoll,transferTime}=await import('../js/hunter-flow.js');
const {Object3D,Vector3}=await import('three');
const {WTYPES}=await import('../js/data.js');

function lance(){
  const root=new Object3D(),Hips=new Object3D(),RightHand=new Object3D(),socket=new Object3D(),lance=new Object3D();
  root.add(Hips);Hips.add(RightHand);RightHand.add(socket);socket.add(lance);
  RightHand.position.set(.27,1,.38);
  return {root,ln:{bones:{Hips,RightHand},lance}};
}
const pose=(state,t=0)=>({state,t,weapon:'ln',x:0,z:0,yaw:0});
test('signed yaw handoff takes shortest path at wrap, lands on exact target',()=>{
  const a=Math.PI-.02,b=-Math.PI+.02;
  assert.ok(Math.abs(turnIntoRoll(a,b,.5)+Math.PI)<1e-6);
  assert.equal(turnIntoRoll(a,b,1),b);
});
test('new attacks finish the body handoff before their first damaging sample',()=>{
  for(const weapon of ['gs','hm','kt','ln','db','bow']){
    for(const cur of WTYPES[weapon].light){
      const d=transferTime({weapon,cur,state:'atk'});
      assert.ok(d>=0&&d<=cur.h0,weapon);
    }
  }
});
test('guard to lateral dodge keeps grip and tip, restores raw pose, no yaw tail at 24/30/60/120',()=>{
  for(const hz of [24,30,60,120]){
    const H=lance(), {lance:prop,bones}=H.ln;
    transfer(H,pose('guard'),1/hz,0,false);
    for(let i=0;i<hz*.35;i++){
      undoTransfer(H);
      H.root.rotation.y=Math.PI/2;
      prop.visible=false;prop.parent.rotation.set(0,0,0);bones.RightHand.position.y=.27;
      const p=Object.freeze(pose('roll',i/hz));
      transfer(H,p,1/hz,0,false);
      if(!i)assert.ok(H.root.rotation.y<.6);
      assert.ok(prop.visible);
      assert.ok(prop.localToWorld(new Vector3(0,-3,0)).y>=.06);
    }
    assert.equal(H.root.rotation.y,Math.PI/2);
    undoTransfer(H);assert.equal(bones.RightHand.position.y,.27);
    assert.equal(prop.parent.quaternion.w,1);
  }
});
test('restores, teleports and long frame gaps do not interpolate from a stale grip',()=>{
  for(const [x,dt,epoch] of [[0,.016,1],[4,.016,0],[0,.19,0]]){
    const H=lance();transfer(H,pose('guard'),.016,0,false);undoTransfer(H);
    H.root.rotation.y=-2.6;
    transfer(H,{...pose('roll'),x},dt,epoch,false);
    assert.equal(H.root.rotation.y,-2.6);
    assert.equal(H.transfer.rollYaw,undefined);
  }
});
