// The lure casts a rotating searchlight. The fan is its rear reflector;
// the fins shape prism rain and carry the second pulse of the nova.
export function lanternChoice(m,dist,angle,s,now){
  const r=dist/s,a=Math.abs(angle),tail=!m.broke.tail;
  const lamp=!m.broke.head && !(m.lightUntil>now) && m.last!=='beam';
  const bloom=!(m.bloomUntil>now) && m.last!=='rain';
  if(m.petFocus)return r<3.8 && a<.57?'bite':null;
  if(r<4.6 && a>1.49)return tail && m.last!=='sweep'?'sweep':null;
  if(a>1.17)return null;
  if(r<=4.05){
    if(m.last==='nova' && bloom && !m.broke.arms)return 'rain';
    if(!(m.pulseUntil>now) && (m.last==='bite'||a>.82||m.enr && m.last==='charge'))return 'nova';
    return 'bite';
  }
  if(r<7 && !(m.pulseUntil>now) && !m.broke.arms && (m.phase||m.enr))return 'nova';
  if(lamp && dist<26 && (m.phase||m.last!=='rain'))return 'beam';
  if(bloom && dist<36 && (m.last!=='beam'||m.phase||dist>18))return 'rain';
  if(dist<22 && m.last!=='charge')return 'charge';
  return null;
}

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const LIGHT_ARC=1.05, LIGHT_HALF=.066, LIGHT_INNER=3.79, LIGHT_OUTER=27;
export const PULSE_INNER=3.67, PULSE_OUTER=8.4;
export function lanternPlan(sim,p,posts,pillarRadius){
  const {m,def}=sim,s=def.scale,k=m.ak;
  const dx=p.x-m.x,dz=p.z-m.z,aim=Math.atan2(dx,dz),dist=Math.hypot(dx,dz);
  const f={x:m.x,z:m.z,yaw:m.yaw,aim,turn:wrap(aim-m.yaw),wind:1.1,delay:0,rest:1.1,marks:[]};
  const mark=(x,z,r)=>f.marks.push({x,z,r:r*s});
  switch(k){
    case 'beam':
      // Sweep from the nearer bank. Never rotate through the hunter
      // during windup just to start on the other side.
      f.dir=f.turn<0?-1:1;
      f.turn=wrap(f.turn-LIGHT_ARC*f.dir);
      f.rear=!!m.phase && !m.broke.tail;
      f.inner=LIGHT_INNER*s;f.outer=LIGHT_OUTER;
      f.wind=1.29;f.delay=2.4;f.rest=1.25;
      break;
    case 'rain':
      // The empty eye is bait. Once the petals land, step through
      // the spent shards before the last crystal drops.
      f.wind=1.35;f.rest=1.23;
      if(!m.broke.arms){
        for(let i=0;i<6;i++){
          const a=aim+i*Math.PI/3;
          mark(p.x+3.2*s*Math.sin(a),p.z+3.2*s*Math.cos(a),1.69);
        }
        f.eye={x:p.x,z:p.z,r:2.06*s};
        f.delay=.96;
      }else mark(p.x,p.z,1.77);
      break;
    case 'nova':
      f.turn=0;
      f.wind=1.2;f.rest=1.42;
      mark(m.x,m.z,PULSE_INNER);
      if(!m.broke.arms && (m.phase||m.enr)){
        f.ring={inner:PULSE_INNER*s,outer:PULSE_OUTER*s};
        f.delay=1.06;
      }
      break;
    case 'sweep':
      // Swing the tail into one flank instead of spinning the entire fish.
      f.hook=wrap(f.turn-Math.PI);
      f.turn=f.hook*.52;
      mark(m.x+3.04*s*Math.sin(aim),m.z+3.04*s*Math.cos(aim),1.93);
      break;
    case 'charge': {
      const x=Math.sin(aim),z=Math.cos(aim),dot=m.x*x+m.z*z;
      const edge=Math.sqrt(Math.max(0,(sim.R-2)**2-m.x*m.x-m.z*m.z+dot*dot))-dot;
      let travel=Math.max(0,Math.min(16,dist+.8*s,edge));
      const rad=pillarRadius+def.dims.bw*s*.56;
      for(let i=0;i<posts.length;i++){
        if(sim.pd & (1<<i))continue;
        const a=posts[i].x-m.x,b=posts[i].z-m.z,across=a*z-b*x,along=a*x+b*z;
        if(along<=0 || Math.abs(across)>=rad)continue;
        const stop=Math.max(0,along-Math.sqrt(rad*rad-across*across));
        if(stop<travel){travel=stop;f.pillar=i}
      }
      f.lane={travel,width:2.72*s,length:travel+2.68*s};
      f.delay=Math.max(.38,travel/17);f.rest=1.32;
      break;
    }
    case 'bite':
      f.wind=.78;
      mark(m.x+2.59*s*Math.sin(aim),m.z+2.59*s*Math.cos(aim),1.61);
      f.rest=m.broke.head?1.36:.98;
      break;
  }
  return f;
}

