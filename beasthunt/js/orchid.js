// The bud tensions one sickle for a second cut. Aim, side and timing
// are locked on the authority. Severed parts can only remove danger.
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>sat(x)**2*(3-2*sat(x));
export function orchidChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad);
  if(m.petFocus)return d<4 && a<.5 && m.last!=='bite'?'bite':null;
  if(a>2.09)return d<=4.48 && !m.broke.tail && m.last!=='stomp'?'stomp':null;
  if(a>.63)return d<=4.67 && m.last!=='stomp'?'stomp':null;
  if(d>21)return null;
  if(d<=4.4){
    if(m.last==='bite')return 'stomp';
    if(m.last!=='stomp')return 'bite';
    if(!m.lastBloom && (!m.broke.head || !m.broke.arms))return 'shear';
    return 'charge';
  }
  if(d>15.8)return m.last==='charge'?null:'charge';
  if(m.last==='shear' || (m.broke.head && a<.1 && m.last!=='charge'))return 'charge';
  return 'shear';
}

export function orchidPlan(sim,p,rate){
  const {m}=sim,k=m.ak,s=sim.def.scale,{x,z,yaw}=m;
  const dx=p.x-x,dz=p.z-z,b=Math.atan2(dx,dz)-yaw;
  const a=Math.atan2(Math.sin(b),Math.cos(b)),d=Math.hypot(dx,dz)/s;
  const side=Math.abs(Math.sin(a))<.04?-(m.hookSide||1):Math.sign(a);
  const rear=k==='stomp' && Math.abs(a)>2.09;
  const delta=k==='shear'?0:rear?a-side*Math.PI:k==='stomp'?a-side*.73:
    k==='charge'?a-side*Math.atan2(1.34,Math.max(3,d)):a;
  const turn=Math.atan2(Math.sin(delta),Math.cos(delta)),aim=yaw+turn;
  const f={x,z,yaw,turn,aim,s,side,rear,wind:.93,delay:.16,rest:1.38};
  if(!m.petAt){
    m.hookSide=side;
    if(k==='charge'||k==='shear')m.lastBloom=k==='shear';
  }
  if(k==='shear'){
    f.wind=m.atk.w*rate;f.delay=m.atk.a;f.rest=m.atk.r;
    f.hook=!!m.enr && !m.broke.tail && !m.broke.arms;
  }else if(k==='stomp'){
    f.wind=1.17;f.rest=1.63;
  }else if(k==='charge'){
    // Stop short with the outer blade forward. No steering, including
    // against the wall: clip the straight run to the arena circle.
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.travel=Math.max(0,Math.min(edge,19,Math.max(.7,d-2.27)*s));
    f.wind=1.21;f.delay=.38+f.travel/18;f.rest=1.77;
  }
  return f;
}

// Oriented strips, shared by the floor warning, the live blade and damage.
// Re-use the armed flank's strip on the return, leaving the opposite one clear.
export function orchidLane(m,i){
  const f=m.orchidPlan;
  if(m.state!=='atk'||!f || i<0 || i>2)return null;
  const {s,side,aim,wind,delay}=f,t=m.t-wind,k=m.ak;
  const u=Math.sin(aim),v=Math.cos(aim);
  function strip(l,h,width,len,cue,at=0,cueTime=wind,duration=.16){
    if(t>=at+duration)return null;
    return {x:f.x+s*(l*v+h*u),z:f.z+s*(h*v-l*u),yaw:aim,width:width*s,len:len*s,
      active:t>=at,charge:sat(1+(t-at)/cueTime),cue};
  }
  if(k==='shear'){
    if(t<.22)return i===2?null:strip(i?3.4:-3.4,.64,m.broke.arms?2.08:3.92,15.6,'omSlice',0,wind,.22);
    if(i===2)return m.broke.head?null:strip(0,.64,3.2,m.broke.tail?6.4:15.6,'omThorn',.95,.73,.22);
    if(!f.hook||m.broke.arms||m.broke.tail||i!==(side>0?1:0))return null;
    return strip(side*3.6,.64,4.12,15.6,'omHook',.95,.73,.22);
  }
  if(i!==0)return null;
  if(k==='bite')return strip(0,1.08,m.broke.head?1.74:2.47,3.47,'omJaw');
  if(k==='stomp'){
    if(f.rear)return m.broke.tail?null:strip(0,-4.63,3.01,3.52,'omBud');
    return strip(side*2.04,.21,m.broke.arms?1.84:3.26,4.24,'omChop');
  }
  if(k==='charge'){
    const trail=f.travel/s,blade=sat(t/delay)*trail;
    return strip(side*1.53,1.03+blade,m.broke.arms?1.72:3.63,
      2.56+(t<0?trail:0),'omGlide',0,wind,delay);
  }
}

export function runOrchid(sim,pillar){
  const m=sim.m,k=m.ak,f=m.orchidPlan,t=m.t-f.wind;
  m.yaw=f.yaw+f.turn*smooth(m.t/(f.wind*.69));
  if(t<0)return;
  if(k==='charge' && m.flag!==2){
    const d=f.travel*sat(t/f.delay);
    m.x=f.x+d*Math.sin(f.aim);m.z=f.z+d*Math.cos(f.aim);
    if(pillar())return;
  }
  if(k==='shear' && t>=.22 && !(m.fired&8)){
    m.fired|=8;
    if(f.hook && !m.broke.arms && !m.broke.tail)sim.sound('omRatchet');
  }
  for(let i=0;i<3;i++){
    const q=orchidLane(m,i);
    if(!q?.active)continue;
    const bit=q.cue==='omHook'?16:1<<i;
    if(!(m.fired&bit)){
      m.fired|=bit;
      if(i!==1||bit===16)sim.sound(q.cue);
      const h=(f.rear?.69:.41)*Math.min(q.len,4*f.s);
      sim.burst(f.rear||k==='charge'?'water':i===2?'prism':'feather',
        q.x+h*Math.sin(q.yaw),.54,q.z+h*Math.cos(q.yaw),7,4,.36);
    }
    const c=Math.cos(q.yaw),n=Math.sin(q.yaw);
    sim.hurtPlayers(p=>{
      const x=p.x-q.x,z=p.z-q.z,l=x*n+z*c;
      return l>=0 && l<=q.len && Math.abs(x*c-z*n)<=q.width/2;
    },m.atk.dmg,q.x,q.z,!!m.atk.heavy,true);
  }
  m.flag=t>=f.delay?2:1;
  if(t>=f.delay+f.rest){
    delete m.orchidPlan;
    sim.finishMonAttack(k);
  }
}
