// A returned filament winds around ONE hook. On the next attack it
// unwinds from that paw, leaving the short reach under its snout clear.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sat=x=>Math.max(0,Math.min(1,x));
export function eaterChoice(m,dist,ad,scale){
  const d=dist/scale,a=Math.abs(ad),{last,broke}=m;
  if(m.petFocus || d>21)return null;
  if(a>2.4)return !broke.tail && d<5.36 && last!=='stomp'?'stomp':null;
  if(a>.87)return !broke.arms && d<4.95 && a<2.22 && last!=='stomp'?'stomp':null;
  if(a>.51)return null;
  if(d>4.25 && d<=10.5 && !broke.arms && last!=='stomp' && (m.woundSide || m.enr))return 'stomp';
  if(d>12.5)return last!=='charge'?'charge':null;
  // No cast aimed past a stationary hunter as the beast turns.
  if(d>5.05 || last==='stomp' && d>2.1){
    if(last!=='resin')return Math.sin(a)*d<(broke.head?.82:1.84)?'resin':null;
    if(d>5.05)return 'charge';
  }
  return last==='bite'?'stomp':'bite';
}

export function eaterPlan(sim,p){
  const {m}=sim,{x,z,ak,yaw}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz),a=wrap(Math.atan2(dx,dz)-yaw);
  const dig=ak==='stomp',rear=dig && Math.abs(a)>2.4;
  const hook=dig && !rear && Math.abs(a)>.87;
  const sweep=dig && !rear && !hook && d>4.25*s && d<=10.5*s && !m.broke.arms && !!(m.woundSide || m.enr);
  const side=sweep && m.woundSide || (a<0?-1:1);
  const turn=wrap(a-(rear?Math.PI:hook?side*Math.PI/2:0));
  const f={x,z,yaw,s,turn,aim:yaw+turn,side,hook,rear,sweep,wind:.95,delay:.2,rest:1.35};
  if(sweep){
    f.wind=1.4;f.delay=1.2;f.rest=2.15;
  }else if(dig){
    f.wind=1.12;f.delay=.25;f.rest=1.66;
  }else if(ak==='charge'){
    const dot=x*Math.sin(f.aim)+z*Math.cos(f.aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,d-2.94*s));
    f.travel=.18+f.run/(12*s);
    f.wind=1.3;f.delay=f.travel+.11;f.rest=1.72;
  }
  return f;
}

export const sweepSpan=1.18;
export function sweepAngle(side,t){
  // All peers advance by the same integer steps even when the end
  // of a compressed telegraph lands a fraction of a tick off-grid.
  return side*sweepSpan*(1-2*sat(Math.floor(60*t+1e-7)/68));
}

// Use the same 24-segment ribbon as the long cast. No second damage
// geometry: only the origin, axis, width and distance limits vary.
export function eaterField(m){
  const f=m.eaterPlan;
  if(!f || m.state!=='atk')return null;
  const {x,z,s,wind,delay,aim,side,hook,rear,sweep}=f,t=m.t-wind;
  if(t>=delay || rear && m.broke.tail || (sweep || hook) && m.broke.arms)return null;
  let yaw=aim,back=.52,front=5.19,half=m.ak==='bite'?(m.broke.arms?.83:1.26):1.92;
  if(sweep){
    yaw+=sweepAngle(side,t);
    back=4.2;front=10.68;half=.74;
  }else if(hook || rear){
    yaw+=rear?Math.PI:side*Math.PI/2;
    back=.92;front=rear?5.42:5.04;half=rear?1.51:1.24;
  }else if(m.ak==='charge'){
    const z=f.run/s*sat(t/f.travel);
    back=z-.38;front=(t<0?f.run/s:z)+3.48;half=m.broke.head?.92:1.49;
  }
  return {x,z,scale:s,yaw,span:sweepSpan,back,front,step:(front-back)/24,half,side,sweep,
    rows:straight,hot:t>=0,charge:sat(m.t/wind),beat:0};
}
const straight=Object.freeze(Array(25).fill(0));

export function runEater(sim,pillar){
  const {m}=sim,f=m.eaterPlan,t=m.t-f.wind;
  const u=sat(m.t/(.54*f.wind));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  if(m.ak==='charge' && m.flag!==2){
    const d=f.run*sat(t/f.travel);
    m.x=f.x+Math.sin(f.aim)*d;m.z=f.z+Math.cos(f.aim)*d;
    if(pillar())return;
  }
  m.flag=t<f.delay?1:2;
  if(m.flag===2){
    if(t>=f.delay+f.rest){
      delete m.eaterPlan;
      sim.finishMonAttack(m.ak);
    }
    return;
  }
  const q=eaterField(m);
  if(!q)return;
  const sn=Math.sin(q.yaw),cs=Math.cos(q.yaw);
  const beat=f.sweep && t>=34/60?2:1;
  if(m.fired<beat){
    m.fired=beat;
    sim.sound(f.sweep?(beat===1?'aeUnwind':'aeZip'):f.rear?'aeBrush':f.hook?'aeHook':
      m.ak==='bite'?'aeRake':m.ak==='charge'?'aeRoot':'aeDig');
    const d=f.s*(q.back+q.front)*.5;
    sim.burst(f.sweep?'copal':f.rear?'bark':'dust',f.x+sn*d,.24,f.z+cs*d,4,4,.33);
  }
  sim.hurtPlayers(p=>{
    const dx=(p.x-f.x)/f.s,dz=(p.z-f.z)/f.s,v=sn*dx+cs*dz;
    return v>=q.back && v<=q.front && Math.abs(cs*dx-sn*dz)<=q.half;
  },m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
}