export function runLantern(sim,dt){
  const {m}=sim,k=m.ak,f=m.lanternPlan,t=m.t-f.wind;
  const u=Math.min(1,m.t/(f.wind*.82));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  const hit=test=>sim.hurtPlayers(test,m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
  const drop=pts=>{
    hit(q=>pts.some(pt=>Math.hypot(q.x-pt.x,q.z-pt.z)<pt.r));
    for(const pt of pts)sim.burst(k==='bite'?'water':'prism',pt.x,.27,pt.z,pts.length>1?4:10,4,.34);
  };
  if(t<0){
    if((k==='beam'||k==='rain'||k==='nova') && t>=-.48 && t-dt<-.48)sim.sound('slPing');
    return;
  }
  if(!m.flag){
    m.flag=1;
    sim.sound({beam:'slRay',rain:'slShards',nova:'slPulse',charge:'slDive',sweep:'slFan',bite:'slBite'}[k]);
    if(f.marks.length)drop(f.marks);
  }
  if(k==='beam'){
    m.yaw+=f.dir*2*LIGHT_ARC*Math.min(1,t/f.delay);
    if(m.flag===1){
      hit(q=>{
        const x=q.x-f.x,z=q.z-f.z,r=Math.hypot(x,z);
        if(r<f.inner || r>f.outer)return false;
        const a=Math.abs(wrap(Math.atan2(x,z)-m.yaw));
        return a<=LIGHT_HALF || (f.rear && Math.PI-a<=LIGHT_HALF);
      });
      if(t>=f.delay)m.flag=2;
    }
  }else if(f.lane && m.flag===1){
    const l=f.lane,d=l.travel*Math.min(1,t/f.delay),x=Math.sin(f.aim),z=Math.cos(f.aim);
    m.x=f.x+x*d;m.z=f.z+z*d;
    m.moving=2;m.walk+=dt*l.travel/f.delay;
    hit(q=>{
      const a=q.x-m.x,b=q.z-m.z,v=a*x+b*z;
      return v>=0 && v<=l.length-l.travel && Math.abs(a*z-b*x)<l.width/2;
    });
    if(t>=f.delay){
      m.flag=2;
      if(f.pillar!=null && !(sim.pd & (1<<f.pillar)))return sim.slamPillar(f.pillar);
      sim.sound('slWake');sim.burst('water',m.x,.36,m.z,12,5,.36);
    }
  }else if(m.flag===1 && t>=f.delay){
    m.flag=2;
    if(f.eye){drop([f.eye]);sim.sound('slDrop')}
    if(f.ring){
      hit(q=>{const r=Math.hypot(q.x-f.x,q.z-f.z);return r>=f.ring.inner && r<f.ring.outer});
      sim.sound('slHalo');
      for(let i=0;i<12;i++)sim.burst('prism',f.x+Math.sin(i*Math.PI/6)*f.ring.inner,.22,f.z+Math.cos(i*Math.PI/6)*f.ring.inner,2,3,.36);
    }
  }
  if(t>=f.delay+f.rest){
    delete m.lanternPlan;
    sim.finishMonAttack(k);
  }
}
