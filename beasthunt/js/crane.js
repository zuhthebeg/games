// Ember Crane. The lifted foot, low wing and second spear all point
// to the same side. Commit the whole dance before the first contact.
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>sat(x)**2*(3-2*sat(x));
const clamp=(a,r)=>Math.max(-r,Math.min(r,a));

export function craneChoice(m,dist,ad,s,now){
  const a=Math.abs(ad),d=dist/s,last=m.last;
  if(m.petFocus)return d<3.35 && a<.55 && last!=='bite'?'bite':null;
  if(a>1.58){
    if(d<4.12 && last!=='sweep' && !m.broke.tail)return 'sweep';
    return null;
  }
  if(d<3.65){
    if((a>.72 || m.preen>=2) && last!=='stomp')return 'stomp';
    if(a>.96)return null;
    if(last!=='twinpeck' && !(m.billUntil>now) && (d>2.24 || last==='bite'))return 'twinpeck';
    return last==='bite'?'stomp':'bite';
  }
  if(a>1.06)return null;
  if(d<5.29 && last!=='twinpeck' && !(m.billUntil>now))return 'twinpeck';
  if(dist>8 && dist<29 && !(m.glideUntil>now) && last!=='charge')return 'charge';
  if(d<5.52 && last!=='stomp' && !m.broke.arms)return 'stomp';
  return null;
}

export function cranePlan(sim,p){
  const {m}=sim,k=m.ak,yaw=m.yaw,s=sim.def.scale;
  const x=p.x-m.x,z=p.z-m.z,delta=Math.atan2(x,z)-yaw;
  const a=Math.atan2(Math.sin(delta),Math.cos(delta));
  // On centre alternate feet. A hunter off axis can bait a specific foot.
  const side=Math.abs(a)<.074?-(m.perch||-1):Math.sign(a);
  if(!m.petAt){
    m.perch=side;
    // After a pair of bill attacks the crane must transfer weight.
    m.preen=k==='bite'||k==='twinpeck'?Math.min(2,(m.preen||0)+1):0;
  }
  const offset=k==='sweep'?2.62:k==='stomp'?.84:0;
  const turn=clamp(a-offset*side,1.13),aim=yaw+turn;
  const f={x:m.x,z:m.z,side,aim,yaw,turn,s,rage:!!(m.enr||m.phase),wind:.78,delay:0,rest:1.22,marks:[]};
  const mark=(dx,dz,r,at,cue,part)=>{
    const u=Math.sin(aim),v=Math.cos(aim);
    f.marks.push({x:m.x+s*(dx*v+dz*u),z:m.z+s*(dz*v-dx*u),r:r*s,at,cue,part});
  };
  if(k==='twinpeck'){
    f.wind=1.35;f.rest=1.36;f.delay=m.broke.head?0:.6;
    f.cross=f.rage && !m.broke.head?side*.64:0;
    m.billUntil=sim.clock+6.85;
  }else if(k==='bite'){
    mark(0,2.06,1.39,0,'ecSnap');
  }else if(k==='stomp'){
    // The toe plants at the root of a line of rising ash.
    f.wind=1.04;f.delay=m.broke.arms?0:.54;f.rest=1.36;
    mark(side*1.56,1.36,1.5,0,'ecClaw');
    if(!m.broke.arms){
      mark(side*2.84,2.54,1.22,.27,'ecAsh','arms');
      mark(side*4.14,3.65,1.25,.54,'ecBloom','arms');
    }
  }else if(k==='sweep'){
    f.wind=.94;f.delay=m.broke.arms?.19:.47;f.rest=1.32;
    mark(side*.52,-2.73,1.59,0,'ecTrain','tail');
    mark(side*2.03,-2.19,1.42,.19,null,'tail');
    if(!m.broke.arms){
      mark(side*2.92,-.85,1.29,.34,'ecFan','arms');
      mark(side*3.06,.67,1.23,.47,null,'arms');
    }
  }else if(k==='charge'){
    f.wind=1.22;f.rest=1.56;
    // Intersect the locked ray with the arena. A radial clamp can
    // move the endpoint off the painted lane on a grazing approach.
    const dot=m.x*Math.sin(aim)+m.z*Math.cos(aim);
    const rim=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-m.x*m.x-m.z*m.z))-dot;
    f.length=Math.max(0,Math.min(25,Math.hypot(x,z)+1.1*s,rim));
    f.flight=Math.max(.43,f.length/18);
    f.delay=f.flight+(m.broke.arms?0:.29);
    m.glideUntil=sim.clock+8;
    if(!m.broke.arms){
      // The skimming wing lights a single bank. Its mirror stays open.
      for(let j=0;j<3;j++)mark(side*2.06,Math.max(0,f.length/s-4.63+j*1.84),1.1,
        f.flight-.11+j*.2,j===0?'ecSkim':null,'arms');
    }
  }
  return f;
}

