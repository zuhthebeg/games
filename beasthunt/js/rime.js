// Rime Lynx reads the trail in both directions: ice runs back along it,
// a hunting bound cuts ahead. No sampling the local player after commitment.
const sat=x=>Math.min(1,Math.max(0,x));
const smooth=x=>sat(x)**2*(3-2*sat(x));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

export function rimeChoice(m,dist,ad,s,p){
  const d=dist/s,a=Math.abs(ad);
  if(m.petFocus)return d<4.1 && a<.5 && m.last!=='bite'?'bite':null;
  if(a>2.22)return !m.broke.tail && d<5 && m.last!=='stomp'?'stomp':null;
  if(a>.72)return d<4.48 && m.last!=='stomp'?'stomp':null;
  if(d>21)return null;
  // A runner crossing the muzzle during rage can bait out the bound
  // even at close quarters. Standing under the jaw never triggers it.
  const prev=p.trail?.[3];
  if(m.enr && !m.broke.tail && m.last!=='charge' &&
      d>2.9 && prev && Math.hypot(p.x-prev[0],p.z-prev[1])>1.12*s)return 'charge';
  if(d<=4.3){
    if(m.last==='bite')return 'stomp';
    if(m.last==='stomp' && !m.broke.tail)return 'trace';
    return 'bite';
  }
  if(m.last==='charge')return 'trace';
  if(m.last==='trace' || d>13 || m.broke.tail)return 'charge';
  return 'trace';
}

export function rimePlan(sim,p,rate){
  const {m}=sim,k=m.ak,s=sim.def.scale,{x,z,yaw}=m;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw);
  const side=Math.abs(a)<.05?-(m.pawSide||1):Math.sign(a);
  if(!m.petAt)m.pawSide=side;
  const rear=k==='stomp' && Math.abs(a)>2.22;
  const turn=wrap(rear?a-side*Math.PI:k==='stomp'?a-side*.85:a);
  const aim=yaw+turn;
  const f={x,z,yaw,turn,aim,s,side,rear,wind:.92,delay:.16,rest:1.29};
  if(k==='trace'){
    f.wind=m.atk.w*rate;f.delay=m.atk.a;f.rest=m.atk.r*rate;
  }else if(k==='stomp'){
    f.wind=rear?1.13:1.04;f.rest=1.52;
  }else if(k==='charge'){
    // Aim the feet, not the belly, at the mark. Limit both endpoints
    // before publishing so a wall never shifts a displayed circle.
    const land=(px,pz,heading)=>{
      const q={x:px-2.05*s*Math.sin(heading),z:pz-2.05*s*Math.cos(heading)};
      sim.clampArena(q,sim.R-2);
      return {...q,px:q.x+2.05*s*Math.sin(heading),pz:q.z+2.05*s*Math.cos(heading)};
    };
    f.first=land(p.x,p.z,aim);
    f.flight=.37+Math.min(.52,Math.hypot(dx,dz)/35);
    f.wind=.83+f.flight;f.rest=1.74;
    const prev=p.trail?.[3];
    if(m.enr && !m.broke.tail && prev){
      const vx=p.x-prev[0],vz=p.z-prev[1],speed=Math.hypot(vx,vz);
      if(speed>1.12*s){
        const lead=Math.min(5.4*s,speed*1.65)/speed;
        const px=p.x+vx*lead,pz=p.z+vz*lead;
        const angle=Math.atan2(px-f.first.x,pz-f.first.z);
        const q=land(px,pz,angle);
        if(Math.hypot(q.px-f.first.px,q.pz-f.first.pz)>3*s){
          f.next=q;f.pivot=wrap(angle-aim);f.delay+=1.21;
        }
      }
    }
  }
  return f;
}

export function rimeHunt(m,i){
  const f=m.rimePlan;
  if(!f || m.state!=='atk' || m.ak==='trace' || (i!==0 && i!==1))return null;
  const {s,side,aim,wind}=f,t=m.t-wind;
  if(i && (!f.next || m.broke.tail || t<.16))return null;
  const time=i?t-1.21:t;
  if(time>=.16)return null;
  const beat={active:time>=0,charge:sat(1+time/(i?1.05:wind)),follow:!!i};
  if(m.ak==='charge'){
    const q=i?f.next:f.first;
    return {...beat,x:q.px,z:q.pz,r:(m.broke.arms?(i?1.32:1.58):(i?2.02:2.38))*s,cue:i?'rlSnap':'rlPounce'};
  }
  const mark=(l,h,r,cue)=>({...beat,x:f.x+s*(l*Math.cos(aim)+h*Math.sin(aim)),
    z:f.z+s*(h*Math.cos(aim)-l*Math.sin(aim)),r:r*s,cue});
  if(m.ak==='bite')return mark(0,2.99,m.broke.head?1.11:1.56,'rlBite');
  if(f.rear)return m.broke.tail?null:mark(0,-3.38,2.04,'rlWhip');
  return mark(side*1.97,1.72,m.broke.arms?1.29:2,'rlClaw');
}

export function runRime(sim,pillar){
  const {m}=sim,f=m.rimePlan,k=m.ak,t=m.t-f.wind;
  m.yaw=f.yaw+f.turn*smooth(m.t/(f.wind*.62));
  if(k==='charge'){
    const again=f.next && t>=.16 && !m.broke.tail;
    if(again){
      m.yaw+=f.pivot*smooth((t-.16)/.59);
      if(!(m.fired&8)){m.fired|=8;sim.sound('rlChirp');}
    }
    const from=again?f.first:f,to=again?f.next:f.first;
    const u=sat(1+(again?(t-1.21)/.46:t/f.flight));
    m.x=from.x+(to.x-from.x)*u;m.z=from.z+(to.z-from.z)*u;
    m.y=(again?1.44:2.26)*f.s*4*u*(1-u);
    if(u>0 && u<1)m.air=1;else delete m.air;
    if(u===1 && !(m.fired&(again?2:1)) && pillar())return;
  }
  if(t<0)return;
  for(let i=0;i<3;i++){
    const q=sim.rimePrint(i);
    if(!q?.active)continue;
    if(!(m.fired&(1<<i))){
      m.fired|=1<<i;
      sim.sound(q.cue||['rlIce','rlCrack','rlShatter'][i]);
      sim.burst(k==='bite'?'prism':'ice',q.x,.23,q.z,k==='trace'?10:7,5,.38);
    }
    sim.hurtPlayers(p=>Math.hypot(p.x-q.x,p.z-q.z)<=q.r,
      k==='trace' && m.broke.head?14:m.atk.dmg,q.x,q.z,!!m.atk.heavy,true);
  }
  m.flag=t>=f.delay?2:1;
  if(t>=f.delay+f.rest){
    delete m.rimePlan;delete m.prints;delete m.traceEnr;
    sim.finishMonAttack(k);
  }
}
