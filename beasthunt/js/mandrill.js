// Spore Mandrill: two hands shake spores IN, a lone loaded bracket
// sheds them OUT. The hunter can reclaim the fist between the beats.
const clamp=x=>Math.max(0,Math.min(1,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
export function mandrillChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad),{last,broke}=m;
  if(m.petFocus)return a<.47 && d<4 && last!=='bite' && !m.bloom?'bite':null;
  if(a>2.29)return !broke.tail && d<=5.1 && last!=='stomp'?'stomp':null;
  if(a>1.78 || d>21)return null;
  if(d>5.05){
    if(a>.55)return null;
    if(d<=9.95 && last!=='drum' && a<.38)return 'drum';
    return last==='charge'?null:'charge';
  }
  if(!broke.arms && last!=='stomp' && (a>.49 || m.bloom || m.enr))return 'stomp';
  if(a>.66)return null;
  if(last==='bite' && !broke.arms && d<3.8)return 'stomp';
  if(a<.36 && last!=='drum' && (d>4.25 || last==='stomp' || last==='bite'))return 'drum';
  return broke.head && d>4.24?null:'bite';
}

export function mandrillPlan(sim,target){
  const {m}=sim,{x,z,yaw,ak}=m,s=sim.def.scale;
  const dx=target.x-x,dz=target.z-z,a=wrap(Math.atan2(dx,dz)-yaw);
  const side=a<0?-1:1,rear=ak==='stomp' && Math.abs(a)>2.29;
  const turn=wrap(a-(rear?Math.PI:ak==='stomp'?side*Math.atan2(2.78,2.06):0));
  const aim=yaw+turn;
  const f={x,z,s,aim,yaw,turn,side,rear,wind:1,delay:.2,rest:1.43};
  if(ak==='stomp'){
    f.echo=!rear && !m.broke.arms && !!(m.enr || m.bloom);
    f.wind=rear?1.13:1.26;
    f.delay=f.echo?1.21:.24;
    f.rest=f.echo?1.92:1.54;
  }else if(ak==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.hypot(dx,dz)-3.45*s));
    // Hold at full reach for the last few ticks. Otherwise the final
    // active tick can be up to one stride short of the painted edge.
    f.travel=.22+f.run/(11*s);
    f.wind=1.29;f.delay=f.travel+.08;f.rest=1.75;
  }
  return f;
}

export function mandrillLane(m,i){
  const f=m.mandrillPlan;
  if(i || !f || m.state!=='atk' || m.ak==='stomp')return null;
  const {x,z,s,aim,wind,delay,run}=f,t=m.t-wind;
  if(t>=delay)return null;
  const rush=m.ak==='charge',d=rush?run*clamp(t/f.travel):0;
  const offset=rush?Math.max(.45*s,d-1.24*s):s;
  const reach=rush?3.48:m.broke.head?4.24:5.06;
  return {x:x+Math.sin(aim)*offset,z:z+Math.cos(aim)*offset,yaw:aim,
    len:(run||0)+reach*s-offset,reach:d+reach*s-offset,width:(rush?m.broke.arms?2.85:4.27:2.5)*s,
    charge:clamp(m.t/wind),active:t>=0};
}

export function bracketDrum(m){
  const f=m.mandrillPlan;
  if(!f || m.state!=='atk' || m.ak!=='stomp')return null;
  const {x,z,s,aim,side,rear,wind,delay,echo}=f,t=m.t-wind;
  if(t>=delay || (rear?m.broke.tail:m.broke.arms))return null;
  const outer=echo && t>=.24,age=outer?t-.96:t;
  const u=rear?0:side*2.78,v=rear?-3.18:2.06,sn=s*Math.sin(aim),cs=s*Math.cos(aim);
  const r={x:x+cs*u+sn*v,z:z+cs*v-sn*u,lo:outer?2.07*s:0,
    hi:(outer?m.broke.head?3.2:4.46:rear?2:2.07)*s};
  return {rings:[r],outer,loaded:echo,hot:age>=0,charge:clamp(1+age/(outer?.72:wind))};
}

export function runMandrill(sim,pillar){
  const {m}=sim,f=m.mandrillPlan,t=m.t-f.wind,k=m.ak;
  const u=clamp(m.t/(.53*f.wind));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  if(k==='charge' && m.flag!==2){
    const d=f.run*clamp(t/f.travel);
    m.x=f.x+Math.sin(f.aim)*d;m.z=f.z+Math.cos(f.aim)*d;
    if(pillar())return;
  }
  m.flag=t<f.delay?1:2;
  if(m.flag===1){
    const ring=bracketDrum(m),lane=mandrillLane(m,0);
    if(!ring?.hot && !lane)return;
    const r=ring?.rings[0],beat=ring?.outer?2:1;
    if(m.fired<beat){
      m.fired=beat;
      sim.sound(r?f.rear?'smFern':beat===2?'smBloom':'smFist':k==='charge'?'smRush':'smBite');
      if(beat===2){
        for(let i=0;i<6;i++)sim.burst('poison',r.x+r.lo*Math.sin(i*Math.PI/3),.23,r.z+r.lo*Math.cos(i*Math.PI/3),2,3,.27);
      }else sim.burst(r?'poison':'dust',r?r.x:m.x+Math.sin(f.aim)*3*f.s,.23,r?r.z:m.z+Math.cos(f.aim)*3*f.s,6,4,.32);
    }
    sim.hurtPlayers(p=>{
      if(r){
        const d=Math.hypot(p.x-r.x,p.z-r.z);
        return d>=r.lo && d<=r.hi;
      }
      const dx=p.x-lane.x,dz=p.z-lane.z,sn=Math.sin(f.aim),cs=Math.cos(f.aim),d=dx*sn+dz*cs;
      return d>=0 && d<=lane.reach && Math.abs(dx*cs-dz*sn)<=lane.width/2;
    },m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
  }else if(t>=f.delay+f.rest){
    delete m.mandrillPlan;
    sim.finishMonAttack(k);
  }
}
