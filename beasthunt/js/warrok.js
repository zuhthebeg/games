// Warrok draws a cross with the edge of its cleaver. It commits both
// strokes to the original bearing and range, never to a moving hunter.
export function warrokChoice(m,d,angle,s,now,stance) {
  const off=Math.abs(angle), broken=m.broke.arms;
  if(m.petFocus)return off<.95 && d<=(broken?3.65:6)*s ? (broken?'stomp':'bite') : null;
  if(d<16 && off<1.1 && m.hp<m.maxHp*stance.hp && !(m.stCd>now) && m.last!=='stance')return 'stance';
  if(off>1.02)return !broken && d<=5.65*s && m.last!=='sweep'?'sweep':null;
  if(broken && d<=3.65*s)return 'stomp';
  if(!broken && d<=7*s){
    if(d<3.55*s && m.last==='bite')return 'stomp';
    if(m.last==='bite' && !(m.crossUntil>now))return 'spit';
    if(m.last==='bite' && d<=5.65*s)return 'sweep';
    return 'bite';
  }
  if(off>.75)return null;
  if(!broken && d<=23 && !(m.crossUntil>now))return 'spit';
  if(d>=9 && d<24 && m.last!=='leap')return 'leap';
  if(d>=12 && d<34 && m.last!=='charge')return 'charge';
  return null;
}

function strip(m,yaw,start,width,length){
  return {x:m.x+start*Math.sin(yaw),z:m.z+start*Math.cos(yaw),yaw,width,length};
}

export function cleavePlan(sim,target,pace){
  const {m,def}=sim,s=def.scale,dx=target.x-m.x,dz=target.z-m.z;
  const yaw=Math.atan2(dx,dz),a=yaw-m.yaw,turn=Math.atan2(Math.sin(a),Math.cos(a));
  const cast=m.ak==='spit',spin=m.ak==='sweep',haft=m.ak==='stomp';
  const cross=!m.broke.arms && !m.petAt && (cast || (m.ak==='bite' && m.enr && !(m.crossUntil>sim.clock)));
  const d=Math.hypot(dx,dz);
  const wind=Math.max(cast?1.14:.87,(cast?1.31:spin?1.15:haft?.94:1.05)*pace*(m.enr?.92:1));
  // The grip and the outer third of the edge project along this line.
  const end=cast?d+2*s:(haft?3.96:spin?5.94:7.8)*s;
  const first=strip(m,yaw,(haft?.38:1.18)*s,(haft?2.62:spin?3.64:2.94)*s,end-(haft?.38:1.18)*s);
  const lines=[first];
  if(cross){
    const at=strip(m,yaw,d),half=5.2*s;
    lines.push(strip(at,yaw+Math.PI/2,-half,2.32*s,2*half));
  }
  return {wind,lines,turn,delay:cross?.82:0,rest:(spin?1.24:haft?1.02:1.16)*pace+(m.broke.arms?.32:0)};
}

export function inStroke(p,line){
  const x=p.x-line.x,z=p.z-line.z,s=Math.sin(line.yaw),c=Math.cos(line.yaw);
  const t=x*s+z*c;
  return t>=0 && t<=line.length && Math.abs(x*c-z*s)<=line.width*.5;
}

export function runCleave(sim){
  const m=sim.m,f=m.cleave,t=m.t-f.wind;
  const warn=(l,u)=>sim.showTele('rect',l.x,l.z,l.yaw,l.width,l.length,u);
  const l=f.lines[m.flag];
  if(l){
    const across=m.flag>0;
    if(t<(across?f.delay:0))return warn(l,across?t/f.delay:m.t/f.wind);
    sim.hideTele();
    // One hit ledger for both strokes. A roll through the first is
    // safe only if the hunter also clears the perpendicular cut.
    sim.hurtPlayers(p=>inStroke(p,l),across?12:m.atk.dmg,m.x,m.z,false,true);
    sim.sound(across?'wrSplit':m.ak==='sweep'?'wrHook':m.ak==='stomp'?'wrHaft':m.ak==='spit'?'wrRift':'wrChop');
    const count=Math.min(9,Math.ceil(l.length/1.35));
    for(let i=0;i<count;i++){
      const u=(i+.5)*l.length/count;
      sim.burst(across || m.ak==='spit'?'fire':m.ak==='stomp'?'dust':'spark',
        l.x+u*Math.sin(l.yaw),.16,l.z+u*Math.cos(l.yaw),2,3,.29);
    }
    const next=f.lines[++m.flag];
    if(next)warn(next,0);
  }
  if(t>=f.delay+f.rest){
    delete m.cleave;
    sim.finishMonAttack(m.ak);
  }
}
