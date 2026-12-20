// Greatsword choreography in hunter space. The render clock is the action's
// elapsed time, never a frame counter. Combat, root travel and hit windows
// are owned by Sim. A late remote can enter at any point in the stroke.
import * as T from 'three';

const rad = Math.PI / 180;
const V = () => new T.Vector3();
const Q = () => new T.Quaternion();
const smooth = u => u*u*(3-2*u);

// Each row is [phase, azimuth, elevation, edge bank, palm x,y,z].
// Phase 0..1 loads, 1..2 is contact, 2..3 carries to the first legal link,
// 3..4 recovers if the hunter did not link. Hands lead the blade.
const guard = [4,-24,39,-12,-.06,.99,.40];
const paths = [
  [ // left shoulder -> low across the body
    [0,-24,39,-12,-.06,.99,.40],[.23,-34,59,0,-.19,1.26,.35],
    [.43,-37,88,2,-.28,1.54,.24],[.60,-32,77,6,-.19,1.50,.36],
    [1,-12,12,23,.02,1.19,.56],[1.42,7,-16,30,.22,.87,.36],
    [2,19,-20,41,.34,.84,.19],[3,33,-17,54,.40,.91,.16],
    [3.5,17,8,21,.23,1.01,.31],guard],
  [ // let the low tip swing wide before drawing the cut across
    [0,33,-17,54,.40,.91,.16],[.38,75,-9,19,.47,1.11,.16],
    [.56,98,5,-45,.48,1.25,.15],[1,40,4,-83,.33,1.09,.31],
    [1.5,-9,2,-92,-.07,1.01,.48],[2,-73,6,-102,-.34,1.11,.26],
    [3,-110,17,-111,-.39,1.22,.08],[3.5,-78,30,-61,-.28,1.05,.29],guard],
  [ // AAA finisher (2026-12-21, second pass): carry the sideways cut's pull
    // into a full turn, raise the blade overhead through a small hop and come
    // down with the landing. The hunter's spin and hop live in finisherRoot().
    [0,-110,17,-111,-.39,1.22,.08],[.25,-62,78,-42,-.28,1.55,.12],
    [.5,-36,124,4,-.21,1.75,.09],[.68,-31,126,7,-.18,1.78,.13],
    [.84,-19,70,15,-.09,1.41,.46],[1,7,-18,26,.13,.89,.51],
    [1.37,11,-19,28,.17,.80,.41],[2,12,-19,28,.19,.81,.34],
    [3,16,-16,25,.22,.88,.32],[3.54,7,12,6,.06,1.05,.40],guard],
  [ // quick rising cut: independent low coil, lift, overrun and settle
    [0,33,-17,54,.40,.91,.16],[.35,65,-19,122,.46,.81,.12],
    [.53,60,-19,151,.43,.80,.17],[1,14,5,160,.17,1.10,.53],
    [1.2,6,19,162,.11,1.19,.51],[1.67,-16,55,160,-.08,1.51,.40],[2,-30,76,132,-.16,1.61,.29],
    [3,-62,112,86,-.28,1.54,.17],[3.54,-55,73,31,-.23,1.27,.34],guard],
  [ // broad return from the left after AA
    [0,-110,17,-111,-.39,1.22,.08],[.30,-136,2,-199,-.44,1.01,.02],[.47,-128,-1,-240,-.45,.96,.04],
    [1,-37,-4,-267,-.26,.98,.43],[1.3,0,0,-270,.01,1.04,.54],[1.61,42,4,-274,.27,1.1,.38],
    [2,77,9,-277,.44,1.15,.17],[3,119,21,-292,.44,1.27,.05],
    [3.5,63,50,-323,.26,1.24,.32],[4,-24,39,-372,-.06,.99,.40]],
  [ // finisher: wide right-hand pickup, high suspension, plant, slow extraction
    [0,30,-19,51,.36,.89,.16],[.17,76,-6,65,.45,1.22,.11],
    [.34,63,69,40,.29,1.67,.16],[.47,16,131,5,.02,1.84,.12],
    [.55,3,129,0,0,1.83,.19],[.78,0,65,0,0,1.37,.49],
    [1,0,-19,0,0,.88,.53],[1.29,0,-19,0,0,.80,.38],
    [2,0,-19,0,0,.82,.32],[3,3,-17,0,.06,.93,.32],
    [3.42,4,6,-7,.02,1.05,.42],guard],
  [ // Standalone: wind over the shoulder, suspend, drive down, bear the weight.
    [0,-24,39,-12,-.06,.99,.40],[.20,-45,74,-7,-.31,1.42,.22],
    [.39,-36,125,4,-.21,1.73,.09],[.52,-31,126,7,-.18,1.75,.13],
    [.77,-19,70,15,-.09,1.41,.46],[1,7,-18,26,.13,.89,.51],
    [1.37,11,-19,28,.17,.80,.41],[2,12,-19,28,.19,.81,.34],
    [3,16,-16,25,.22,.88,.32],[3.54,7,12,6,.06,1.05,.40],guard],
  // 7 charged heavy, "spinning flash" (2026-12-21): from the low drag at the
  // right hip, step and cut one wide level arc right to left (+azimuth is the
  // hunter's left).
  [[0,-140,-28,40,-.38,.86,-.05],[.45,-128,-14,50,-.44,.98,.02],
    [.75,-88,0,70,-.46,1.08,.20],[1,-25,2,86,-.30,1.08,.42],
    [1.5,25,2,92,.05,1.04,.48],[2,85,6,102,.34,1.11,.26],
    [3,115,14,111,.39,1.18,.08],[3.5,78,30,61,.28,1.05,.29],guard],
  // 8 full charge: the same first cut, then the blade rides level out in
  // front while the body turns once more (heavyRoot) into the second cut.
  [[0,-140,-28,40,-.38,.86,-.05],[.45,-128,-14,50,-.44,.98,.02],
    [.75,-88,0,70,-.46,1.08,.20],[1,-25,2,86,-.30,1.08,.42],
    [1.15,12,2,90,.02,1.06,.48],[1.85,8,2,90,0,1.06,.5],
    [2,30,3,94,.12,1.06,.46],[2.5,80,6,102,.32,1.1,.28],
    [3,112,15,111,.39,1.2,.08],[3.5,78,30,61,.28,1.05,.29],guard],
  // 9 charging: lay the blade low along the right hip, tip trailing behind.
  [[0,-24,39,-12,-.06,.99,.40],[1,-140,-28,40,-.38,.86,-.05],[4,-140,-28,40,-.38,.86,-.05]]
];

