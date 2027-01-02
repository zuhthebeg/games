// Final presentation pass. The mixer and IK always start from their own sample,
// never from last frame's interpolated pose. No combat or root motion here.
import {Vector3, Quaternion} from 'three';
import {PoseScratch, twoBone, twist} from './limb-ik.js?v=20270103bh414';

const V=()=>new Vector3(), Q=()=>new Quaternion();
const lengths={hm:2.05,gs:2.43,kt:1.55,ln:3.03,bow:.8};
const up=new Vector3(0,1,0);
const sat=x=>Math.min(1,Math.max(x,0));
const smooth=x=>sat(x)**2*(3-2*sat(x));
const pos=b=>b.getWorldPosition(V());
const rotation=b=>b.getWorldQuaternion(Q());
const chain=['Hips','Spine','Spine1','Spine2','Neck','Head'];
for(const side of ['Left','Right'])for(const name of ['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase'])chain.push(side+name);

// Local display interpolation normally overwrites the root yaw after sync.
// Preserve just the first shoulder turn, never the travel or the aim.
export function turnIntoRoll(start,end,u) {
  return end + Math.atan2(Math.sin(start-end),Math.cos(start-end))*(1-smooth(u));
}
export function transferTime(p) {
  const heavy=p.weapon==='gs'||p.weapon==='hm';
  switch(p.state){
    case 'atk':return Math.min(heavy?.168:.112,Math.max(0,(p.cur?.h0??.12)-.015));
    case 'roll':return .148;
    case 'hit':return .078;
    case 'guard':return .094;
    case 'down':return .14;
    default:return heavy?.21:.164;
  }
}
function setup(rig,epoch) {
  const body=chain.filter(k=>rig.bones[k]).map(k=>{
    const b=rig.bones[k];
    return {b,pace:/Leg|Foot|Toe|Hips/.test(k)?.72:/Arm|Hand/.test(k)?1:.88,
      q:Q(),prev:Q(),x:V(),last:V()};
  });
  const props=rig.blades?[rig.blades.Right,rig.blades.Left]:[rig.sword||rig.lance||rig.bow];
  const held=props.map((prop,i)=>({prop,b:prop.parent,i,prev:Q(),from:Q(),aim:Q()}));
  const joints=[...body,...held].map(j=>j.b);
  return {rig,epoch,body,held,joints,scratch:new PoseScratch(),age:1,duration:0};
}
export function undoTransfer(H){ H?.transfer?.scratch.restore(); }

