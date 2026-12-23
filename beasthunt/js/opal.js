// A feeding nautilus plants its two hooks and focuses the light between
// them. Stay between the prongs, then cross onto a spent prong.
const sat=x=>Math.max(0,Math.min(1,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const flash=1.24, strike=.18;
export function opalChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad),{last,broke}=m;
  if(m.petFocus)return d<3.6 && a<.49 && last!=='bite'?'bite':null;
  if(a>2.35)return d<5 && !broke.tail && last!=='stomp'?'stomp':null;
  if(a>.68)return d<4.38 && !broke.arms && last!=='stomp'?'stomp':null;
  if(d>21)return null;
  if(d>=5 && d<=(broke.arms?10:17) && last!=='helix')return 'helix';
  if(d>4.23)return last==='charge'?null:'charge';
  // Once disarmed it must turn its unprotected mirror towards a
  // pursuer to cover the end of a jet. Breaking it ends the pivot.
  if(broke.arms && !broke.tail && last==='charge')return 'stomp';
  if(!broke.arms && last!=='stomp' && (m.enr || last==='bite' || a>.49))return 'stomp';
  if(last==='bite')return 'charge';
  return 'bite';
}
export function opalPlan(sim,p,rate){
  const {m}=sim,{x,z,yaw,ak:k}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw);
  const side=Math.abs(a)<.03?-(m.opalSide||1):Math.sign(a);
  const pivot=k==='stomp' && m.broke.arms && !m.broke.tail && Math.abs(a)<=.68;
  const rear=k==='stomp' && (pivot || Math.abs(a)>2.35);
  const fork=k==='stomp' && !rear && m.enr && Math.abs(a)<=.68 && !m.broke.arms;
  const focus=fork && !m.broke.tail;
  const offset=k!=='stomp'||fork?0:rear?Math.PI:1.05;
  const turn=k==='helix'?0:wrap(a-side*offset),aim=yaw+turn;
  const f={x,z,yaw,aim,turn,side,rear,fork,focus,s,wind:.94,delay:strike,rest:1.3};
  if(k==='helix'){
    f.wind=m.atk.w*rate;f.delay=m.atk.a;f.rest=m.atk.r*rate;
  }else if(k==='stomp'){
    m.opalSide=side;
    f.pivot=pivot;
    f.wind=pivot?1.68:fork?1.25:1.1;f.rest=pivot?1.92:focus?1.94:1.54;
    if(focus){f.flash=flash;f.delay+=flash;}
  }else if(k==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    // Brake with the lens at the target, not beyond it.
    f.run=Math.max(0,Math.min(edge,Math.max(2*s,Math.hypot(dx,dz)-2.06*s)));
    f.wind=1.18;f.delay=.25+f.run/(16*s);f.rest=1.76;
  }
  return f;
}

// Every contact uses the exact strip painted on both screens.
export function opalLane(m,i){
  const f=m.opalPlan;
  if(!f || m.state!=='atk' || m.ak==='helix')return null;
  const {x,z,aim,s,side,wind,delay}=f,t=m.t-wind;
  if(t>=delay)return null;
  const line=(start,lateral,length,width,cue,yaw=aim)=>({
    x:x+s*(start*Math.sin(yaw)+lateral*Math.cos(yaw)),
    z:z+s*(start*Math.cos(yaw)-lateral*Math.sin(yaw)),
    yaw,len:length*s,width:width*s,cue,charge:sat(m.t/wind),active:t>=0
  });
  if(f.fork){
    if(m.broke.arms)return null;
    if(t<strike)return i<2?line(1.13,i?2.12:-2.12,3.28,1.98,'onFork'):null;
    if(i!==2 || !f.focus || m.broke.tail)return null;
    const q=line(1,0,m.broke.head?3.65:6.2,2.32,'onFocus');
    q.active=t>=flash;q.charge=sat((t-strike)/(flash-strike));
    return q;
  }
  if(i)return null;
  if(m.ak==='charge'){
    // The wake behind the mantle is already safe to cross.
    const front=f.run*sat(t/delay)/s,back=Math.max(0,front-.95);
    const q=line(.18+back,0,f.run/s+2.83-back,m.broke.arms?2.24:3.76,'onJet');
    q.reach=(front+2.83-back)*s;
    return q;
  }
  if(m.ak==='bite')return line(.91,.28*side,m.broke.arms?2.85:3.42,m.broke.arms?1.66:2.56,'onPinch');
  if(f.rear)return m.broke.tail?null:line(1.05,0,4.12,3.08,'onRear',aim+Math.PI);
  return m.broke.arms?null:line(.82,0,3.73,2.74,'onHook',aim+side*1.05);
}

export function runOpal(sim,pillar){
  const {m}=sim,f=m.opalPlan,k=m.ak,t=m.t-f.wind;
  const u=sat(m.t/(.61*f.wind));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  if(k==='charge' && m.flag!==2){
    const d=f.run*sat(t/f.delay);
    m.x=f.x+d*Math.sin(f.aim);m.z=f.z+d*Math.cos(f.aim);
    if(pillar())return;
  }
  if(t<f.delay){
    if(k==='helix')sim.newAct(k,t,0);
    else for(let i=0;i<3;i++){
      const q=opalLane(m,i);
      if(!q)continue;
      if(!q.active){
        if(!(m.fired&8)){m.fired|=8;sim.sound('onGather');}
        continue;
      }
      const sx=Math.sin(q.yaw),sz=Math.cos(q.yaw);
      if(!(m.fired&(1<<i))){
        m.fired|=1<<i;
        if(i!==1)sim.sound(q.cue);
        const at=k==='charge'?0:Math.min(q.len*.62,2.4*f.s);
        sim.burst(k==='charge'?'water':i===2||f.rear?'crystal':'spark',q.x+sx*at,.42,q.z+sz*at,6,4,.32);
      }
      sim.hurtPlayers(p=>{
        const x=p.x-q.x,z=p.z-q.z,d=x*sx+z*sz;
        if(d<0 || d>q.len || Math.abs(x*sz-z*sx)>q.width/2)return false;
        return k!=='charge' || d<=q.reach;
      },i===2?17:m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
    }
  }
  m.flag=t>=f.delay?2:1;
  if(t>=f.delay+f.rest){
    delete m.opalPlan;delete m.coilEnr;
    sim.finishMonAttack(k);
  }
}
