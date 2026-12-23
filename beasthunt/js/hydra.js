// Magma Hydra: the two outer throats draw from the same furnace.
// Commit each neck separately, but never combo a downed hunter.
export const FAN={len:12,inner:3.65,half:.33,spread:Math.PI*2/3,turn:1,turn2:1.22};
export const LUNGE={reach:15,w:1.2,lock:.58,gap:.74,side:1.93};
export const GEYSER={waves:3,every:.61,r0:4.5,step:4.2,n0:6,dn:3,r:1.63,delay:.74};
const tau=2*Math.PI;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sat=x=>Math.min(1,Math.max(0,x));
const smooth=x=>sat(x)**2*(3-2*sat(x));

export function hydraChoice(m,dist,angle,s,now){
  const d=dist/s,a=Math.abs(angle),last=m.last;
  if(m.petFocus)return d<4.45 && a<.56 && last!=='bite'?'bite':null;
  const ground=!m.broke.arms && !(m.magmaUntil>now) && last!=='geyser';
  const spin=!(m.jetUntil>now) && last!=='fan';
  if(a>1.65){
    if(d<4.46 && !m.broke.tail && last!=='sweep')return 'sweep';
    if(d>=3.64 && d<9 && spin)return 'fan';
    return null;
  }
  if(d<4.64){
    if(a>1.08 && last!=='stomp')return 'stomp';
    // Two close blows leave the furnace under pressure. Dump heat
    // past a hunter who stays underneath, punishing an early roll out.
    if(spin && m.heat>=2)return 'fan';
    if(last==='stomp' && ground && (m.enr||m.phase) && d>2.82)return 'geyser';
    if(d>3.65 && last==='bite' && spin)return 'fan';
    if(d>3.44 && ground && (last==='stomp'||last==='sweep'))return 'geyser';
    if(last==='bite'||(last!=='stomp' && d<2.48))return 'stomp';
    return 'bite';
  }
  if(a>.87)return null;
  if(d<10 && spin && (last==='lunge'||d<7.5))return 'fan';
  if(dist<15 && (last==='lunge'||last==='fan') && ground)return 'geyser';
  if(dist<16 && last!=='lunge' && !(m.fangUntil>now))return 'lunge';
  if(d<11.5 && spin)return 'fan';
  if(dist<15 && ground)return 'geyser';
  return null;
}

function spot(f,x,z,r){
  const n=Math.sin(f.aim),c=Math.cos(f.aim);
  return {x:f.x+f.s*(x*c+z*n),z:f.z+f.s*(z*c-x*n),r:r*f.s};
}
export function hydraPlan(sim,p){
  const {m}=sim,k=m.ak,s=sim.def.scale;
  const angle=wrap(Math.atan2(p.x-m.x,p.z-m.z)-m.yaw),side=angle<0?-1:1;
  const rage=!!(m.enr||m.phase);
  const f={x:m.x,z:m.z,s,side,yaw:m.yaw,wind:1,rest:1.28,delay:0};
  const outer=k==='bite' && Math.abs(angle)>.44 && !m.petAt;
  const offset=k==='sweep'?side*2.63:outer?side*.63:k==='stomp' && Math.abs(angle)>.54?side*.7:0;
  f.turn=k==='fan'||k==='geyser'?0:Math.max(-1.09,Math.min(1.09,angle-offset));
  f.aim=f.yaw+f.turn;
  if(!m.petAt)m.heat=['bite','stomp','sweep'].includes(k)?Math.min(2,(m.heat||0)+1):0;
  switch(k){
    case 'bite':
      f.wind=.88;f.rest=m.broke.head?1.56:1.28;
      f.neck=outer?side:0;
      f.mark=outer?spot(f,2*side,2.95,1.57):spot(f,0,3.82,1.64);
      // The high head stays cocked when a flanker provokes both jaws.
      if(outer && rage && !m.broke.head){
        f.second=spot(f,0,3.82,1.64);
        f.delay=.86;
      }
      break;
    case 'stomp':
      f.mark=spot(f,offset?side*1.48:0,1.91,m.broke.arms?1.41:1.94);
      f.hand=offset?side:0;
      break;
    case 'sweep':
      f.mark=spot(f,side*1.36,-2.33,1.7);
      break;
    case 'fan':
      f.wind=1.16;f.delay=2.4;f.rest=1.46;
      f.jets=m.broke.head?[-1,1]:[-1,0,1];
      f.speed=side*(rage?FAN.turn2:FAN.turn);
      m.bd=side;
      break;
    case 'lunge':
      f.order=m.broke.head?[side,-side]:[side,0,-side];
      f.delay=(f.order.length-1)*LUNGE.gap;f.rest=1.57;
      // In co-op, transmit just the initial target samples. An owner
      // never re-aims a remote hunter's head at their own character.
      if(sim.network){
        const alive=sim.players.filter(q=>q.state!=='dead');
        f.targets=[p,...alive.filter(q=>q!==p)].map(q=>[q.x,q.z]);
      }
      break;
    case 'geyser':
      f.waves=GEYSER.waves+Number(rage && !m.broke.tail);
      f.delay=(f.waves-1)*GEYSER.every+GEYSER.delay;
      f.bearing=f.yaw+angle;
      f.rest=1.16;
      break;
  }
  return f;
}

