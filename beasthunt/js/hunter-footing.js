// Presentation only. Place supporting feet after weapon IK. Restore before
// any other pose layer on the next frame, including at a roll/attack cancel.
import {Vector3, Quaternion, Matrix4} from 'three';
import {PoseScratch, twoBone, twist, crouch} from './limb-ik.js?v=20270101bh411';
import {CHARM} from './charms.js?v=20270101bh411';

const V=()=>new Vector3(), up=new Vector3(0,1,0);
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const windowed=(t,a,b,c,d)=>smooth((t-a)/(b-a))*smooth((d-t)/(d-c));
const pos=b=>b.getWorldPosition(V());
const TAU=2*Math.PI;

// Down clips all use a nominal 1.15s, including the faster Antler recovery.
// Keep impact early, leave time for a roll to one side and planting the feet.
export function downView(p){
  if(p.state!=='down'||p.dv)return p;
  const u=Math.min(1,p.t/(1.15*(p.charm==='antler'?CHARM.getUp:1)));
  return {...p,t:1.15*(u+.055*Math.sin(TAU*u))};
}
export function clearFooting(H){ H.footing?.scratch.restore(); }

function foot(B,side,goal,forward,right,weight,pitch){
  const leg=B[side+'UpLeg'],shin=B[side+'Leg'],ankle=B[side+'Foot'],toe=B[side+'ToeBase'];
  const sign=side==='Left'?1:-1;
  twoBone(leg,shin,ankle,goal,forward.clone().addScaledVector(right,sign*.16),weight);
  // Keep the forefoot under the boot, not pointed at the camera.
  const dir=pos(toe).sub(pos(ankle)).normalize();
  const target=forward.clone().addScaledVector(right,sign*.08).multiplyScalar(Math.cos(pitch)).setY(-Math.sin(pitch)).normalize();
  const delta=new Quaternion().setFromUnitVectors(dir,target);
  const q=ankle.getWorldQuaternion(new Quaternion()).premultiply(new Quaternion().slerp(delta,weight));
  ankle.quaternion.copy(ankle.parent.getWorldQuaternion(new Quaternion()).invert().multiply(q));
}

function floorFeet(B){
  const y=Math.min(pos(B.LeftToeBase).y,pos(B.RightToeBase).y);
  if(y<.003)moveHip(B,pos(B.Hips).addScaledVector(up,.003-y),1);
}
function moveHip(B,goal,w){
  const hip=B.Hips;
  hip.position.lerp(hip.parent.worldToLocal(goal),w);
}

// Stance: constant backwards travel relative to the moving root. Swing:
// continue past toe-off, tuck the heel, then reach out before landing.
export function strideAt(phase,cycle,run){
  const stance=.275-.08*run,span=cycle*stance;
  if(phase<=stance)return {z:span/2-cycle*phase,lift:0,pitch:0};
  const u=(phase-stance)/(1-stance), arc=Math.sin(Math.PI*u)**2;
  const z=span*(smooth(u)-.5)-(.135+.06*run)*Math.sin(TAU*u);
  const lift=(.205+.12*run)*arc*(1+.70*Math.cos(Math.PI*u))+.065*windowed(u,0,.13,.19,.46);
  return {z,lift,pitch:arc*(.34+.58*run)*Math.cos(Math.PI*u)+.39*windowed(u,0,.13,.19,.46)};
}

// The unarmed fall clip normally hides the equipped mesh. Carry it in the
// right palm instead; swing the long end outside the legs, flat to the floor.
function lowerWeapon(H,s,p,f,r,fall){
  const {socket,sword}=H.gs;
  const hammer=p.weapon==='hm';
  const hand=pos(socket),endHeight=hammer?.45:.075;
  const y=Math.max(-.85,Math.min(.8,(endHeight-hand.y)/(hammer?1.85:2.43)));
  const axis=f.clone().multiplyScalar(hammer?-.58:.74).addScaledVector(r,-.84).normalize()
    .multiplyScalar(-Math.sqrt(1-y*y)).setY(-y);
  const cross=up.clone().cross(axis).normalize();
  const rest=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(cross,axis,cross.clone().cross(axis)));
  const current=socket.getWorldQuaternion(new Quaternion());
  if(fall){
    sword.visible=true;
    if(s.start)rest.slerp(s.start,1-smooth(p.t/.32));
  }else rest.slerp(current,smooth((.7-p.inv)/.37));
  socket.quaternion.copy(socket.parent.getWorldQuaternion(new Quaternion()).invert().multiply(rest));
}

