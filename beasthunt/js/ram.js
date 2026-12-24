// Cliff ram. A raised spur vents a single moving gust across the slope.
// The other flank stays open, even if the hunter crosses during the tell.
const clamp=u=>Math.max(0,Math.min(1,u));
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const stamp=.2,vent=.61;
export function ramChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad),{last,broke}=m;
  if(m.petFocus)return d<3.9 && a<.45 && last!=='bite'?'bite':null;
  if(a>2.38)return d<4.65 && last!=='stomp'?'stomp':null;
  if(a>.69)return a<2.08 && d<4.32 && last!=='bite' && !broke.head?'bite':null;
  if(d>22)return null;
  // Box in a hunter who sidesteps the rush. A broken crown still
  // catches the flanks, but never spend a cast on the open centre.
  const across=Math.sin(a)*d;
  const walls=across<7.4 && (!broke.head || across>2.1) &&
    Math.cos(a)*d<=(broke.tail?9:15);
  if(walls && (last==='charge' || (last==='stomp' && d>3.6)))return 'crosswind';
  if(d>4.35){
    if(walls && last!=='crosswind')return 'crosswind';
    return last!=='charge'?'charge':null;
  }
  if(last==='charge' && broke.head)return 'bite';
  if(last==='crosswind' && d>3.95)return 'charge';
  if(last!=='stomp' && (m.enr || last==='bite' || broke.head))return 'stomp';
  if(last==='stomp' && (broke.head || (m.enr && broke.arms)))return 'charge';
  return 'bite';
}

export function ramPlan(sim,p,rate){
  const {m}=sim,{x,z,yaw,ak:k,atk}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=angle(Math.atan2(dx,dz)-yaw);
  const side=Math.abs(a)<.045?-(m.ramSide||1):Math.sign(a);
  const rear=k==='stomp' && Math.abs(a)>2.38;
  const hook=k==='bite' && Math.abs(a)>.69 && !m.broke.head;
  const turn=k==='crosswind'?0:angle(a-(rear?side*Math.PI:hook?side*1.08:0));
  const aim=yaw+turn;
  const f={x,z,yaw,turn,aim,s,side,rear,hook,wind:hook?1.08:.96,delay:stamp,rest:1.34};
  if(k==='crosswind'){
    f.wind=atk.w*rate;f.delay=atk.a;f.rest=atk.r*rate;
  }else if(k==='stomp'){
    f.wind=rear?1.08:1.28;
    f.rest=rear?1.52:1.73;
    if(!rear){
      m.ramSide=side;
      if(m.enr && !m.broke.arms){
        f.vent=vent;f.delay=vent+.86;f.rest=1.87;
      }
    }
  }else if(k==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.max(2.25*s,Math.hypot(dx,dz)-2.42*s)));
    f.wind=1.22;f.delay=.26+f.run/(15*s);f.rest=1.82;
  }
  return f;
}

export function ramLane(m,i){
  const f=m.ramPlan;
  if(!f || m.state!=='atk' || m.ak==='crosswind')return null;
  const {x,z,aim,s,side,wind,delay}=f,t=m.t-wind;
  if(t>=delay)return null;
  const strip=(start,off,len,width,cue,yaw=aim)=>({
    x:x+s*(start*Math.sin(yaw)+off*Math.cos(yaw)),
    z:z+s*(start*Math.cos(yaw)-off*Math.sin(yaw)),
    yaw,len:s*len,width:s*width,cue,charge:clamp(m.t/wind),active:t>=0
  });
  if(i){
    if(i>2 || !f.vent || m.broke.arms)return null;
    const u=clamp((t-vent)/(delay-vent)),front=1.33+4.8*u;
    // Cyan wash = remaining path. Only the narrow crest makes contact.
    const trail=i===2;
    const q=strip(.75,side*(trail?(front+6.13)/2:front),m.broke.tail?3.86:6.5,
      trail?6.13-front+1.38:1.38,trail?'grPath':'grWind');
    q.active=!trail && t>=vent;
    q.charge=clamp(m.t/(wind+vent));
    return q;
  }
  if(m.ak==='charge'){
    const front=f.run/s*clamp(t/delay),back=Math.max(0,front-1.12);
    const q=strip(.24+back,0,f.run/s+3.26-back,m.broke.head?2.32:3.94,'grDash');
    q.reach=(front+3.26-back)*s;
    return q;
  }
  if(m.ak==='bite')return f.hook?
    strip(.89,0,3.61,2.48,'grHook',aim+side*1.08):
    strip(1,side*.24,3.54,m.broke.head?1.82:2.86,'grToss');
  if(t>=stamp)return null;
  if(f.rear)return strip(.96,0,m.broke.tail?3:3.85,2.7,'grKick',aim+Math.PI);
  return strip(.63,0,3.92,m.broke.arms?2.27:3.37,'grStamp');
}

export function runRam(sim,pillar){
  const {m}=sim,f=m.ramPlan,k=m.ak,t=m.t-f.wind;
  const u=clamp(m.t/(f.wind*.6));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  if(k==='charge' && m.flag!==2){
    const d=f.run*clamp(t/f.delay);
    m.x=f.x+Math.sin(f.aim)*d;m.z=f.z+Math.cos(f.aim)*d;
    if(pillar())return;
  }
  if(t<f.delay){
    if(k==='crosswind')sim.newAct(k,t,0);
    else for(let i=0;i<2;i++){
      const q=ramLane(m,i);
      if(!q?.active)continue;
      const sn=Math.sin(q.yaw),cs=Math.cos(q.yaw);
      if(!(m.fired&(1<<i))){
        m.fired|=1<<i;
        sim.sound(q.cue);
        const at=k==='charge'?0:1.55*f.s;
        sim.burst(i?'thunder':'dust',q.x+sn*at,.35,q.z+cs*at,6,4,.31);
      }
      sim.hurtPlayers(p=>{
        const dx=p.x-q.x,dz=p.z-q.z,d=dx*sn+dz*cs;
        return d>=0 && d<=(q.reach??q.len) && Math.abs(dx*cs-dz*sn)<=q.width/2;
      },i?18:m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
    }
  }
  m.flag=t<f.delay?1:2;
  if(t>=f.delay+f.rest){
    delete m.ramPlan;delete m.galeEnr;
    sim.finishMonAttack(k);
  }
}
