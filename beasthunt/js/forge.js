// The tusks plough a fixed seam. In rage, dragging the live tail
// through it ignites a wider strip, but never a second homing charge.
const sat=x=>Math.min(1,Math.max(0,x));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function forgeChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad);
  if(m.petFocus)return d<4 && a<.48 && m.last!=='bite'?'bite':null;
  if(a>2.21)return !m.broke.tail && d<5 && m.last!=='stomp'?'stomp':null;
  if(a>.67)return d<4.45 && m.last!=='stomp'?'stomp':null;
  if(d>22)return null;
  if(d>4.35){
    if(d>(m.broke.arms?9:15))return m.last==='charge'?null:'charge';
    if(m.last==='charge')return 'smelting';
    return m.enr || d>10 || m.last==='smelting'?'charge':'smelting';
  }
  // A freshly filled furnace can plough even point-blank after
  // the hook. Cutting the fuse keeps it from driving through you.
  if(m.enr && m.forgeHeat && !m.broke.tail && m.last==='bite' && d>2.3)return 'charge';
  if(m.last==='bite')return 'stomp';
  if(m.last==='stomp')return 'smelting';
  return 'bite';
}

export function forgePlan(sim,p,rate){
  const {m}=sim,{x,z,yaw,ak:k}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw);
  const side=Math.abs(a)<.035?-(m.ironSide||1):Math.sign(a);
  if(!m.petAt)m.ironSide=side;
  const rear=k==='stomp' && Math.abs(a)>2.21;
  const turn=k==='smelting'?0:wrap(rear?a-side*Math.PI:k==='stomp'?a-side*.96:a);
  const aim=yaw+turn;
  const f={x,z,yaw,turn,aim,s,side,rear,wind:.91,delay:.17,rest:1.28};
  if(k==='smelting'){
    f.wind=m.atk.w*rate;f.delay=m.atk.a;f.rest=m.atk.r*rate;
  }else if(k==='stomp'){
    f.wind=rear?1.16:1.09;f.rest=1.63;
  }else if(k==='charge'){
    // Intersect the ray with the arena before the first warning frame.
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.hypot(dx,dz)+1.24*s));
    f.span=.23+f.run/(19*s);
    f.ignite=!!m.enr && !m.broke.tail && f.run>3.4*s;
    delete m.forgeHeat;
    f.wind=1.17;f.delay=f.span+(f.ignite?1.29:0);f.rest=1.87;
  }
  return f;
}

export function forgeLane(m,i){
  const f=m.forgePlan;
  if(!f || m.state!=='atk' || m.ak==='smelting' || i>1)return null;
  const {x,z,s,side,aim,wind,span}=f,t=m.t-wind;
  const line=(start,offset,len,width,cue,yaw=aim)=>({
    x:x+s*(start*Math.sin(yaw)+offset*Math.cos(yaw)),
    z:z+s*(start*Math.cos(yaw)-offset*Math.sin(yaw)),yaw,width:width*s,len:len*s,
    active:t>=0,charge:sat(m.t/wind),cue
  });
  if(i){
    if(!f.ignite || m.broke.tail || t<span || t>=f.delay)return null;
    const u=(t-span)/1.11;
    return {...line(0,0,0,5.6,'fbPour'),len:f.run,active:u>=1,charge:sat(u)};
  }
  if(m.ak==='charge')return t>=span?null:line(.45,0,f.run/s+3.17,m.broke.head?2.78:3.86,'fbDrive');
  if(t>=f.delay)return null;
  if(m.ak==='bite')return line(1.61,.68*side,m.broke.head?2.1:3,m.broke.head?1.92:2.91,'fbHook');
  if(f.rear)return m.broke.tail?null:line(1.56,0,3.6,3.35,'fbTail',aim+Math.PI);
  return line(.92,0,m.broke.arms?2.61:3.72,m.broke.arms?2.38:3.7,'fbPlate',aim+side*.96);
}

export function runForge(sim,pillar){
  const {m}=sim,k=m.ak,f=m.forgePlan,t=m.t-f.wind;
  const u=sat(m.t/(f.wind*.59));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(k==='smelting'){
    if(t>=0 && t<f.delay){
      m.forgeHeat=true;
      sim.newAct(k,t,0);
    }
  }else if(k==='charge'){
    if(u===1 && !(m.fired&8)){m.fired|=8;sim.sound('fbRake');}
    if(t>=0 && !(m.fired&16)){
      const v=f.run*sat(t/f.span);
      m.x=f.x+v*Math.sin(f.aim);m.z=f.z+v*Math.cos(f.aim);
      if(pillar())return;
      if(t>=f.span){
        m.fired|=16;
        if(f.ignite && !m.broke.tail)sim.sound('fbHiss');
      }
    }
  }
  if(t<0)return;
  for(let i=0;i<2;i++){
    const q=forgeLane(m,i);
    if(!q?.active)continue;
    const sx=Math.sin(q.yaw),sz=Math.cos(q.yaw);
    if(!(m.fired&(1<<i))){
      m.fired|=1<<i;
      sim.sound(q.cue);
      const n=i?6:1;
      for(let j=0;j<n;j++){
        const at=i?q.len*(j+.5)/n:k==='charge'?2*f.s:.61*q.len;
        sim.burst(i?'fire':f.rear?'loam':'spark',q.x+sx*at,.24,q.z+sz*at,i?3:9,5,.37);
      }
    }
    sim.hurtPlayers(p=>{
      const x=p.x-q.x,z=p.z-q.z,d=x*sx+z*sz;
      if(d<0 || d>q.len || Math.abs(x*sz-z*sx)>q.width/2)return false;
      // Only the advancing head and chest can hit. The spent track
      // is safe to cross until the hiss and amber rails have finished.
      if(i || k!=='charge')return true;
      const front=f.run*t/f.span;
      return d>=front-.86*f.s && d<=front+3.17*f.s;
    },i?16:m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
  }
  m.flag=t>=f.delay?2:1;
  if(t>=f.delay+f.rest){
    delete m.forgePlan;delete m.kilnEnr;
    sim.finishMonAttack(k);
  }
}