// The planted bill is a real punish target, not a second push collider.
export function craneReach(m){
  const f=m.cranePlan;
  if(!f)return 0;
  const t=m.t-f.wind,delay=m.broke.head && m.fired<2?0:f.delay;
  if(m.ak==='twinpeck'){
    const spike=u=>smooth(1+u/.29)*smooth(1-u/.28);
    return Math.max(delay?spike(t):0,smooth(1+(t-delay)/.28)*smooth(1-(t-delay-.46)/.72));
  }
  return m.ak==='bite'||f.flight?smooth(1+t/.34)*smooth(1-(t-f.delay-.26)/.8):0;
}

export function runCrane(sim,collide){
  const m=sim.m,f=m.cranePlan,k=m.ak,t=m.t-f.wind,s=f.s;
  const dmg=m.atk.dmg;
  if(!m.flag)m.yaw=f.yaw+f.turn*smooth(m.t/(f.wind*.7));
  if(t<0)return;
  if(k==='twinpeck'){
    if(m.broke.head && m.fired<2)f.delay=0;
    if(f.delay)m.yaw=f.aim+f.cross*smooth((t-.09)/.39);
    if(!m.fired || (f.delay && t>=f.delay && m.fired===1)){
      const second=++m.fired===2,u=Math.sin(m.yaw),v=Math.cos(m.yaw);
      sim.hurtPlayers(p=>{
        const x=p.x-m.x,z=p.z-m.z,d=x*u+z*v;
        return d>=0 && d<=5.3*s && Math.abs(x*v-z*u)<=1.2*s;
      },dmg,m.x,m.z,second);
      sim.sound(second?'ecPierce':'ecBill');
      for(const d of [2.48,3.78,5])sim.burst(d<3?'spark':'fire',m.x+u*d*s,.21,m.z+v*d*s,4,4,.32);
    }
  }else if(f.flight && m.flag!==2){
    if(!m.flag)sim.sound('ecRush');
    const u=Math.sin(f.aim),v=Math.cos(f.aim),d=f.length*sat(t/f.flight);
    m.x=f.x+d*u;m.z=f.z+d*v;
    if(!f.landed){
      if(collide())return;
      sim.hurtPlayers(p=>{
        const x=p.x-m.x,z=p.z-m.z,h=x*u+z*v;
        return h>=0 && h<=2.39*s && Math.abs(x*v-z*u)<=1.01*s;
      },dmg,m.x,m.z,true,true);
    }
    if(!f.landed && t>=f.flight){
      f.landed=true;sim.sound('ecBrake');sim.burst('dust',m.x,.19,m.z,8,5,.42);
    }
  }
  for(const q of f.marks){
    if(q.done || t<q.at)continue;
    q.done=true;
    if(m.broke[q.part])continue;
    if(q.cue)sim.sound(q.cue);
    sim.hurtPlayers(p=>Math.hypot(p.x-q.x,p.z-q.z)<q.r,dmg,q.x,q.z,!!m.atk.heavy,true);
    sim.burst(k==='sweep'?'feather':q.at?'fire':'spark',q.x,.25,q.z,6,4,.41);
  }
  m.flag=t>=f.delay?2:1;
  if(t>=f.delay+f.rest){
    delete m.cranePlan;
    sim.finishMonAttack(k);
  }
}
