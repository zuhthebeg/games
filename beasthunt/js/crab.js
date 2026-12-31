// Bastion Crab. The rampart shields the front, but is itself exposed.
// Positions, broken parts and the second beat are committed at the tell.
export function crabChoice(m,d,angle,s,now){
  const r=d/s,a=Math.abs(angle),claws=!m.broke.arms,fort=!m.broke.tail;
  if(m.petFocus)return a<.52 && r<4.15?'bite':null;
  if(r>6.3){
    if(fort && d<34 && m.last!=='mortar' && !(m.salvoUntil>now))return 'mortar';
    if(d<19 && m.last!=='scuttle')return 'scuttle';
    return null;
  }
  if(a>1.04){
    if(a<2.35 && r>3.85 && m.last!=='scuttle')return 'scuttle';
    if(a>=2.35)return fort && !(m.keepUntil>now)?'shell':null;
    return claws && m.last!=='sweep'?'sweep':null;
  }
  if(fort && !(m.keepUntil>now) && (m.last==='stomp'||m.enr && m.last==='bite'))return 'shell';
  if(r>4.45){
    if(fort && !(m.salvoUntil>now))return 'mortar';
    return m.last!=='scuttle'?'scuttle':null;
  }
  // A hunter still pressing the gate gets the shoulder, not another
  // stationary jab. Crossing behind the keep leaves it turning instead.
  if(m.last==='shell' && a<.54 && r>2.1)return 'scuttle';
  if(m.last==='bite')return 'stomp';
  if(claws && a>.65 && m.last!=='sweep')return 'sweep';
  return 'bite';
}

const right=Math.PI/2;
export function crabPlan(sim,p,pace,posts,pillarRadius){
  const {m,def}=sim,k=m.ak,s=def.scale;
  const dx=p.x-m.x,dz=p.z-m.z,yaw=Math.atan2(dx,dz);
  const side=Math.sin(yaw-m.yaw)<0?-1:1;
  const face=k==='shell'?m.yaw:k==='scuttle'||k==='sweep'?yaw-side*right:yaw;
  const a=face-m.yaw;
  const f={x:m.x,z:m.z,yaw:m.yaw,turn:Math.atan2(Math.sin(a),Math.cos(a)),side,
    wind:Math.max(.82,.94*pace),delay:0,rest:1.05,marks:[],lanes:[]};
  const spot=(x,z,r)=>({x:m.x+s*(x*Math.cos(face)+z*Math.sin(face)),
    z:m.z+s*(z*Math.cos(face)-x*Math.sin(face)),r:r*s});
  const broadside=sign=>({...spot(sign*1.38,0,0),yaw:face+sign*right,width:4.18*s,length:(m.broke.arms?2.36:5.15)*s});
  switch(k){
    case 'shell':
      f.wind=2.08;
      f.lanes.push(broadside(-1),broadside(1));
      if(m.enr && !m.broke.arms){
        f.delay=.98;
        f.gate={...spot(0,1,0),yaw:face,width:3.56*s,length:4.44*s};
      }
      f.rest=1.58;
      break;
    case 'mortar': {
      // A crossbar, never scattered random circles. Step toward or
      // away from the keep; after eye loss the spotting wings go dark.
      const z=Math.hypot(dx,dz)/s;
      for(const i of m.broke.head?[0]:[0,-1,1])f.marks.push(spot(i*3.27,z,1.81));
      f.launch=.59;
      f.wind=1.53;
      f.rest=m.broke.head?1.46:1.09;
      break;
    }
    case 'scuttle': {
      // A finite sideways run. End at the arena edge, not beyond it.
      const ux=Math.sin(yaw),uz=Math.cos(yaw),dot=m.x*ux+m.z*uz;
      const edge=Math.sqrt(Math.max(0,(sim.R-2)**2-m.x*m.x-m.z*m.z+dot*dot))-dot;
      f.distance=Math.max(0,Math.min(15,Math.hypot(dx,dz)+1.4*s,edge));
      // Lock the first standing column into the telegraph. A crab
      // baited into it cannot slide through and hit the far side.
      const radius=pillarRadius+def.dims.bw*s*.56;
      for(let i=0;i<posts.length;i++){
        if(sim.pd & (1<<i))continue;
        const x=posts[i].x-m.x,z=posts[i].z-m.z;
        const along=x*ux+z*uz,across=x*uz-z*ux;
        if(along<=0 || Math.abs(across)>=radius)continue;
        const stop=Math.max(0,along-Math.sqrt(radius*radius-across*across));
        if(stop<f.distance){f.distance=stop;f.pillar=i}
      }
      f.delay=Math.max(.34,f.distance/18);
      f.wind=1.11;
      f.lanes.push({x:m.x,z:m.z,yaw,width:3.72*s,length:f.distance+2.38*s});
      f.rest=1.24;
      break;
    }
    case 'sweep':
      f.wind=1.09;
      f.lanes.push(broadside(side));
      break;
    case 'stomp':
      if(m.broke.arms){
        f.marks.push(spot(0,2.82,1.54));
        f.rest=1.49;
      }else for(const sign of [-1,1])f.marks.push(spot(sign*1.24,3.33,1.71));
      break;
    case 'bite':
      f.wind=Math.max(.73,.82*pace);
      f.marks.push(spot(0,3.32,m.broke.arms?1.36:1.78));
      if(m.broke.arms)f.rest=1.37;
      break;
  }
  return f;
}

export function inCrabLane(l,q,lo=0,hi=l.length){
  const x=q.x-l.x,z=q.z-l.z,s=Math.sin(l.yaw),c=Math.cos(l.yaw);
  const along=x*s+z*c;
  return along>=lo && along<=hi && Math.abs(x*c-z*s)<l.width/2;
}

