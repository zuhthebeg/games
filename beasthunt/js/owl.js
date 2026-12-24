// The two snow shelves that offered cover in the blizzard fold inward.
// Only their moving edges hurt. Cross one and the ground behind it is safe.
const unit=x=>Math.min(1,Math.max(0,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
export function owlChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad),{last,broke}=m;
  if(m.petFocus)return null;
  if(a>2.38)return !broke.tail && last!=='stomp' && d<5?'stomp':null;
  if(a>.86)return a<2.24 && !broke.arms && last!=='stomp' && d<5.6?'stomp':null;
  if(d>21)return null;
  // With the shelves gone, it takes three completed strokes to gather
  // snow again. Crowding the beak draws the keel while the fan refills.
  if(broke.arms && d<5.1 && a<.57 && last==='bite' && (m.snowDebt || broke.tail))return 'stomp';
  if(!broke.arms && (m.shelved || m.enr) && last!=='stomp' && d<7.6)return 'stomp';
  if(a>.57)return null;
  if(a<.32 && d<11.75 && last!=='eaves' && (d>5.1 || last==='bite' && !broke.tail))return 'eaves';
  if(d>5.1)return last!=='charge' && a<.44?'charge':null;
  return last==='bite'?'stomp':'bite';
}

export function owlPlan(sim,p){
  const {m}=sim,{x,z,yaw,ak}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw);
  const side=a<0?-1:1,slam=ak==='stomp';
  const rear=slam && Math.abs(a)>2.38,wing=slam && !rear && Math.abs(a)>.86;
  const turn=wrap(a-(rear?Math.PI:wing?side*Math.PI/2:0));
  const close=slam && !rear && !wing && !m.broke.arms && !!(m.shelved || m.enr);
  const f={x,z,s,yaw,side,turn,aim:yaw+turn,rear,wing,close,wind:.96,delay:.2,rest:1.38};
  if(slam){
    f.wind=close?1.38:1.1;f.delay=close?1.36:.23;f.rest=close?2.1:1.6;
  }else if(ak==='charge'){
    const dot=x*Math.sin(f.aim)+z*Math.cos(f.aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.hypot(dx,dz)-2.68*s));
    f.travel=.2+f.run/(12*s);
    f.wind=1.28;f.delay=f.travel+.09;f.rest=1.76;
  }
  return f;
}

// Local rectangles for both the floor overlay and hunter contacts.
export function owlField(m){
  const f=m.owlPlan;
  if(!f || m.state!=='atk')return null;
  const {x,z,s,aim,side,rear,wing,close,wind,delay}=f,t=m.t-wind;
  if(t>=delay || rear && m.broke.tail || (wing || close) && m.broke.arms)return null;
  const q={x,z,yaw:aim,scale:s,hot:t>=0,charge:unit(1+t/wind),shelter:[],beat:0,local:true};
  if(close){
    // Owners slew the warning clock for network jitter. Advance the
    // contact in fixed ticks, never by a fractional remainder of windup.
    const tick=Math.max(0,Math.floor(t*60+1e-7));
    const u=unit(tick/74),outer=6.4-5.84*u,inner=Math.max(0,outer-1.12);
    return {...q,close,progress:u,lanes:[[-outer,-inner],[inner,outer]],back:-.85,front:7.75};
  }
  if(rear)return {...q,lanes:[[-1.54,1.54]],back:-5.12,front:-1.02};
  if(wing)return {...q,lanes:[side>0?[.84,5.72]:[-5.72,-.84]],back:-1.38,front:1.65};
  if(m.ak==='charge'){
    const d=f.run/s*unit(t/f.travel),w=m.broke.arms?1:1.53;
    return {...q,lanes:[[-w,w]],back:d-.45,front:t<0?f.run/s+3.18:d+3.18};
  }
  const w=m.ak==='bite'?1.03:m.broke.head?1.4:2.19;
  return {...q,lanes:[[-w,w]],back:.48,front:5.21};
}

export function runOwl(sim,pillar){
  const {m}=sim,f=m.owlPlan,k=m.ak,t=m.t-f.wind;
  const u=unit(m.t/(.56*f.wind));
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
    if(t>=f.delay+f.rest){
      if(m.snowDebt>0)m.snowDebt--;
      delete m.owlPlan;
      sim.finishMonAttack(k);
    }
    return;
  }
  const q=owlField(m);
  if(!q)return;
  const beat=f.close && q.lanes[1][0]===0?2:1;
  if(m.fired<beat){
    m.fired=beat;
    sim.sound(f.close?(beat===1?'owFold':'owClap'):f.rear?'owFan':f.wing?'owWing':k==='charge'?'owSail':k==='bite'?'owBeak':'owHeel');
    for(const [l,r] of q.lanes){
      const a=(l+r)*.5*f.s,b=(q.back+q.front)*.5*f.s;
      sim.burst(f.wing || f.rear?'feather':'ice',f.x+cs*a+sn*b,.24,f.z-sn*a+cs*b,4,4,.31);
    }
  }
  sim.hurtPlayers(p=>{
    const dx=p.x-f.x,dz=p.z-f.z,l=(dx*cs-dz*sn)/f.s,v=(dx*sn+dz*cs)/f.s;
    return v>=q.back && v<=q.front && q.lanes.some(([a,b])=>l>=a && l<=b);
  },m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
}
