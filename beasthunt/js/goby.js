// A fan stroke retrieves the foam from deep water. The three marks
// are fixed before launch; the hunter can cross behind each splash.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sat=x=>Math.max(0,Math.min(1,x));
export function gobyChoice(m,dist,ad,scale){
  const d=dist/scale,a=Math.abs(ad),{last,broke}=m;
  if(m.petFocus || d>21)return null;
  if(a>2.37)return d<5.22 && !broke.tail && last!=='stomp'?'stomp':null;
  if(a>.84)return d<5 && a<2.2 && !broke.arms && last!=='stomp'?'stomp':null;
  if(a>.48)return null;
  if(d>10.76)return last!=='charge'?'charge':null;
  if(!broke.tail && (m.tideReady || m.enr && last!=='stomp') && d>=2.1)return 'stomp';
  if(m.spentTide)return d>4.9?'charge':'bite';
  if(d>4.9)return last==='spawnfoam'?'charge':'spawnfoam';
  if(last==='bite')return 'stomp';
  if(last==='stomp' && d>2.91)return 'spawnfoam';
  return 'bite';
}

export function gobyPlan(sim,p){
  const {m}=sim,{x,z,yaw,ak}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)/s;
  const a=wrap(Math.atan2(dx,dz)-yaw),side=a<0?-1:1;
  const slap=ak==='stomp',rear=slap && Math.abs(a)>2.37;
  const fin=slap && !rear && Math.abs(a)>.84;
  const tide=slap && !rear && !fin && !m.broke.tail && (m.tideReady || m.enr) && d>=2.1 && d<=10.76;
  const turn=wrap(a-(rear?Math.PI:fin?side*Math.PI/2:0)),aim=yaw+turn;
  const f={x,z,yaw,aim,s,side,turn,rear,fin,tide:!!tide,wind:.94,delay:.2,rest:1.36};
  if(ak==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge/s,d-2.85));
    f.travel=.14+f.run/12;
    f.wind=1.29;f.delay=f.travel+.11;f.rest=1.74;
  }else if(tide){
    f.wind=1.41;f.delay=1.4;f.rest=2.12;
  }else if(slap){
    f.wind=1.1;f.delay=.25;f.rest=1.66;
  }
  return f;
}

export function gobyField(m){
  const f=m.gobyPlan;
  if(!f || m.state!=='atk')return null;
  const {x,z,s,wind,delay,aim,side,fin,rear,tide}=f,t=m.t-wind;
  if(t>=delay || (rear || tide) && m.broke.tail || fin && m.broke.arms)return null;
  const yaw=aim+(fin?side*Math.PI/2:rear?Math.PI:0);
  const sn=Math.sin(yaw)*s,cs=Math.cos(yaw)*s;
  const dot=(at,r)=>({x:x+at*sn,z:z+at*cs,r:r*s});
  // Separate the nine active frames from the flight. Integer ticks
  // also prevent a remote owner from missing a beat on resume.
  const tick=Math.floor(60*t+1e-7);
  if(tide){
    const beat=tick<9?0:tick<45?1:2,age=tick-36*beat;
    const dots=[dot(9,2.14),dot(6,2.01),dot(3,1.94)];
    return {x,z,yaw,scale:s,tide,beat,dots,hot:age>=0 && age<9,
      charge:beat?sat(1+age/27):sat(m.t/wind)};
  }
  const rush=m.ak==='charge';
  const point=rush?dot(2.85+f.run*sat(t/f.travel),m.broke.head?1.22:1.71):
    rear?dot(3.57,1.84):fin?dot(3.23,1.81):
    m.ak==='bite'?dot(3.18,m.broke.head?1.54:1.89):dot(2.84,2.31);
  return {x,z,yaw,scale:s,dots:[point],beat:0,hot:t>=0,charge:sat(m.t/wind),
    end:rush && t<0?dot(2.85+f.run,point.r/s):null};
}

export function runGoby(sim,pillar){
  const {m}=sim,f=m.gobyPlan,t=m.t-f.wind;
  const u=sat(m.t/(.54*f.wind));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  if(m.ak==='charge' && m.flag!==2){
    const d=f.s*f.run*sat(t/f.travel);
    m.x=f.x+Math.sin(f.aim)*d;m.z=f.z+Math.cos(f.aim)*d;
    if(pillar())return;
  }
  m.flag=t<f.delay?1:2;
  if(m.flag===2){
    if(t>=f.delay+f.rest){
      if(f.tide)m.spentTide=true;
      delete m.gobyPlan;
      sim.finishMonAttack(m.ak);
    }
    return;
  }
  const q=gobyField(m);
  if(!q?.hot)return;
  const d=q.dots[q.beat];
  if(m.fired<=q.beat){
    m.fired=q.beat+1;
    sim.sound(f.tide?['sgFar','sgMid','sgNear'][q.beat]:f.fin?'sgFin':f.rear?'sgFan':
      m.ak==='bite'?'sgSnap':m.ak==='charge'?'sgSkip':'sgMud');
    sim.burst('water',d.x,.24,d.z,6,4,.32);
  }
  sim.hurtPlayers(p=>Math.hypot(p.x-d.x,p.z-d.z)<=d.r,m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
}
