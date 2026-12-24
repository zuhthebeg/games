// A charged hood works like the hand of a sundial. The lit edge
// crosses the fan once. Under the hood, the coil is always in shade.
const unit=x=>Math.min(1,Math.max(0,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
export function cobraChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad),{last,broke}=m;
  if(m.petFocus)return null;
  if(a>2.4)return !broke.tail && last!=='stomp' && d<5.8?'stomp':null;
  if(a>.86)return a<2.19 && !broke.arms && last!=='stomp' && d<5.3?'stomp':null;
  if(d>21)return null;
  if(!broke.arms && last!=='stomp' && (m.gilded || m.enr) && d<8.7)return 'stomp';
  if(a>.54)return null;
  if(last!=='sundial' && a<.31 && d<12.14 && (d>5.15 || last==='stomp' && d>4.2 || last==='bite' && !broke.arms))return 'sundial';
  if(d>5.15)return last!=='charge' && a<.38?'charge':null;
  return last==='bite'?'stomp':'bite';
}

export function cobraPlan(sim,p){
  const {m}=sim,{x,z,yaw,ak}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw);
  const side=a<0?-1:1,slam=ak==='stomp';
  const rear=slam && Math.abs(a)>2.4,hood=slam && !rear && Math.abs(a)>.86;
  const turn=wrap(a-(rear?Math.PI:hood?side*1.57:0));
  const sweep=slam && !rear && !hood && !m.broke.arms && !!(m.gilded || m.enr);
  const f={x,z,s,yaw,side,turn,aim:yaw+turn,rear,hood,sweep,wind:1,delay:.22,rest:1.37};
  if(slam){
    f.wind=sweep?1.39:1.12;f.delay=sweep?1.44:.24;f.rest=sweep?2.04:1.58;
  }else if(ak==='charge'){
    const dot=x*Math.sin(f.aim)+z*Math.cos(f.aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.hypot(dx,dz)-2.84*s));
    f.travel=.22+f.run/(12*s);
    f.wind=1.24;f.delay=f.travel+.09;f.rest=1.74;
  }
  return f;
}

// Visible warning, active ray and collision all use the same local frame.
// Travelling attacks keep the unspent distance visible but never hit it early.
export function cobraField(m){
  const f=m.cobraPlan;
  if(!f || m.state!=='atk')return null;
  const {x,z,s,aim,side,rear,hood,sweep,wind,delay}=f,t=m.t-wind;
  if(t>=delay || rear && m.broke.tail || (hood || sweep) && m.broke.arms)return null;
  const q={x,z,yaw:aim,scale:s,hot:t>=0,charge:unit(1+t/wind),axes:[0],inner:0};
  if(sweep){
    const angle=side*1.18*(1-2*unit(t/delay));
    return {...q,inner:2.86,radius:8.8,axes:[angle],half:.19,sweep:true,side};
  }
  if(rear)return {...q,axes:[Math.PI],radius:5.86,half:.66};
  if(hood)return {...q,axes:[side*1.57],radius:5.38,half:.56};
  if(m.ak==='charge'){
    const d=f.run/s*unit(t/f.travel);
    return {...q,width:m.broke.arms?1.08:1.64,inner:d-.48,front:d+3.27,radius:f.run/s+3.27};
  }
  return {...q,radius:5.24,half:m.ak==='bite'?.37:m.broke.head?.45:.81};
}

export function runCobra(sim,pillar){
  const {m}=sim,f=m.cobraPlan,k=m.ak,t=m.t-f.wind;
  const u=unit(m.t/(.54*f.wind));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  const sn=Math.sin(f.aim),cs=Math.cos(f.aim);
  if(k==='charge' && m.flag!==2){
    const d=f.run*unit(t/f.travel);
    m.x=f.x+sn*d;m.z=f.z+cs*d;
    if(pillar())return;
  }
  m.flag=t<f.delay?1:2;
  if(m.flag===2){
    if(t>=f.delay+f.rest){delete m.cobraPlan;sim.finishMonAttack(k)}
    return;
  }
  const q=cobraField(m);
  if(!q)return;
  const beat=q.sweep?1+Math.floor(3*t/f.delay):1;
  if(m.fired<beat){
    m.fired=beat;
    sim.sound(q.sweep?['scRise','scZenith','scFade'][beat-1]:f.rear?'scRattle':f.hood?'scHood':k==='charge'?'scGlide':k==='bite'?'scFang':'scSlam');
    const angle=q.axes[0]+f.aim,r=(q.sweep?6:3.1)*f.s;
    sim.burst(q.sweep || f.hood?'spark':'sand',f.x+Math.sin(angle)*r,.25,f.z+Math.cos(angle)*r,5,4,.31);
  }
  sim.hurtPlayers(p=>{
    const dx=p.x-f.x,dz=p.z-f.z,l=(dx*cs-dz*sn)/f.s,v=(dx*sn+dz*cs)/f.s;
    if(q.width)return Math.abs(l)<=q.width && v>=q.inner && v<=q.front;
    const r=Math.hypot(l,v),axis=q.axes[0];
    return r>=q.inner && r<=q.radius && l*Math.sin(axis)+v*Math.cos(axis)>=r*Math.cos(q.half);
  },m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
}
