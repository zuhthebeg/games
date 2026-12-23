// Forelegs pin the two branches of a snare. The joint is the hunter's
// original position; neither the silk nor a follow-up jump tracks movement.
export function weaverChoice(m,d,angle,s,now) {
  const off=Math.abs(angle),near=d<=3.64*s, hooks=!m.broke.arms;
  if(m.petFocus)return near && off<.72?'bite':null;
  const venom=!m.broke.tail && !(m.venomUntil>now) && m.last!=='pool';
  if(off>2.1)return venom && d<5*s?'pool':null;
  const silk=d<=26 && !(m.silkUntil>now) && m.last!=='web';
  if(silk && m.enr && hooks && off<.86 && d>=2.6*s && m.last==='bite')return 'web';
  if(hooks && d>=2.32*s && d<=4.55*s && m.last!=='stomp' && (off>.55 || m.last==='bite' || !near))return 'stomp';
  if(off>.9)return null;
  if(near && (m.last!=='bite' || !venom))return 'bite';
  if(near)return 'pool';
  // A short spring beats stringing a net across open mud. Save the
  // longer, forked cast for archers or a second approach after the leap.
  const pounce=hooks && d>=5*s && d<24 && m.last!=='hop' && !(m.jumpUntil>now);
  if(pounce && d<=9*s && !m.enr)return 'hop';
  if(silk)return 'web';
  if(venom && d<=23 && (m.last==='web' || d<7*s))return 'pool';
  if(pounce)return 'hop';
  if(d>=24 && d<33 && m.last!=='charge')return 'charge';
  return null;
}

export function snarePlan(sim,target,pace){
  const {m,def}=sim,k=m.ak,s=def.scale;
  const jaw=k==='bite',hook=k==='stomp',pool=k==='pool',web=k==='web';
  const p={x:target.x,z:target.z};
  sim.clampArena(p,sim.R-2);
  const dx=p.x-m.x,dz=p.z-m.z,d=Math.hypot(dx,dz);
  const yaw=Math.atan2(dx,dz),a=yaw-m.yaw;
  const turn=Math.atan2(Math.sin(a),Math.cos(a));
  const jump=k==='hop' || (web && m.enr && !m.broke.arms && d>=2.6*s && d<22);
  const wind=Math.max(jaw?.69:hook?.88:1.02,(jaw?.78:hook?1.04:pool?.94:web?1.25:1.15)*pace);
  const rest=(jump?1.38:jaw?.91:hook?1.16:1.03)*pace+(jaw && m.broke.head?.33:0);
  const f={wind,rest,yaw:m.yaw,turn:pool && Math.abs(turn)>2.1?0:turn,
    fromX:m.x,fromZ:m.z,x:p.x,z:p.z,flight:jump?.61:0,delay:web && jump?1.03:0};
  if(jaw || hook){
    const reach=(jaw?2.38:3.76)*s;
    f.x=m.x+Math.sin(yaw)*reach; f.z=m.z+Math.cos(yaw)*reach;
  }
  f.r=(jaw?(m.broke.head?1.29:1.52):hook?1.56:pool?2.34:2.76)*s;
  if(web){
    const width=1.68*s,start=Math.min(d,1.57*s);
    f.lines=[{x:m.x+start*Math.sin(yaw),z:m.z+start*Math.cos(yaw),yaw,width,length:d-start+width*.5}];
    if(!m.broke.arms)for(const side of [-1,1]){
      f.lines.push({x:f.x,z:f.z,yaw:yaw+side*.94,width,length:5.3*s});
    }
  }
  return f;
}

export function onSilk(p,lines){
  return lines.some(l=>{
    const x=p.x-l.x,z=p.z-l.z,s=Math.sin(l.yaw),c=Math.cos(l.yaw);
    const u=x*s+z*c;
    return u>=0 && u<=l.length && Math.abs(x*c-z*s)<=l.width/2;
  });
}

export function runSnare(sim){
  const {m}=sim,f=m.snarePlan,k=m.ak,t=m.t-f.wind;
  const warn=u=>sim.showTele('circle',f.x,f.z,0,f.r,f.r,u);
  const v=Math.min(1,m.t/(f.wind*.73));
  m.yaw=f.yaw+f.turn*v*v*(3-2*v);
  if(t<0 && k!=='hop'){
    if(!f.lines)warn(m.t/f.wind);
    return;
  }
  if(f.lines && !m.flag){
    sim.hurtPlayers(p=>onSilk(p,f.lines),m.atk.dmg,m.x,m.z,false,true);
    for(const p of sim.players)if(m.hitPlayers[p.id])p.snare=1.85;
    sim.sound('wvPluck');
    sim.burst('web',f.x,.58,f.z,9,4,.36);
    m.flag=1;
  }
  if(f.flight && m.flag<2){
    const u=Math.max(0,1+(t-f.delay)/f.flight);
    if(t<f.delay)warn(f.lines?t/f.delay:m.t/f.wind);
    if(u<=0)return;
    if(!m.air){m.air=1;sim.sound('wvSpring')}
    m.x=f.fromX+(f.x-f.fromX)*Math.min(1,u);
    m.z=f.fromZ+(f.z-f.fromZ)*Math.min(1,u);
    m.y=u<1?3.42*4*u*(1-u):0;
    if(u<1)return;
    delete m.air;
  }
  if((!f.lines || f.flight) && m.flag<2){
    sim.hideTele();
    if(k==='pool'){
      sim.zone({k:'pool',x:f.x,z:f.z,sx:m.x,sz:m.z,r:f.r,d:.49,life:3.3,dmg:m.atk.dmg,tick:0,fx:'poison'});
      sim.sound('wvSpill');
    }else{
      // A caught hunter is not hit again by the jump. Another hunter
      // approaching the knot can still be hit, once, on landing.
      sim.hurtPlayers(p=>Math.hypot(p.x-f.x,p.z-f.z)<f.r,f.lines?16:m.atk.dmg,
        f.fromX,f.fromZ,!!f.flight,true);
      sim.sound(f.flight?'wvDrop':k==='bite'?'wvFang':'wvHook');
      sim.burst(k==='bite'?'web':'loam',f.x,.23,f.z,8,4,.32);
    }
    m.flag=2;
  }
  if(t>=f.delay+f.rest){
    delete m.snarePlan;
    sim.finishMonAttack(k);
  }
}
