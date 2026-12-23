// A peacock defends the train behind it. When enraged the two wing
// spurs draw back in a V; the path directly behind the bird is clear.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sat=x=>Math.max(0,Math.min(1,x));
export function jadeChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad);
  if(m.petFocus)return d<3.75 && a<.48 && m.last!=='bite'?'bite':null;
  if(a>2.31)return !m.broke.tail && d<4.8 && m.last!=='stomp'?'stomp':null;
  if(a>.68)return !m.broke.arms && d<4.14 && m.last!=='stomp'?'stomp':null;
  if(d>21)return null;
  if(d>4.14){
    if(d>17.8)return m.last==='charge'?null:'charge';
    if(m.last==='charge')return 'plumage';
    if(m.last==='plumage'||m.enr||m.broke.tail)return 'charge';
    return 'plumage';
  }
  if(m.last==='bite'){
    if((m.enr || m.broke.head) && m.jadeShow)return 'charge';
    if(!m.broke.arms && (a>.22 || !m.jadeShow))return 'stomp';
    return 'plumage';
  }
  if(m.last==='stomp' && !m.broke.tail)return 'plumage';
  return 'bite';
}

export function jadePlan(sim,p,rate){
  const {m}=sim,{x,z,yaw,ak:k}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw);
  const side=Math.abs(a)<.035?-(m.jadeSide||1):Math.sign(a);
  if(!m.petAt)m.jadeSide=side;
  const rear=k==='stomp' && Math.abs(a)>2.31;
  // The fan is already drawn on the ground. Never rotate its lanes.
  const turn=k==='plumage'?0:wrap(a-side*(rear?Math.PI:k==='stomp'?1.16:0));
  const aim=yaw+turn;
  const f={x,z,yaw,turn,aim,s,side,rear,wind:.9,delay:.16,rest:1.24};
  if(k==='plumage'){
    f.wind=m.atk.w*rate;f.delay=m.atk.a;f.rest=m.atk.r*rate;
  }else if(k==='stomp'){
    f.wind=rear?1.18:1.03;f.rest=1.59;
  }else if(k==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.hypot(dx,dz)+2.46*s));
    f.span=.28+f.run/(18*s);
    f.fold=!!m.enr && !m.broke.arms && f.run>4*s;
    f.wind=1.16;f.delay=f.span+(f.fold?1.22:0);f.rest=1.81;
    delete m.jadeShow;
  }
  return f;
}

export function jadeLane(m,i){
  const f=m.jadePlan;
  if(!f || m.state!=='atk' || m.ak==='plumage' || i>2)return null;
  const {x,z,s,side,aim,wind,span}=f,t=m.t-wind;
  const line=(start,offset,len,width,cue,yaw=aim)=>({
    x:x+start*Math.sin(yaw)+offset*Math.cos(yaw),
    z:z+start*Math.cos(yaw)-offset*Math.sin(yaw),yaw,width:width*s,len,
    active:t>=0,charge:sat(m.t/wind),cue
  });
  if(i){
    if(!f.fold || m.broke.arms || t<span || t>=f.delay)return null;
    // Line from the inner tip to the extended wing. The same two
    // endpoints drive the warning, recoil sparks and contact.
    const sign=i===1?-1:1,v=1.68*s,u=(t-span)/1.04;
    const q=line(0,sign*1.91*s,Math.hypot(f.run,v),2.48,'jpFold');
    q.yaw+=sign*Math.atan2(v,f.run);
    q.active=u>=1;q.charge=sat(u);
    return q;
  }
  if(m.ak==='charge')return t>=span?null:line(.31*s,0,f.run+2.39*s,m.broke.arms?2.19:3.72,'jpDash');
  if(t>=f.delay)return null;
  if(m.ak==='bite')return line(1.1*s,.48*side*s,(m.broke.head?2.24:3.17)*s,m.broke.head?1.52:2.21,'jpPeck');
  if(f.rear)return m.broke.tail?null:line(1.18*s,0,3.7*s,3.84,'jpFan',aim+Math.PI);
  return m.broke.arms?null:line(.86*s,0,3.34*s,2.91,'jpSpur',aim+side*1.16);
}

export function runJade(sim,pillar){
  const {m}=sim,k=m.ak,f=m.jadePlan,t=m.t-f.wind;
  const u=sat(m.t/(f.wind*.57));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(k==='plumage'){
    if(t>=0 && t<f.delay){
      m.jadeShow=true;
      sim.newAct(k,t,0);
    }
  }else if(k==='charge' && t>=0 && !(m.fired&8)){
    const d=f.run*sat(t/f.span);
    m.x=f.x+d*Math.sin(f.aim);m.z=f.z+d*Math.cos(f.aim);
    if(pillar())return;
    if(t>=f.span){
      m.fired|=8;
      if(f.fold && !m.broke.arms)sim.sound('jpDraw');
    }
  }
  if(t<0)return;
  for(let i=0;i<3;i++){
    const q=jadeLane(m,i);
    if(!q?.active)continue;
    const sx=Math.sin(q.yaw),sz=Math.cos(q.yaw);
    if(!(m.fired&(1<<i))){
      m.fired|=1<<i;
      if(i!==2)sim.sound(q.cue);
      const n=i?4:1;
      for(let j=0;j<n;j++){
        const at=i?q.len*(j+.5)/n:k==='charge'?1.6*f.s:.66*q.len;
        sim.burst(i||f.rear?'feather':'spark',q.x+sx*at,.48,q.z+sz*at,i?3:7,4,.31);
      }
    }
    sim.hurtPlayers(p=>{
      const x=p.x-q.x,z=p.z-q.z,d=x*sx+z*sz;
      if(d<0 || d>q.len || Math.abs(x*sz-z*sx)>q.width/2)return false;
      if(i || k!=='charge')return true;
      const front=f.run*t/f.span;
      return d>=front-.82*f.s && d<=front+2.39*f.s;
    },i?16:m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
  }
  m.flag=t>=f.delay?2:1;
  if(t>=f.delay+f.rest){
    delete m.jadePlan;delete m.fanEnr;
    sim.finishMonAttack(k);
  }
}