// Pose references (clip, seconds) from the original rig. Reuse the planted
// stance, not the old blade rotations. The rising cut is not a reversed chop.
const poses = [
  [[.40,'v',.42],[1.04,'v',.63],[1.75,'v',.79],[3,'v',.87]],
  [[.43,'h',.64],[.97,'h',.79],[1.88,'h',1.06],[3,'h',1.16]],
  [[.30,'v',.39],[.55,'heavy',1.02],[.70,'heavy',1.09],[1.07,'v',.75],[2,'v',.80],[3,'v',.89]],
  [[.42,'h',.79],[1.05,'h',.89],[1.85,'h2',.52],[3,'v',.46]],
  [[.31,'h2',.54],[1,'h2',.75],[2,'h2',1.05],[3,'h2',1.16]],
  [[.20,'h',.59],[.39,'heavy',1.02],[.51,'heavy',1.10],[1.08,'v',.75],[2,'v',.79],[3,'v',.86]],
  [[.19,'v',.39],[.35,'heavy',1.02],[.47,'heavy',1.09],[1.07,'v',.75],[2,'v',.80],[3,'v',.89]],
  [[.31,'h2',.54],[1,'h2',.75],[2,'h2',1.05],[3,'h2',1.16]],
  [[.31,'h2',.54],[1,'h2',.75],[1.9,'h2',.82],[2.6,'h2',1.05],[3,'h2',1.16]],
  []
];
function sample(gs, clip, time) {
  const cache=gs.flowSamples ||= new Map(), key=clip+':'+time;
  if (cache.has(key)) return cache.get(key);
  const tracks=gs.actions[clip].getClip().tracks, map=new Map();
  for (const tr of tracks) {
    const [name,prop]=tr.name.split('.');
    if (prop==='scale') continue;
    const v=tr.createInterpolant().evaluate(time);
    if (!map.has(name)) map.set(name,{});
    map.get(name)[prop]=(prop==='quaternion'?Q():V()).fromArray(v);
  }
  const pose=Object.values(gs.bones).map(b=>[b,map.get(b.name)?.position||b.position.clone(),map.get(b.name)?.quaternion||b.quaternion.clone()]);
  cache.set(key,pose);return pose;
}
function timeAt(u,a) {
  const link=Math.max(a.h1,a.dur*.7);
  if(u<=1)return u*a.h0;
  if(u<=2)return a.h0+(u-1)*(a.h1-a.h0);
  if(u<=3)return a.h1+(u-2)*(link-a.h1);
  return link+(u-3)*(a.dur-link);
}
// Monotone Hermite tangents: no extra backswing at a turning point.
function velocity(path,i,k) {
  if(i<=0 || i>=path.length-1)return 0;
  const a=path[i-1],b=path[i],c=path[i+1];
  const l=(b[k]-a[k])/(b[0]-a[0]),r=(c[k]-b[k])/(c[0]-b[0]);
  return l*r>0?2*l*r/(l+r):0;
}
function value(path,i,t,k) {
  const a=path[i],b=path[i+1],dt=b[0]-a[0],u=(t-a[0])/dt;
  return a[k]+(b[k]-a[k])*smooth(u)+dt*u*(1-u)*((1-u)*velocity(path,i,k)-u*velocity(path,i+1,k));
}
// AAA finisher body travel (2026-12-21): one full turn the same way as the
// sideways cut (done before contact so the slam faces the target) and a small
// hop that lands on the hit. Returns [extra yaw radians, root lift metres].
export const FINISHER_TURN = { turnEnd: .8, hop: .32, hopFrom: .28 };
export function finisherRoot(a,t) {
  if(!(a?.h0>0))return [0,0];
  const F=FINISHER_TURN,u=T.MathUtils.clamp(t/a.h0,0,1);
  const turn=-2*Math.PI*smooth(T.MathUtils.clamp(u/F.turnEnd,0,1));
  const k=T.MathUtils.clamp((u-F.hopFrom)/(1-F.hopFrom),0,1);
  return [turn, u>=1 ? 0 : F.hop*Math.sin(Math.PI*k)];
}
// Charging holds the blade by the timing of a short stroke that never ends.
const CHARGE_A = { h0: .22, h1: .22, dur: 600 };
// Full-charge heavy: one full turn between the two cuts, the same way as the cut.
export function heavyRoot(a,t) {
  if(!a?.full)return 0;
  const t0=a.h0+.04,t1=a.h1-.04;
  return 2*Math.PI*smooth(T.MathUtils.clamp((t-t0)/(t1-t0),0,1));
}
export function strokeId(p) {
  if (p.weapon==='gs'&&p.state==='charge')return 9;
  if (p.weapon==='gs'&&p.state==='atk'&&p.combo===-1&&p.cur?.sweep)return p.cur.full?8:7;
  if (p.weapon!=='gs'||p.state!=='atk'||!(p.cur?.h0>0)||p.cur.charge>0)return -1;
  const n=p.combo;
  return Number.isInteger(n)&&n>=0&&n<paths.length&&p.cur.sw===['v','h','v','up','h','v','v'][n]?n:-1;
}
export function poseFlow(gs,p,n,restart) {
  if(n<0){gs.stroke=null;return null;}
  const a=n===9?CHARGE_A:p.cur,t=T.MathUtils.clamp(p.t||0,0,a.dur);
  if(restart||!gs.stroke||gs.stroke.n!==n){
    const prev=gs.mariaLastFinal;
    const from=prev||sample(gs,'idle',0);
    const path=paths[n].map(([u,...coords])=>[timeAt(u,a),...coords]);
    const body=[[0,from],...poses[n].map(([u,c,s])=>[timeAt(u,a),sample(gs,c,s)]),[a.dur,sample(gs,'idle',0)]];
    gs.stroke={n,path,body,fromQ:prev?gs.flowLastQ?.clone():null,fromPalm:prev?gs.flowLastPalm?.clone():null};
  }
  const f=gs.stroke;
  let i=0;
  while(n!==9 && i<f.body.length-2 && f.body[i+1][0]<t)i++;
  const [ta,A]=f.body[i],[tb,B]=f.body[i+1],u=(t-ta)/(tb-ta);
  for(let j=0;n!==9&&j<A.length;j++){
    const [bone,pos,rot]=A[j], [,endPos,endRot]=B[j];
    // The hips move first; the upper body follows through.
    const k=smooth(/Hips|UpLeg/.test(bone.name)?u+.52*u*(1-u):u);
    bone.position.lerpVectors(pos,endPos,k);
    bone.quaternion.slerpQuaternions(rot,endRot,k);
  }
  let j=0;
  while(j<f.path.length-2 && f.path[j+1][0]<t)j++;
  const at=k=>value(f.path,j,t,k);
  const palm=new T.Vector3(at(4),at(5),at(6));
  const local=Q().setFromEuler(new T.Euler(-at(2)*rad,at(1)*rad,at(3)*rad,'YXZ'));
  const enter=smooth(Math.min(1,t/(a.h0*.26)));
  if(f.fromPalm)palm.lerp(f.fromPalm,1-enter);
  if(f.fromQ)local.slerp(f.fromQ,1-enter);
  return {local,palm,n,t,a,plant:(n===5||n===6||n===2) && t>=a.h0 && t<=a.h1,stand:n===9};
}

