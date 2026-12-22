// Frostmane cracks a seam under the near paw. The fracture travels OUT,
// so a hunter who steps back must cross the spent patch to punish the tail.
export const FROST_MOVES={
  iceFang:{w:.72,a:.22,r:.92,min:0,max:5.3,ang:1,dmg:20,melee:1},
  iceSeam:{w:.88,a:.86,r:1.12,min:0,max:5.3,ang:9,dmg:24,melee:1},
};
export function frostChoice(m,dist,angle,scale,committed) {
  const front=Math.abs(angle)<1.03;
  const inReach=dist<(m.broke.head?4.81:5.3)*scale;
  if(m.petFocus)return front && inReach && dist<4.5*scale?'iceFang':null;
  if(!front)return !m.broke.tail && m.last!=='iceSeam'?'iceSeam':null;
  if(!m.broke.tail && m.last!=='iceSeam' && (committed || (m.last==='iceFang' && (dist>2.6*scale || m.enr))))return 'iceSeam';
  return inReach?'iceFang':null;
}
export function frostMark(m,target,s,k,pace) {
  const seam=k==='iceSeam',a=FROST_MOVES[k];
  const dx=target.x-m.x,dz=target.z-m.z;
  const yaw=dx||dz?Math.atan2(dx,dz):m.yaw;
  const angle=Math.atan2(Math.sin(yaw-m.yaw),Math.cos(yaw-m.yaw));
  const side=angle<0?-1:1, short=!seam && !!m.broke.head;
  const dist=Math.hypot(dx,dz)/s;
  const near=seam?Math.max(2.45,Math.min(3.65,dist)):short?3.04:3.15;
  const r=short?1.79:seam?2.08:2.18;
  const mark=(z,r)=>({x:m.x+s*z*Math.sin(yaw),z:m.z+s*z*Math.cos(yaw),r:s*r});
  const next=seam&&!m.broke.tail?mark(near+4.06,m.enr?2.81:2.21):null;
  return {...mark(near,r),next,side,angle,wind:a.w*pace,
    delay:.79*pace,rest:(a.r+(short?.22:0)+(m.enr?.29:0))*pace};
}
