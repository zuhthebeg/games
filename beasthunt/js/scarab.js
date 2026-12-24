// Cannon Scarab plants its digging feet on either side of the horn.
// Recoil or rage winds the horn for a second, delayed lift between them.
const clamp=x=>Math.max(0,Math.min(1,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
export function scarabChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad),{last,broke}=m;
  if(m.petFocus)return a<.46 && d<3.7 && last!=='bite'?'bite':null;
  if(a>2.46 && d<6 && !broke.tail && last!=='brood')return 'brood';
  if(a>.79)return a<2.13 && d<4.16 && !broke.arms && last!=='bite'?'bite':null;
  if(d>23)return null;
  if(d>4.35){
    if(last!=='brood' && (last==='charge' || !broke.tail && d>6))return 'brood';
    return 'charge';
  }
  if(!broke.arms && last!=='stomp' && (m.recoilReady || m.enr || a>.36))return 'stomp';
  if(last==='bite'){
    if(!broke.arms || d<3.47)return 'stomp';
    return broke.tail?'charge':'brood';
  }
  if(last==='stomp' && !broke.tail && d>3.5 && !m.enr)return 'brood';
  return 'bite';
}

export function scarabPlan(sim,p,rate){
  const {m}=sim,{x,z,yaw,ak:k,atk,broke}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw),side=a<0?-1:1;
  const hook=k==='bite' && Math.abs(a)>.79 && !broke.arms;
  const fork=k==='stomp' && !broke.arms;
  const lift=fork && !broke.head && !!(m.enr || m.recoilReady);
  // Aim one shovel at a hunter who is already off centre, not both.
  const offset=hook?1.36:fork && Math.abs(a)>.36?.53:0;
  const turn=k==='brood'?0:wrap(a-side*offset),aim=yaw+turn;
  const f={x,z,yaw,turn,aim,s,side,hook,fork,lift,wind:hook?1.09:.96,delay:.19,rest:1.42};
  if(k==='brood'){
    // Capture both hunters on the authority. Never pick a different second
    // target from a peer's local interpolated player list at discharge.
    f.targets=[{x:p.x,z:p.z}];
    const other=sim.players.find(q=>q!==p && q.state!=='dead' && q.state!=='down' && Math.hypot(q.x-p.x,q.z-p.z)>1);
    if(other)f.targets.push({x:other.x,z:other.z});
    f.axis=yaw+a;f.rage=!!m.enr;
    f.wind=atk.w*rate;f.delay=atk.a;f.rest=2.12+(f.rage?.6:0);
  }else if(k==='stomp'){
    f.wind=1.21;f.delay=lift?1.27:.19;f.rest=lift?1.84:1.63;
  }else if(k==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.max(1.4*s,Math.hypot(dx,dz)-2.74*s)));
    f.wind=1.26;f.delay=.24+f.run/(12*s);f.rest=1.74;
  }
  return f;
}

// Outer eggs straddle the shot axis. In a rage the last pair box in a
// retreat, leaving a route towards the beetle while it vents.
export function clutchPoint(f,i){
  if(f.targets[i])return f.targets[i];
  const j=i-f.targets.length,u=(j%2?-1:1)*f.side*(j<2?4.1:2.23)*f.s;
  const v=j<2?0:4.65*f.s,p=f.targets[0],sn=Math.sin(f.axis),cs=Math.cos(f.axis);
  return {x:p.x+u*cs+v*sn,z:p.z-u*sn+v*cs};
}

export function scarabLane(m,i){
  const f=m.scarabPlan;
  if(!f || m.state!=='atk' || m.ak==='brood' || i>2)return null;
  const {x,z,aim,s,side,wind,delay}=f,t=m.t-wind;
  if(t>=delay)return null;
  const sn=Math.sin(aim),cs=Math.cos(aim);
  const lane=(u,v,len,width,cue,yaw=aim,when=0)=>({
    x:x+s*(cs*u+sn*v),z:z+s*(cs*v-sn*u),yaw,len:s*len,width:s*width,cue,
    active:t>=when,charge:clamp(when?(t-.19)/(when-.19):m.t/wind)
  });
  if(f.fork){
    if(i===2)return f.lift && !m.broke.head?lane(0,1.13,3.84,2.51,'csLift',aim,1.08):null;
    if(m.broke.arms || t>=.19)return null;
    return lane(i?-2:2,.84,3.81,2.12,'csDig');
  }
  if(i)return null;
  if(m.ak==='charge'){
    const front=f.run/s*clamp(t/delay),back=Math.max(0,front-1.32);
    const q=lane(0,.38+back,f.run/s+3.34-back,m.broke.arms?2.59:3.86,'csRam');
    q.reach=(front+3.34-back)*s;
    return q;
  }
  if(f.hook)return m.broke.arms?null:lane(side*.73,.13,3.71,2.52,'csRake',aim+side*1.36);
  return m.ak==='bite'?lane(0,.88,m.broke.head?3.52:3.98,2.47,'csGore'):lane(0,.92,3.53,2.75,'csStump');
}

export function runScarab(sim,pillar){
  const {m}=sim,f=m.scarabPlan,k=m.ak,t=m.t-f.wind;
  const u=clamp(m.t/(f.wind*.56));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0){
    if(k==='brood'){
      if(!m.fired){sim.sound('csPrime');m.fired=1;}
      sim.newWind(k,m.t/f.wind,f.wind,1/60);
    }
    return;
  }
  if(k==='charge' && m.flag!==2){
    const d=f.run*clamp(t/f.delay);
    m.x=f.x+Math.sin(f.aim)*d;m.z=f.z+Math.cos(f.aim)*d;
    if(pillar())return;
  }
  if(k==='brood'){
    if(!m.flag)sim.broodFire();
  }else if(t<f.delay){
    for(let i=0;i<(f.fork?3:1);i++){
      const q=scarabLane(m,i);
      if(!q?.active)continue;
      const sn=Math.sin(q.yaw),cs=Math.cos(q.yaw);
      if(!(m.fired & (1<<i))){
        m.fired|=1<<i;
        if(i!==1)sim.sound(q.cue);
        const d=k==='charge'?0:q.len*.64;
        sim.burst(i===2?'fire':'spark',q.x+sn*d,.23,q.z+cs*d,6,4,.32);
      }
      sim.hurtPlayers(p=>{
        const dx=p.x-q.x,dz=p.z-q.z,d=dx*sn+dz*cs;
        return d>=0 && d<=(q.reach??q.len) && Math.abs(dx*cs-dz*sn)<=q.width/2;
      },m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
    }
  }
  m.flag=t<f.delay?1:2;
  if(t>=f.delay+f.rest){
    if(k==='brood')m.recoilReady=true;
    delete m.scarabPlan;
    sim.finishMonAttack(k);
  }
}