function steer(q,target,w=1) {
  const delta=Q().setFromUnitVectors(up.clone().negate().applyQuaternion(q),target.normalize());
  if(w<1)delta.slerp(Q(),1-w);
  return q.premultiply(delta);
}
function clearGround(q,grip,p) {
  const a=up.clone().negate().applyQuaternion(q);
  const height=pos(grip).y;
  const len=lengths[p.weapon]||1;
  const limit=Math.max(-.98,Math.min(.8,((p.weapon==='hm'?.42:.07)-height)/len));
  const y=p.weapon==='bow'?Math.min(Math.max(0,-limit),Math.max(Math.min(0,limit),a.y)):Math.max(a.y,limit);
  if(y===a.y)return;
  const r=Math.sqrt(1-y*y);
  a.y=0;if(a.lengthSq()<1e-6)a.x=-1;
  steer(q,a.setLength(r).setY(y));
}
// Travel with a short draw at the hip. Solve before posing the transition
// so the draw, both elbows and the string travel into aim together.
function travelBow(rig,yaw,load){
  const B=rig.bones;
  for(const side of ['Left','Right']){
    const left=side==='Left', arm=B[side+'Arm'],fore=B[side+'ForeArm'],hand=B[side+'Hand'];
    const target=pos(hand).add(new Vector3(left?.28:-.03,-.43+load*.018,left?-.33:.13).applyAxisAngle(up,yaw));
    const q=rotation(hand),pole=new Vector3(left?1:-1,-.78,-.55).applyAxisAngle(up,yaw);
    twoBone(arm,fore,hand,target,pole);
    hand.quaternion.copy(rotation(hand.parent).invert().multiply(q));
  }
}
function freeHand(B,socket,dist,w,yaw){
  const wrist=B.LeftHand;
  const goal=socket.localToWorld(new Vector3(0,dist,0));
  const q=rotation(wrist);
  const pole=new Vector3(.7,-.95,-.2).applyAxisAngle(up,yaw);
  twoBone(B.LeftArm,B.LeftForeArm,wrist,goal,pole,w);
  wrist.quaternion.copy(rotation(wrist.parent).invert().multiply(q));
}
// Counter heights belong to the skeleton, not root.y (which is reset by
// interpolation). Fold the trailing legs, then put both feet down at contact.
export function counterAir(p) {
  if(p.state!=='atk'||!p.cur?.dodge)return 0;
  const a=p.cur,t=p.t;
  if(a.moon){
    const k=sat((t-.04)/(a.land-.04));
    return a.moon*Math.sin(Math.PI*k)**1.35;
  }
  if(a.sky){
    if(t<a.h0)return 5.28*(1-(1-sat((t-.115)/(a.h0-.115)))**2);
    const u=sat((t-a.h0)/(a.land-a.h0));
    return 5.28*(1-u*u)+.4*Math.sin(Math.PI*u);
  }
  if(a.vault){
    const k=sat((t-.085)/(a.h0-.085));
    return (a.power?2.32:1.68)*4*k*(1-k);
  }
  if(a.orbit)return (a.power?2.14:1.83)*smooth(t/(a.power?.38:.32))*smooth((a.h1-t)/.32);
  return 0;
}
function specialPose(H,p,rig){
  const B=rig.bones,a=p.cur,t=p.t;
  if(p.state!=='atk'||!a?.dodge)return;
  const yaw=H.root.rotation.y;
  const right=new Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const forward=new Vector3(Math.sin(yaw),0,Math.cos(yaw));
  const height=counterAir(p);
  if(a.flatSpin){
    // Leave the simulation heading alone. A short counter-wind, one pivot
    // ending square on the victim and a small follow-through on the planted foot.
    const k=sat((t-.085)/(a.h0-.085));
    const follow=Math.sin(Math.PI*sat((t-a.h0)/.40));
    twist(B.Hips,up,.32*smooth(t/.085)-(Math.PI*2+.32)*k*k*(2-k)-.38*follow);
    return;
  }
  if(a.sky){
    const hip=B.Hips,at=pos(hip);at.y+=height;
    hip.position.copy(hip.parent.worldToLocal(at));
    const tuck=smooth(height/3.25);
    for(const side of ['Left','Right']){
      twist(B[side+'UpLeg'],right,(side==='Left'?.68:.19)*tuck);
      twist(B[side+'Leg'],right,-1.28*tuck);
    }
    return;
  }
  if(a.power && (a.bash||a.rise||a.vault)){
    // Load the back leg, then open the shoulders into the strike.
    const load=Math.sin(Math.PI*sat(t/(a.h0*(a.vault?.22:.88))));
    const extend=smooth(t/a.h0)*smooth((a.h1+.18-t)/.24);
    const hip=B.Hips, at=pos(hip);
    at.y-=.17*load;
    if(a.vault)at.y-=.13*smooth(t/a.h0)*smooth((a.h0+.2-t)/.2);
    at.addScaledVector(forward,-.14*load);
    hip.position.copy(hip.parent.worldToLocal(at));
    twist(B.Spine,up,(a.rise?-.52:.28)*load);
    twist(B.Spine,right,.26*load-(a.rise?.25:0)*extend);
  }
  if(height>0){
    const hip=B.Hips,target=pos(hip);
    target.y+=height;
    hip.position.copy(hip.parent.worldToLocal(target));
    if(a.moon){
      const k=height/a.moon;
      const u=t<a.h0 ? .5*smooth((t-.04)/(a.h0-.04)) : .5+.5*smooth((t-a.h0)/(a.land-a.h0));
      // Heel-over-head somersault. Keep the draw pointed down at release.
      if(p.moon?.cross){
        twist(hip,forward,Math.PI*2*u);
        twist(hip,right,(a.power?1.39:1.14)*k);
      }else{
        // Pull knees up backwards, then turn the shoulders into the target.
        twist(hip,right,-Math.PI*2*u);
        twist(hip,up,Math.PI*2*u);
        twist(hip,right,(a.power?.78:.53)*k);
      }
      for(const side of ['Left','Right']){
        twist(B[side+'UpLeg'],right,(side==='Left'?1.05:.44)*k);
        twist(B[side+'Leg'],right,-1.4*k);
      }
      return;
    }
    const k=height/1.8;
    if(a.orbit){
      // Two off-axis revolutions, returning to the authored stance exactly.
      const phase=sat((t-.08)/(a.h1-.08));
      const bank=(a.power?-1.23:-.96)*k;
      twist(hip,forward,bank);
      const axis=up.clone().applyAxisAngle(forward,bank);
      twist(hip,axis,4*Math.PI*smooth(phase));
    }else twist(B.Spine,right,-.32*k);
    for(const side of ['Left','Right']){
      const sign=side==='Right'?1:-1;
      const thigh=B[side+'UpLeg'],axis=right.clone();
      if(a.orbit)axis.applyAxisAngle(up,4*Math.PI*smooth((t-.08)/(a.h1-.08)));
      twist(thigh,axis,-(.58+.33*sign)*k);
      twist(B[side+'Leg'],axis,(1.22+.27*sign)*k);
    }
  }
  if(a.bash){
    const drive=(a.power?1.48:1)*smooth(t/a.h0)*smooth((a.h0+.32-t)/.32);
    const hip=B.Hips,target=pos(hip).addScaledVector(forward,.26*drive);
    hip.position.copy(hip.parent.worldToLocal(target));
    twist(B.Spine,right,.21*drive);
  }
}