export function runCrab(sim,dt){
  const {m}=sim,k=m.ak,f=m.crabPlan,t=m.t-f.wind;
  const u=Math.min(1,m.t/(f.wind*.69));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  const hit=test=>sim.hurtPlayers(test,m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
  const spray=l=>{
    for(let i=1;i<=5;i++){
      const r=i*l.length/5;
      sim.burst('water',l.x+Math.sin(l.yaw)*r,.2,l.z+Math.cos(l.yaw)*r,3,4,.31);
    }
  };
  if(t<0){
    if(k==='shell'){
      if(m.t>=.4 && !m.guard){m.guard=1;sim.sound('bcLock')}
      if(t>=-.46 && t-dt<-.46)sim.sound('bcPrime');
    }
    if(f.launch && m.t>=f.launch && !m.fired){m.fired=1;sim.sound('bcLaunch')}
    return;
  }
  if(!m.flag){
    m.flag=1;
    delete m.guard;
    if(k==='scuttle')sim.sound('bcRun');
    else if(f.lanes.length){
      hit(q=>f.lanes.some(l=>inCrabLane(l,q)));
      sim.sound(k==='shell'?'bcSalvo':'bcSlash');
      f.lanes.forEach(spray);
    }else{
      hit(q=>f.marks.some(pt=>Math.hypot(q.x-pt.x,q.z-pt.z)<pt.r));
      sim.sound(k==='mortar'?'bcSplash':k==='stomp'?'bcSlam':'bcSnap');
      for(const pt of f.marks)sim.burst('water',pt.x,.2,pt.z,10,5,.39);
    }
  }
  if(f.gate && m.flag===1 && t>=f.delay){
    m.flag=2;
    hit(q=>inCrabLane(f.gate,q));
    sim.sound('bcSnap');
    spray(f.gate);
  }
  if(k==='scuttle' && m.flag===1){
    const l=f.lanes[0],d=f.distance*Math.min(1,t/f.delay);
    m.x=f.x+Math.sin(l.yaw)*d;m.z=f.z+Math.cos(l.yaw)*d;
    m.moving=2;m.walk+=dt*f.distance/f.delay;
    hit(q=>inCrabLane(l,q,d,d+l.length-f.distance));
    if(t>=f.delay){
      m.flag=2;
      if(f.pillar!=null && !(sim.pd & (1<<f.pillar)))return sim.slamPillar(f.pillar);
      sim.sound('bcBrake');
      sim.burst('water',m.x,.2,m.z,12,4,.37);
    }
  }
  if(t>=f.delay+f.rest){
    delete m.crabPlan;
    sim.finishMonAttack(k);
  }
}

// One clock drives both the weak point and the animated claw sockets.
export const PRY_TIME = 2.1;
export function clawSpread(m) {
  if (!(m.pry>0) || m.broke.arms || m.state==='dead' || m.state==='topple') return 0;
  // Return control to the committed tell before its active frames.
  const tell=m.state==='atk' && m.crabPlan ? (m.crabPlan.wind-m.t-.18)/.24 : 1;
  return Math.max(0, Math.min(1, (PRY_TIME-m.pry)/.12, m.pry/.22, tell));
}

// Unitless impact model. Incidence is relative to the frontal armour, not
// camera yaw. No durability, additional rolls or client-supplied outcome.
export function crabImpact(m,p,part,id,x,z) {
  if (part!=='arms' && part!=='head') return null;
  const open=clawSpread(m)>.45 || m.broke.arms || m.state==='topple';
  if (p.weapon==='hm' && id==='bat' && part==='arms' && !open) {
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    const centre=d<.08 || (dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))>.78*d;
    if (centre && p.frac>=.55) return {kind:'pry',fracture:m.guard?2.6:1.25};
    return {kind:'graze'};
  }
  const lance=p.weapon==='ln' && /^light:[012]$/.test(id);
  const sword=p.weapon==='gs' && (id?.startsWith('light:') || id==='heavy' || id==='heavyFull');
  if (!lance && !sword) return null;
  if (open) return {kind:'pierce',factor:lance?1.25:1.1};
  if (part!=='arms') return null;
  const dx=p.x-m.x,dz=p.z-m.z;
  const normal=(dx*Math.sin(m.yaw)+dz*Math.cos(m.yaw))/(Math.hypot(dx,dz)||1);
  const edge=Math.min(1,Math.max(0,((p.tier||1)-1)/14));
  // Straight thrust into the seam. Higher tiers accept a wider approach.
  if (lance && normal>.968-.041*edge && !m.guard) return {kind:'pierce',factor:1.18};
  if (sword && (id==='heavy'||id==='heavyFull')) return {kind:'stick',fracture:1.55};
  if (sword && !m.guard && edge>=.65 && normal>.997-.055*edge) return null;
  return {kind:'bounce',factor:.52};
}

export function crabSlide(m,scale,hit) {
  // Linear size already divides bat velocity once. Two further powers
  // give relative volume, with limits to keep the beast within follow-up reach.
  const mass=Math.max(.7,Math.min(1.6,(scale/1.25)**2));
  const moving=m.state==='chase'||m.state==='flinch'||(m.state==='atk'&&m.ak==='scuttle');
  return (hit?.kind==='graze'?.18:moving?.92:.36)/mass;
}

export function recoilView(p) {
  if (p.state!=='atk' || p.shellAt==null) return p;
  const elapsed=Math.max(0,p.t-p.shellAt);
  // Pause at contact, then pull the weapon off the shell in 110ms.
  const u=Math.min(1,Math.max(0,(elapsed-.025)/.11));
  return {...p,t:p.shellAt*(1-u*(2-u))};
}
