// Q9. Dig with the nearer tusk, or plant the forefeet and lash out with
// one hind leg. Freeze the footprint AND the tempo in the world event.
export const BRAMBLE_MELEE={
  tuskDig: { w:.76, a:.22, r:.94, min:0, max:5.4, ang:1, dmg:20, melee:1 },
  hindKick: { w:.84, a:.55, r:.83, min:0, max:5.4, ang:9, dmg:24, melee:1 },
};
export function brambleMove(m, target, scale, key, pace) {
  const A=BRAMBLE_MELEE[key];
  const c=Math.cos(m.yaw), s=Math.sin(m.yaw);
  const dx=target.x-m.x, dz=target.z-m.z;
  const side=dx*c-dz*s<0?-1:1, back=dx*s+dz*c < -.64*Math.hypot(dx,dz);
  const kick=key==='hindKick', short=kick?m.broke.tail:m.broke.head;
  const reach=short?.78:m.enr?1.13:1;
  const u=side*(kick?(back?1.04:2.36):1.12)*reach;
  const v=kick?(back?-2.57:-1.07)*reach:short?2.94:3.18*reach;
  return {side, back:kick&&back, short:!!short, rage:!!m.enr,
    x:m.x+scale*(c*u+s*v), z:m.z+scale*(c*v-s*u), r:scale*(short?1.67:2.28),
    // An angry boar digs in farther but takes longer to free its snout.
    wind:A.w*pace, rest:(A.r+(m.enr?.29:0)+(short?.2:0))*pace};
}

export function brambleChoice(m,target,scale) {
  const x=target.x-m.x,z=target.z-m.z;
  const front=x*Math.sin(m.yaw)+z*Math.cos(m.yaw);
  const k=front>.57*Math.hypot(x,z)?'tuskDig':'hindKick';
  const f=brambleMove(m,target,scale,k,1);
  const near=Math.hypot(target.x-f.x,target.z-f.z)<f.r;
  if(near && m.last!==k)return k;
  // Let a hunter stay behind a severed tail or circle after the kick:
  // turn on foot instead of instantly kicking again or slamming backwards.
  if(k==='hindKick')return null;
  if(m.last!=='stomp' && Math.hypot(x,z)<5.4*scale)return 'stomp';
  return near?k:null;
}
