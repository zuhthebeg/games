// Bell Hare: the ears aim the three notes, the pendulum answers on
// alternating sides. A broken instrument silences even a pending note.
const sat=x=>Math.max(0,Math.min(1,x));
const ease=x=>sat(x)**2*(3-2*sat(x));
export function bellChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad);
  if(m.petFocus)return d<3.9 && a<.55 && m.last!=='bite'?'bite':null;
  if(a>1.21)return d<4.96 && m.last!=='stomp'?'stomp':null;
  if(d<=4.45){
    if(a>.68 && m.last!=='stomp')return 'stomp';
    // Punish a stationary guard with the opposite foot. If the hunter
    // stays underneath after that, reset the spacing instead of looping.
    if(m.last==='bite')return 'stomp';
    if(m.last==='stomp')return m.lastToll || (m.broke.head && (!m.enr || m.broke.tail))?'charge':'chime';
    return 'bite';
  }
  if(a>.96 || d>22)return null;
  if(d<=16.36 && m.last!=='chime' && !(m.broke.head && d<6.1))return 'chime';
  return 'charge';
}

export function bellPlan(sim,p,rate){
  const {m}=sim,k=m.ak,s=sim.def.scale,x=m.x,z=m.z,yaw=m.yaw;
  const dx=p.x-x,dz=p.z-z,b=Math.atan2(dx,dz)-yaw;
  const a=Math.atan2(Math.sin(b),Math.cos(b));
  const side=Math.abs(Math.sin(a))<.045?-(m.pendulum||1):Math.sign(a);
  const rear=k==='stomp' && Math.abs(a)>1.21;
  const delta=rear?a-side*2.51:k==='stomp'?a-side*.47:a;
  const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
  const aim=yaw+turn,u=Math.sin(aim),v=Math.cos(aim);
  const f={s,x,z,yaw,turn,aim,side,rear,wind:.95,delay:.12,rest:1.34,marks:[]};
  if(!m.petAt){
    m.pendulum=side;
    if(k==='chime'||k==='charge')m.lastToll=k==='chime';
  }
  const point=(l,h)=>({x:x+s*(l*v+h*u),z:z+s*(h*v-l*u)});
  function mark(l,h,r,at,cue,echo=false){
    f.marks.push({...point(l,h),r:r*s,at,cue,echo});
  }
  if(k==='chime'){
    f.wind=m.atk.w*rate;f.delay=1.45;f.rest=1.6;
    for(let i=0;i<3;i++)mark(0,13.6-5.1*i,2.93,.6*i,['bhFar','bhMid','bhNear'][i]);
    if(m.enr && !m.broke.tail){
      mark(4.36*side,8.5,2.15,.6,'bhEcho',true);
      mark(-4.36*side,3.4,2.15,1.2,'bhEcho',true);
    }
  }else if(k==='stomp'){
    f.wind=1.16;f.rest=1.59;
    if(rear)mark(side*1.68,-2.54,1.91,0,'bhKick');
    else mark(side*1.43,2.28,2.17,0,'bhPaw');
  }else if(k==='bite'){
    mark(0,2.74,1.35,0,'bhNip');
  }else if(k==='charge'){
    // Two separate landings, no contact in the air or between the prints.
    // Clip the root, not the warning, so wall-side landings still line up.
    const d=Math.min(21/s,Math.hypot(dx,dz)/s);
    f.wind=1.08;f.rest=1.76;
    const hop=(l,h,at,cue)=>{
      const q=point(l,h),r=Math.max(1,Math.hypot(q.x,q.z)/(sim.R-2));
      q.x/=r;q.z/=r;
      f.marks.push({x:q.x+1.02*s*u,z:q.z+1.02*s*v,r:2.21*s,at,cue,root:q});
    };
    if(d<5)hop(side*3.72,-2.8,.54,'bhSkip');
    else hop(side*Math.min(d*.29,3.3),d*.46,.54,'bhSkip');
    hop(0,Math.max(.1,d-1.97),1.32,'bhPlant');
    f.delay=1.44;
  }
  return f;
}

// This is also the renderer's sole source of disc positions and timing.
export function bellDisc(m,i){
  const f=m.bellPlan,q=f?.marks[i];
  if(m.state!=='atk'||!q)return null;
  const t=m.t-f.wind-q.at, toll=m.ak==='chime';
  if(t>=(toll?.25:.12) || (toll && (m.broke.head && q.at===1.2 || q.echo && m.broke.tail)))return null;
  const small=m.broke.arms && (toll || m.ak==='stomp' && !f.rear || m.ak==='charge');
  return {x:q.x,z:q.z,r:q.r*(small?2.05/2.93:1),active:t>=0,echo:q.echo,
    charge:sat(1+t/f.wind)};
}

export function runBell(sim,pillar){
  const m=sim.m,k=m.ak,f=m.bellPlan,t=m.t-f.wind;
  m.yaw=f.yaw+f.turn*ease(m.t/(f.wind*.73));
  if(t<0)return;
  if(k==='charge' && m.flag!==2){
    const j=t<.72?0:1,a=j?f.marks[0].root:f,b=f.marks[j].root;
    const h=sat((t-(j?.72:0))/(j?.60:.54));
    if(!(m.fired & (8<<j))){m.fired|=8<<j;sim.sound('bhSpring');}
    m.x=a.x+(b.x-a.x)*h;m.z=a.z+(b.z-a.z)*h;
    m.y=4*h*(1-h)*(j?2.18:1.72)*f.s;
    if(h<1)m.air=true;
    else{delete m.air;if(pillar())return;}
  }
  for(let i=0;i<f.marks.length;i++){
    const q=bellDisc(m,i);
    if(!q?.active)continue;
    if(!(m.fired & (1<<i))){
      m.fired|=1<<i;
      sim.sound(f.marks[i].cue);
      sim.burst(q.echo?'spark':'sand',q.x,.16,q.z,q.echo?6:11,5,.39);
    }
    sim.hurtPlayers(p=>Math.hypot(p.x-q.x,p.z-q.z)<=q.r,m.atk.dmg,q.x,q.z,!!m.atk.heavy,true);
  }
  m.flag=t>=f.delay?2:1;
  if(t>=f.delay+f.rest){
    delete m.bellPlan;
    sim.finishMonAttack(k);
  }
}