// Shared timing for the rig and the soft head targets. A short
// recoil on the first two heads, a long punish on the last one.
export function throatPose(f,t,side){
  const idx=f.order?f.order.indexOf(side):side===f.neck?0:f.second && !side?1:-1;
  const age=t-idx*(f.order?LUNGE.gap:f.delay);
  const final=idx>=0 && (f.order?idx===f.order.length-1:!f.second||idx===1);
  const aim=idx<0?0:sat((age+.83)/.43)*sat(-age/.21);
  const snap=idx<0?0:sat(1+age/.21)*sat(1-(age-(final?.73:.13))/.51);
  return {aim,snap};
}

export function tailArc(f,t){
  return f.side*(sat(1+t/.24)*sat(1-t/.74)-.77*Math.sin(Math.PI*sat(1+t/f.wind)));
}

export function hydraHeads(m,add){
  const f=m.hydraPlan,t=f?m.t-f.wind:0;
  const spread=f?.jets?sat(m.t/f.wind)*sat(1-(t-f.delay)/.83):0;
  const reach=f && (f.order || m.ak==='bite');
  for(const side of [0,1,-1]){
    const {aim,snap}=reach?throatPose(f,t,side):{aim:0,snap:0};
    if(!side)add('head',0,3.45+.59*snap-.98*aim,1.15);
    else add('head',side*(2.08-.42*spread+.17*snap),2.42+.58*snap-2.34*spread-.61*aim,.89);
  }
}

function volley(sim,f,t){
  const {m}=sim,i=m.fired;
  if(i>=f.order.length)return;
  const due=i*LUNGE.gap;
  if(t<due-LUNGE.lock)return;
  if(!f.locked){
    f.locked=true;
    const side=f.order[i],b=spot(f,side*LUNGE.side,side?3.02:3.86,0);
    const [x,z]=f.targets?f.targets[i%f.targets.length]:[sim.p.x,sim.p.z];
    // Even if the hunter ducks behind a shoulder, a neck can only
    // fire forward. Do not pivot a line through the safe belly.
    const da=wrap(Math.atan2(x-b.x,z-b.z)-f.aim);
    const limit=side*da<0?1.06:1.29;
    const a=f.aim+Math.max(-limit,Math.min(limit,da));
    const len=Math.min(LUNGE.reach,Math.hypot(x-b.x,z-b.z)+2.5);
    m.lg=[b.x,b.z,b.x+Math.sin(a)*len,b.z+Math.cos(a)*len,f.wind+due];
    sim.sound('mhDraw');
  }
  if(t<due)return;
  const [x,z,ex,ez]=m.lg,dx=ex-x,dz=ez-z;
  sim.hurtPlayers(q=>{
    const u=((q.x-x)*dx+(q.z-z)*dz)/(dx*dx+dz*dz);
    return u>=0 && u<=1 && Math.hypot(q.x-x-u*dx,q.z-z-u*dz)<LUNGE.w;
  },m.atk.dmg,x,z,true,true);
  sim.sound(['mhRight','mhCore','mhLeft'][1+f.order[i]]);
  sim.burst('fire',ex,.75,ez,7,5,.36);
  f.locked=false;m.fired++;
}

