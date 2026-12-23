// Live arena only. Retain the authored clips, grip socket and one floor
// solve. Remove the embedded run-up: the simulation already moves the root.
import {fallPose} from './monster-life.js?v=20261223bh265';

const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
function rig(g){
  const w=g.warrok,model=w.model;
  const names=['Hips','LeftLeg','RightLeg','LeftArm','RightArm','Spine1','Head','LeftForeArm','RightForeArm'];
  const bones=names.map(name=>model.getObjectByName('mixamorig'+name));
  const skin=model.getObjectByName('Warrok'),v=model.position.clone();
  model.traverse(o=>{if(o.isBone && !bones.includes(o))bones.push(o)});
  const idle=w.actions.idle.getClip();
  const standing=bones.map(b=>{
    const track=idle.tracks.find(k=>k.name===b.name+'.quaternion');
    return track?b.quaternion.clone().fromArray(track.values):b.quaternion.clone();
  });
  const base=bones.map(b=>b.quaternion.clone()),[hip]=bones,root=hip.position.clone();
  const blade=g.weapon.getObjectByName('warrok-cleaver-blade'),tip=g.weapon.getObjectByName('warrok-weapon-tip');
  const span=g.weapon.userData.bladeSpan;
  const ground=w.ground;
  const r={bones,base,root,restore:false,fade:0,from:base.map(q=>q.clone()),origin:root.clone()};
  // Warrok is not a MONSTER_ACTORS rig. Extra contact indices are
  // sampled from this skin (both texture variants keep the same mesh).
  const supports=[1561,1595,1593,1597,1618,2476,2171,1640,2128,2126,1940,2149,2092,1619,1863,1671,1624,2124,2202,2187,6912,1944,1656,2155,6910,1680,7353,7211,804,4833,5938,7226,1684,1965,1678,1949,6905,7340,6906];
  const handle=g.weapon.children.filter(o=>o.isMesh && o!==blade);
  const floorOf=o=>{
    let min=Infinity;
    for(let i=0;i<o.geometry.attributes.position.count;i++){
      v.fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrixWorld);
      min=Math.min(min,v.y);
    }
    return min;
  };
  // Hook between the mixer and the support solve. Save the unmoved
  // sample: paused clips do not necessarily rewrite unchanged channels.
  w.ground=()=>{
    if(r.pose){
      for(let i=0;i<bones.length;i++)base[i].copy(bones[i].quaternion);
      root.copy(hip.position);r.restore=true;
      if(r.pose.state==='topple'){
        const f=fallPose('warrok',r.pose.t,r.pose.dur);
        for(let i=0;i<bones.length;i++)bones[i].quaternion.copy(standing[i]).slerp(base[i],f.down).normalize();
        hip.position.z=hip.position.z*f.down-91*(1-f.down);
        hip.position.x*=f.down;hip.position.y*=f.down;
      }
      layer(bones,model,r.pose);
      // A hit may cut off a half-turn or a travelling clip. The mixer
      // blends its channels, but not our root cancellation or yaw.
      if(r.fade>0){
        const mix=smooth(r.fade/.24);
        for(let i=0;i<bones.length;i++)bones[i].quaternion.slerp(r.from[i],mix).normalize();
        hip.position.lerp(r.origin,mix);
        const delta=r.yaw-model.rotation.y;
        model.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*mix;
      }
      g.weapon.userData.bladeSpan=span*(r.pose.broke?.arms ? .23 : 1);
    }
    if(!r.pose)return ground();
    // Use the adjusted body and haft together. All movement, including
    // the airborne leap, already lives on the parent.
    model.parent.updateWorldMatrix(true,false);model.updateMatrixWorld(true);
    let min=Infinity;
    for(const id of supports){
      skin.getVertexPosition(id,v).applyMatrix4(skin.matrixWorld);
      min=Math.min(min,v.y);
    }
    for(const o of handle)min=Math.min(min,floorOf(o));
    const pos=blade.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i);v.z=0;
      min=Math.min(min,v.applyMatrix4(blade.matrixWorld).y);
    }
    model.position.y=(r.pose.y||0)+.015-min;
    model.parent.updateWorldMatrix(true,false);model.updateMatrixWorld(true);
    g.weapon.userData.groundClamp();
    blade.updateWorldMatrix(true,false);
    // The wide bevel can touch before the socket tip. Limit extension
    // about the blade root without moving the grip.
    const dy=blade.matrixWorld.elements[9];
    if(dy<0){
      let limit=1;
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i).applyMatrix4(blade.matrixWorld);
        if(v.y<.012 && pos.getZ(i)>0)limit=Math.min(limit,1+(.012-v.y)/(dy*pos.getZ(i)));
      }
      blade.scale.z*=Math.max(0,limit);
      tip.position.y=.35+blade.scale.z;
      blade.updateWorldMatrix(true,false);
    }
    tip.updateWorldMatrix(true,false);
    return min;
  };
  return r;
}