export function settleFooting(H,p,dt,epoch,reduced){
  const B=(H.gs||H.db||H.ln||H.bow)?.bones;
  if(!B?.LeftToeBase||!B.RightToeBase||!B.Hips)return;
  let s=H.footing;
  if(!s||s.B!==B||s.epoch!==epoch||dt>.16||Math.hypot(p.x-s.x,p.z-s.z)>2){
    s=H.footing={B,epoch,x:p.x,z:p.z,phase:0,w:0,run:0,scratch:new PoseScratch(),
      joints:['Hips','Spine','Spine1','Neck','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot'].map(k=>B[k]).filter(Boolean)};
  }
  const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz);
  s.x=p.x;s.z=p.z;
  const fall=p.state==='down'&&!p.dv, free=p.state==='idle';
  if(H.gs&&p.state!=='down'&&H.gs.sword.visible)s.start=H.gs.socket.getWorldQuaternion(s.start||new Quaternion());
  if(fall)s.rising=true;
  else if(!free||!(p.inv>0))s.rising=false;
  const rise=s.rising&&free?smooth(p.inv/.7):0;
  const moving=free&&!!p.moving;
  s.w=free?Math.max(0,Math.min(1,s.w+(moving?1:-1)*dt*9)):0;
  const recoil=p.state==='hit'?windowed(p.t,.02,.14,.17,.42):0;
  if(!moving){s.left=null;s.right=null;}
  if(!fall&&!rise&&!s.w&&!recoil)return;
  const yaw=H.root.rotation.y,f=new Vector3(Math.sin(yaw),0,Math.cos(yaw)),r=new Vector3(f.z,0,-f.x);
  const origin=H.root.position,subtle=reduced?.45:1;
  if(H.gs&&!s.hasSocket){s.joints.push(H.gs.socket);s.hasSocket=true;}
  s.scratch.begin(s.joints);
  if(recoil){
    crouch(B,.072*recoil,f);
    floorFeet(B);
    return;
  }
  if(fall||rise){
    const t=fall?p.t/1.15:1;
    const brace=windowed(t,.38,.62,.76,.97),curl=windowed(t,.38,.69,.75,1);
    const tilt=.25*smooth((t-.68)/.32)+(curl*.95);
    const roll=windowed(t,.29,.48,.62,.83);
    const pitch=fall?tilt:.25*rise;
    twist(B.Spine,r,pitch*.58);
    twist(B.Spine1,r,pitch*.42);
    twist(B.Spine,f,roll*.26*subtle);
    if(B.Neck)twist(B.Neck,r,-pitch*.22);
    if(brace>0){
      const hip=pos(B.Hips);
      hip.y=Math.min(hip.y,.33+.5*smooth((t-.5)/.4));
      moveHip(B,hip.addScaledVector(f,.11),brace);
      for(const sign of [1,-1]){
        const goal=origin.clone().addScaledVector(r,.18*sign).addScaledVector(f,sign>0?.3:-.14+.64*(1-smooth((t-.44)/.32)));
        foot(B,sign>0?'Left':'Right',goal.setY(.155),f,r,brace,.78);
      }
    }
  }
  if(!s.w){
    floorFeet(B);
    if(H.gs&&(fall||rise))lowerWeapon(H,s,p,f,r,fall);
    return;
  }
  const heavy=p.weapon==='gs'||p.weapon==='hm';
  const sprint=p.moving>1.15||(dt>0&&d>7.35*dt);
  s.run+=((sprint?1:0)-s.run)*(1-Math.exp(-12*dt));
  const cycle=(heavy?2.9:3.28)+1.10*s.run;
  if(moving&&d<1.9)s.phase=(s.phase+d/cycle)%1;
  const w=smooth(s.w),a=s.phase*TAU;
  const hip=pos(B.Hips),lift=.5-.5*Math.cos(2*a-1.48);
  hip.y=.873+(.060+.057*s.run)*lift;
  moveHip(B,hip.addScaledVector(r,.029*Math.cos(a-.7)*subtle),w);
  for(const sign of [1,-1]){
    const phase=(s.phase+(sign>0?0:.5))%1;
    const step=strideAt(phase,cycle,s.run);
    const goal=origin.clone().addScaledVector(r,sign*(heavy?.125:.103)).addScaledVector(f,step.z);
    // A planted foot stays put across a turn. Release rather than twisting
    // the knee beyond reach on a sudden reversal or a network correction.
    const key=sign>0?'left':'right';
    if(moving&&phase<=.275-.08*s.run){
      const pin=s[key]||=goal.clone();
      if(pin.distanceTo(goal)<.22)goal.copy(pin);else pin.copy(goal);
    }else s[key]=null;
    foot(B,sign>0?'Left':'Right',goal.setY(.156+step.lift),f,r,w,.795+step.pitch);
  }
  floorFeet(B);
  if(H.gs&&rise)lowerWeapon(H,s,p,f,r,false);
  // Tilt through the spine so both hands and their weapon socket stay together.
  const load=(heavy?.018:.025)+s.run*(heavy?-.04:.035)+.021*Math.cos(a*2-.8);
  twist(B.Spine,r,w*load*subtle);
  twist(B.Spine,up,w*(heavy?.062:.08)*Math.sin(a-.42)*subtle);
  if(B.Neck)twist(B.Neck,r,-w*load*.72*subtle);
}