function furnace(sim,f,t){
  const {m}=sim;
  if(t<0||t>=f.delay)return;
  m.yaw=f.aim+t*f.speed;
  if(t+.0001<m.fired*.2)return;
  // The outer heads can cover the back, but never the ground directly
  // under the throats. The floor sectors have precisely these edges.
  if(m.fired%4===0)sim.sound('mhJet');
  m.fired++;
  for(const j of f.jets){
    const a=m.yaw+j*FAN.spread;
    sim.jet('fire',f.x+Math.sin(a)*FAN.inner*f.s,1.36*f.s,f.z+Math.cos(a)*FAN.inner*f.s,a,14,.42,.4);
  }
  sim.hurtPlayers(q=>{
    const d=Math.hypot(q.x-f.x,q.z-f.z)/f.s;
    const a=Math.atan2(q.x-f.x,q.z-f.z)-m.yaw;
    return d>=FAN.inner && d<=FAN.len && f.jets.some(j=>Math.abs(wrap(a-j*FAN.spread))<FAN.half);
  },m.atk.dmg,f.x,f.z,false,true);
}

function vents(sim,f,t){
  const {m}=sim,i=m.fired,g=GEYSER;
  if(i>=f.waves || t<i*g.every)return;
  // In rage the tail vents the last charge back through the seams
  // between the first six columns, not outside the arena.
  const back=i===g.waves,j=back?0:i,n=g.n0+j*g.dn,r=(g.r0+j*g.step)*f.s;
  for(let h=0;h<n;h++){
    const a=f.bearing+(h+(back||j%2?.5:0))*tau/n;
    sim.zone({k:'spike',magma:true,chime:h===0,x:f.x+Math.sin(a)*r,z:f.z+Math.cos(a)*r,
      r:g.r*f.s,d:g.delay,dmg:m.atk.dmg,heavy:true,fx:'fire',c:back?0xffb332:0xff6a1a});
  }
  sim.sound(back?'mhReturn':'mhFault');m.fired++;
}

export function runHydra(sim){
  const {m}=sim,f=m.hydraPlan,t=m.t-f.wind;
  if(t<0||!m.flag)m.yaw=f.yaw+f.turn*smooth(m.t/(f.wind*.77));
  if(f.order)volley(sim,f,t);
  if(t<0)return;
  if(!m.flag)m.flag=1;
  if(m.flag===1){
    if(f.jets)furnace(sim,f,t);
    if(f.waves)vents(sim,f,t);
    if(f.mark && (!m.fired || f.second && m.fired===1 && t>=f.delay)){
      const a=m.fired?f.second:f.mark;
      sim.hurtPlayers(q=>Math.hypot(q.x-a.x,q.z-a.z)<a.r,m.atk.dmg,a.x,a.z,!!m.atk.heavy,true);
      sim.sound(m.ak==='bite'?'mhSnap':m.ak==='stomp'?'mhClaw':'mhRattle');
      sim.burst(m.ak==='sweep'?'fire':'dust',a.x,.4,a.z,8,4,.37);
      m.fired++;
    }
    if(t>=f.delay)m.flag=2;
  }
  if(t>=f.delay+f.rest){
    delete m.hydraPlan;delete m.bd;
    sim.finishMonAttack(m.ak);
  }
}