// Pose in metres in the hunter frame. Anchor the feet independently of the
// sampled torso: the source clips turn in place and carry no forward root travel.
function plantWeight(gs,root,flow,solve) {
  const {n,t,a,palm}=flow,B=gs.bones,hips=B.Hips,spine=B.Spine;
  const clamp=x=>smooth(T.MathUtils.clamp(x,0,1));
  const big=n===5||n===6||n===2,up=n===3,wide=n===1||n===4;
  const u=t/a.h0,enter=clamp(u/.46),recover=clamp((t-a.h1)/(a.dur-a.h1));
  const w=enter*(1-recover);
  if(w<1e-7)return;
  const drive=clamp((u-.35)/.60),land=clamp((u-.62)/.49);
  const brace=clamp((t-a.h0)/.12),settle=clamp((t-a.h0-.12)/.26);
  const torque=wide?(n===1?1:-1):n===3?1:-1;
  const shift=(big?.30:wide?.20:.22)*drive-(big?.14:.10)+.03*brace;
  const height=up?.73+.22*land:big?.89-.22*land-.035*brace+.06*settle:wide?.82-.055*land:.89-.13*land;
  const lean=up?.34-.51*land:wide?.12+.13*land:-.10+(big?.67:.43)*land-.08*settle;
  const twist=torque*(wide?.58:big?.21:.32)*(1-2*clamp((u-.29)/.80));
  // Keep the ankle orientation in the idle frame, not the rolling combat clip.
  if(!gs.stance){
    const idle=sample(gs,'idle',0), saved=idle.map(([b])=>[b,b.position.clone(),b.quaternion.clone()]);
    for(const [b,v,q] of idle){b.position.copy(v);b.quaternion.copy(q);}
    root.updateMatrixWorld(true);
    gs.stance={};
    for(const key of ['LeftFoot','RightFoot','Hips'])
      gs.stance[key]=root.getWorldQuaternion(Q()).invert().multiply(B[key].getWorldQuaternion(Q()));
    for(const [b,v,q] of saved){b.position.copy(v);b.quaternion.copy(q);}
    root.updateMatrixWorld(true);
  }
  const world=root.getWorldQuaternion(Q()),frame=world.clone().invert();
  const goal=(x,y,z)=>root.localToWorld(new T.Vector3(x,y,z));
  const hipAt=hips.getWorldPosition(V()).lerp(goal(.065*(drive*2-1),height,shift),w);
  hips.position.copy(hips.parent.worldToLocal(hipAt));
  const hipQ=world.clone().multiply(Q().setFromAxisAngle(new T.Vector3(0,1,0),twist*.55)).multiply(gs.stance.Hips);
  hips.quaternion.slerp(hips.parent.getWorldQuaternion(Q()).invert().multiply(hipQ),w);
  hips.updateWorldMatrix(false,true);
  const pivot=Q().setFromEuler(new T.Euler(lean*w,twist*w*.56,0,'YXZ'));
  const rot=world.clone().multiply(pivot).multiply(frame).multiply(spine.getWorldQuaternion(Q()));
  spine.quaternion.copy(spine.parent.getWorldQuaternion(Q()).invert().multiply(rot));
  for(const side of ['Left','Right']){
    const front=side==='Left',foot=B[side+'Foot'],knee=B[side+'Leg'],thigh=B[side+'UpLeg'];
    const stride=clamp((u-.18)/.53),lift=Math.sin(Math.PI*stride);
    const ankle=goal(front?.245:-.24,.17+(front?.10*lift:0),front?.18+.30*stride:-.28+.06*land);
    const effector=foot.getWorldPosition(V()).lerp(ankle,w);
    effector.y=Math.max(effector.y,root.position.y+.166);
    const pole=new T.Vector3(front?.43:-.58,0,1).applyQuaternion(world);
    solve(thigh,knee,foot,effector,pole,w);
    foot.quaternion.slerp(foot.parent.getWorldQuaternion(Q()).invert().multiply(world.clone().multiply(gs.stance[side+'Foot'])),w);
  }
  // The hand leads the edge; keep it beyond the bent knee in the catch.
  palm.z+=w*drive*(big?.28:.16); palm.y-=w*(up?.09*(1-land):big?.12*land:.07);
  root.updateMatrixWorld(true);
}