function layer([hip,l,r,la,ra,chest,head,lf,rf],model,m){
  const t=m.t,u=t/(m.dur||1),f=m.cleave;
  if(m.state!=='topple')hip.position.y=Math.min(hip.position.y,40);
  if(m.state==='topple'){
    const p=fallPose('warrok',t,m.dur);
    // Keep the downed head on the combat body. Release the knees
    // before impact and plant the left forearm on the way back up.
    hip.position.x*=.14;hip.position.y*=.14;
    model.rotation.y=2.06*p.down;
    l.rotateX(.46*p.load+.29*p.kick+.32*p.brace);
    r.rotateX(.28*p.load-.33*p.kick+.51*p.brace);
    la.rotateZ(.18*p.down-.47*p.brace);
    lf.rotateX(.48*p.brace-.24*p.kick);
    ra.rotateX(.16*p.kick);
    chest.rotateX(.19*p.load+.24*p.brace);
    head.rotateZ(.19*p.kick);
  }else if(m.state==='flinch'){
    const j=Math.sin(Math.PI*smooth(u));
    head.rotateX(-.32*j);chest.rotateY(-.22*j);
    rf.rotateZ(.26*j);r.rotateX(.31*j);
  }else if(m.state==='roar'){
    const load=Math.sin(Math.PI*smooth(t/.5)),cry=smooth(t/.5)*(1-smooth((u-.55)/.45));
    l.rotateX(.35*load);r.rotateX(.27*load);
    la.rotateZ(.23*cry);ra.rotateZ(-.16*cry);
    chest.rotateX(.25*load-.13*cry);head.rotateX((-.18+.045*Math.sin(t*25))*cry);
  }else if(m.state==='atk' && m.ak==='stance'){
    const hold=smooth(t/.41)*(1-smooth((t-m.atk.a-m.atk.w*.85)/.62));
    la.rotateZ(-.45*hold);lf.rotateX(.4*hold);chest.rotateX(.19*hold);
    head.rotateY(.16*hold);r.rotateX(.36*hold);
  }else if(m.state==='chase'){
    hip.position.y=3;
  }else if(m.state==='atk'){
    if(!f){hip.position.y=3;return}
    const sweep=m.ak==='sweep',haft=m.ak==='stomp';
    const ready=smooth(t/(f.wind*.92)),pull=smooth((t-f.wind-f.delay)/f.rest);
    const load=Math.sin(Math.PI*ready),weight=ready*(1-pull);
    if(sweep)hip.position.y*=.025;
    // Align the edge rather than the centre of the chest. On the
    // return the shoulders stay loaded until the cross stroke fires.
    model.rotation.y=(f.turn-(sweep?.56:haft?.84:.49))*weight;
    l.rotateX(.27*load);r.rotateX(.41*load);
    chest.rotateY((sweep?.24:-.21)*load);
    la.rotateZ(.26*load);
    head.rotateY(-.33*load);
    if(f.delay){
      const wrench=Math.sin(Math.PI*smooth((t-f.wind)/f.delay));
      lf.rotateX(.62*wrench);la.rotateZ(.35*wrench);chest.rotateZ(-.15*wrench);
    }
  }
}

export function warrokPose(g,m,dt,pace){
  const w=g.warrok,r=w.liveRig ||= rig(g);
  const key=m.state==='atk'?m.ak:m.state;
  if(r.restore && (key!==r.key || m.t<r.t-.05)){
    r.fade=.24;
    r.origin.copy(r.bones[0].position);
    r.yaw=w.model.rotation.y;
    for(let i=0;i<r.bones.length;i++)r.from[i].copy(r.bones[i].quaternion);
  }
  r.fade=Math.max(0,r.fade-dt);r.key=key;r.t=m.t;
  if(r.restore){
    for(let i=0;i<r.bones.length;i++)r.bones[i].quaternion.copy(r.base[i]);
    r.bones[0].position.copy(r.root);
  }
  w.model.rotation.y=0;
  r.pose=m;
  let sample=m;
  if(m.state==='topple'){
    // The clip ends lying still. Blend its grounded poses back into
    // standing at the brace, instead of replaying the fall backwards.
    const p=fallPose('warrok',m.t,m.dur);
    sample={...m,t:m.dur*(.46+.14*smooth((m.t-p.hit)/.56))};
  }else if(m.state==='atk' && m.cleave){
    const f=m.cleave,spin=m.ak==='sweep',contact=spin?.656:.6;
    const elapsed=m.t-f.wind;
    const phase=elapsed<0 ? contact*m.t/f.wind :
      contact+.016*smooth(elapsed/.14)+(1-contact-.016)*smooth((elapsed-f.delay)/f.rest);
    sample={...m,ak:spin?'sweep':'bite',atk:{w:1,a:1,r:1},enr:false,t:3*phase};
  }else if(m.state==='atk' && m.ak==='stance'){
    const w=m.atk.w*(m.enr?.85:1)*pace;
    const phase=.38*smooth(m.t/w)+.018*Math.sin(8*m.t)+.59*smooth((m.t-w-m.atk.a)/m.atk.r);
    sample={...m,state:'roar',dur:1.75,t:1.75*phase};
  }
  w.sync(sample,dt,m.enr);
  r.pose=null;
}