export function transfer(H,p,dt,epoch,reduced) {
  const rig=H.gs||H.ln||H.db||H.bow;
  if(!rig?.bones?.Hips||!(rig.blades||rig.sword||rig.lance||rig.bow))return;
  let s=H.transfer;
  if(!s||s.rig!==rig||s.epoch!==epoch||dt>.14||Math.hypot(p.x-s.x,p.z-s.z)>2.4)
    s=H.transfer=setup(rig,epoch);
  const state=p.state, moving=state==='idle'&&!!p.moving;
  const key=state==='atk'?state+p.combo+':'+p.cur?.sw:state==='idle'&&moving?'walking':state;
  const change=s.key!==undefined&&(s.key!==key||state==='atk'&&p.t+.025<s.t);
  if(change){
    s.departure=s.yaw;
    for(const j of s.body){j.q.copy(j.prev);j.x.copy(j.last);}
    for(const j of s.held)j.from.copy(j.prev);
    s.duration=transferTime(p);
    s.age=state==='atk'?Math.max(0,p.t||0):0;
  }
  s.age+=Math.max(0,dt);
  s.x=p.x;s.z=p.z;s.key=key;s.t=p.t;
  const blend=s.age<s.duration;
  const u=blend?s.age/s.duration:1;
  const tumble=state==='roll'||state==='atk'&&rig.key==='roll';
  const low=tumble||state==='down'||state==='hit'||state==='stun';
  const carry=state==='idle'&&!p.spin;
  s.rollYaw=undefined;
  if(state==='roll'&&!p.rollShot&&!p.dv&&blend&&Number.isFinite(s.departure)){
    s.rollYaw=turnIntoRoll(s.departure,H.root.rotation.y,u);
    H.root.rotation.y=s.rollYaw;
  }
  const yaw=s.yaw=H.root.rotation.y;
  const hm=p.weapon==='hm',gs=p.weapon==='gs';
  const step=(H.footing?.phase||0)*Math.PI*2;
  const load=moving&&!reduced?Math.sin(2*step-1.45):0;
  s.scratch.begin(s.joints);
  specialPose(H,p,rig);
  if(moving&&H.bow)travelBow(rig,yaw,load);
  for(const j of s.held)j.b.getWorldQuaternion(j.aim);
  for(const j of s.body){
    if(blend){
      const w=1-smooth(u/j.pace);
      j.b.quaternion.slerp(j.q,w);j.b.position.lerp(j.x,w);
    }
  }
  // The blended knees may reach lower than either original clip. Lift
  // only by the missing clearance, in the pelvis parent's own units.
  if(blend && rig.bones.LeftToeBase && rig.bones.RightToeBase){
    const B=rig.bones, floor=Math.min(pos(B.LeftToeBase).y,pos(B.RightToeBase).y);
    if(floor<0){
      const bone=B.Hips,pt=pos(bone);pt.y-=floor;
      bone.position.copy(bone.parent.worldToLocal(pt));
    }
  }
  for(const j of s.held){
    const q=j.aim;
    if(low){
      j.prop.visible=true;
      if(s.departure!==undefined)q.copy(j.from);
      // Keep long weapons along the outside of the somersault. The upper
      // hand stays attached, the other arm is free to brace the fall.
      const f=hm?-.92:p.weapon==='db'?-.65:.95;
      const dir=new Vector3((j.i?1:-1)*(tumble?.52:.82),tumble?.15*Math.sin((p.t||0)*9):-.21,f);
      if(state==='hit'||state==='stun'){
        // Let the hands recoil without spearing the floor or swinging the
        // far end through the hunter as the imported unarmed wrist folds.
        dir.set((j.i?1:-1)*.56,(hm?.51:.14)-.24*Math.sin(Math.PI*sat(p.t/.42)),f);
      }
      if(p.weapon==='bow')dir.set(.9,0,.37);
      steer(q,dir.applyAxisAngle(up,yaw));
    }else if(carry){
      if(gs||hm){
        const dir=hm?new Vector3(-.38,.6+.04*load,-.8):new Vector3(moving?-.83:-.48,(moving?-.2:.47)+.038*load,moving?.68:.94);
        steer(q,dir.applyAxisAngle(up,yaw),.91);
      }else if(moving&&H.bow){
        steer(q,new Vector3(-.65,-.72,.22).applyAxisAngle(up,yaw));
      }else if(p.weapon==='ln'){
        steer(q,new Vector3(-.12,.04+.025*load,1).applyAxisAngle(up,yaw),.68);
      }
    }
    if(blend)q.slerp(j.from,1-smooth(u));
    if(low||carry||blend||state==='guard')clearGround(q,j.b,p);
    if(low||carry||blend||state==='guard')j.b.quaternion.copy(rotation(j.b.parent).invert().multiply(q));
    j.prev.copy(q);
  }
  if(H.bow&&(low||blend||moving))rig.redraw?.(p);
  if(carry&&H.gs)freeHand(rig.bones,rig.socket,hm?-.34:.13,smooth(u),yaw);
  for(const j of s.body){j.prev.copy(j.b.quaternion);j.last.copy(j.b.position);}
}