// Aim in the character's frame, then convert into the animated hand socket.
export function holdFlow(gs,H,flow,basisT,reach,solve) {
  const root=H.root, socket=gs.socket;
  root.updateMatrixWorld(true);
  if(!flow.stand)plantWeight(gs,root,flow,solve);
  const goal=root.localToWorld(flow.palm);
  const wrist=gs.bones.RightHand.getWorldPosition(V());
  reach(gs,'Right',goal.add(wrist).sub(socket.getWorldPosition(V())));
  const world=root.getWorldQuaternion(Q()).multiply(flow.local);
  const d=new T.Vector3(0,0,1).applyQuaternion(world);
  const down=T.MathUtils.clamp((.055-socket.getWorldPosition(V()).y)/gs.slamLen,-.95,0);
  if (flow.plant||d.y<down) {
    const dir=d.clone().setY(0).normalize().multiplyScalar(Math.sqrt(1-down*down)).setY(down);
    world.premultiply(Q().setFromUnitVectors(d,dir));
  }
  const rotation=new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(0,-1,0),new T.Vector3(1,0,0));
  world.multiply(Q().setFromRotationMatrix(rotation.multiply(basisT)));
  socket.quaternion.copy(socket.parent.getWorldQuaternion(Q()).invert().multiply(world));
  socket.updateWorldMatrix(false,true);
}
export function rememberFlow(gs,H) {
  const blade=gs.sword.getObjectByName('hunter-blade');
  if(!blade)return;
  const d=new T.Vector3(0,0,1).transformDirection(blade.matrixWorld);
  const x=new T.Vector3(-1,0,0).transformDirection(blade.matrixWorld);
  const q=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(d.clone().cross(x),x.negate(),d));
  gs.flowLastQ=H.root.getWorldQuaternion(gs.flowLastQ||Q()).invert().multiply(q);
  gs.flowLastPalm=H.root.worldToLocal(gs.socket.getWorldPosition(gs.flowLastPalm||V()));
}
