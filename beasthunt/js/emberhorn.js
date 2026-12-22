// The drake uses the membranes as bellows. Its wings clear two
// tracks in the ash before the horns focus a jet down the cold middle.
export const EMBER_MOVES={
  hornDrive:{w:.78,a:.26,r:.96,min:0,max:5.5,ang:.95,dmg:20,melee:1},
  ashFan:{w:.91,a:.36,r:1.14,min:0,max:6,ang:9,dmg:24,melee:1},
  fireTongs:{w:1.14,a:1.12,r:1.28,min:4,max:19,ang:.68,dmg:24}
};

export function emberChoice(m,dist,ad,s,clock){
  const front=Math.abs(ad)<.95, near=dist<=(front?5.5:6)*s;
  if(m.petFocus)return near?(front?'hornDrive':'ashFan'):null;
  if(near && !front){
    // The tail normally steers the downdraft behind the hip.
    if(m.last==='ashFan')return null;
    return 'ashFan';
  }
  if(dist>3.55*s && dist<=19 && Math.abs(ad)<.68 &&
     !(m.bellowsUntil>clock) && m.last!=='fireTongs' && (!near||m.last==='hornDrive'||m.enr))return 'fireTongs';
  if(!near)return null;
  if(!m.broke.tail && m.last==='hornDrive' && (Math.abs(ad)>.46 || dist>3.2*s))return 'ashFan';
  return 'hornDrive';
}

export function emberPlan(m,target,s,k,pace){
  const dx=target.x-m.x,dz=target.z-m.z;
  const yaw=dx||dz?Math.atan2(dx,dz):m.yaw;
  const angle=Math.atan2(Math.sin(yaw-m.yaw),Math.cos(yaw-m.yaw));
  const side=angle<0?-1:1, a=EMBER_MOVES[k], twin=k==='fireTongs';
  const line=(offset,start,width,length)=>({
    x:m.x+Math.sin(yaw)*start+Math.cos(yaw)*offset,
    z:m.z+Math.cos(yaw)*start-Math.sin(yaw)*offset,yaw,width,length
  });
  const gap=1.64, width=m.enr?3.95:3.12;
  const rail=sign=>line(sign*(gap+width/2),2.6*s,width,17);
  const first=twin?[rail(-1),rail(1)]:k==='ashFan'?
    [line(0,.32*s,(m.broke.tail?1.96:3.38)*s,5.78*s)]:
    [line(0,.46*s,(m.broke.head?1.86:2.62)*s,5.1*s)];
  const last=twin&&!m.broke.head?line(0,2.6*s,2*gap,17):null;
  return {angle,side,first,last,wind:a.w*pace,delay:.87*pace,
    rest:(a.r+(m.broke.head?.24:0)+(twin&&m.enr?.32:0))*pace};
}

export function inEmberLine(p,l){
  const x=p.x-l.x,z=p.z-l.z,c=Math.cos(l.yaw),s=Math.sin(l.yaw);
  const along=x*s+z*c;
  return along>=0 && along<=l.length && Math.abs(x*c-z*s)<=l.width/2;
}

export function runEmber(sim){
  const m=sim.m,f=m.emberPlan,k=m.ak,a=m.atk;
  const warn=(l,u,kind='rect')=>sim.showTele(kind,l.x,l.z,l.yaw,l.width,l.length,u);
  const burn=(lines,sound)=>{
    sim.hideTele();
    // Two tells, at most one wound per hunter. No tracking after the first breath.
    sim.hurtPlayers(p=>lines.some(l=>inEmberLine(p,l)),a.dmg,m.x,m.z,false,true);
    sim.sound(sound);
    for(const l of lines){
      const n=Math.ceil(l.length/2);
      for(let i=0;i<n;i++){
        const d=l.length*(i+.5)/n;
        sim.burst(k==='hornDrive'?'spark':'fire',l.x+Math.sin(l.yaw)*d,.24,l.z+Math.cos(l.yaw)*d,3,3.6,.33);
      }
    }
  };
  if(m.t<f.wind){
    warn(f.first[0],m.t/f.wind);
    if(f.first[1])warn(f.first[1],m.t/f.wind,'emberRight');
    return;
  }
  if(!m.flag){
    m.flag=1;
    burn(f.first,k==='hornDrive'?'hornDrive':'ashFan');
  }
  if(f.last && m.flag===1){
    if(m.t<f.wind+f.delay)return warn(f.last,(m.t-f.wind)/f.delay);
    m.flag=2;
    burn([f.last],'fireTongs');
  }
  if(m.t>=f.wind+a.a+f.rest){
    delete m.emberPlan;
    sim.finishMonAttack(k);
  }
}
