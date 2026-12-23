// Glass Ray. Each lamp illuminates its own fin. A caustic can only
// form where both beams meet. All light paths lock before the dive.
const sat=x=>Math.max(0,Math.min(1,x));
const ease=x=>sat(x)**2*(3-2*sat(x));
const lamp=side=>side<0?'head':'arms';
export function rayChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad);
  if(m.petFocus)return a<.47 && d<3.95 && m.last!=='bite'?'bite':null;
  if(a>1.2){
    if(!m.broke.tail && d<6.12 && m.last!=='sweep')return 'sweep';
    return null;
  }
  if(a>1.16)return null;
  // Dive out of point-blank pressure after a bite. The exposed
  // near lamp makes a better escape than backing through the wing.
  if(d<4.53){
    if(m.last!=='bite')return 'bite';
    if(m.broke.head && m.broke.arms || m.closeFold)return 'charge';
  }
  if(d<16.7 && m.last!=='refraction' && !(m.broke.head && m.broke.arms))return 'refraction';
  if(a>.86 || d>23)return null;
  if(d>4.4 && (m.last!=='charge'||m.broke.head && m.broke.arms))return 'charge';
  return d<=4.53?'bite':null;
}

export function rayPlan(sim,p,rate){
  const {m}=sim,s=sim.def.scale,k=m.ak,yaw=m.yaw;
  const dx=p.x-m.x,dz=p.z-m.z,b=Math.atan2(dx,dz)-yaw;
  const a=Math.atan2(Math.sin(b),Math.cos(b));
  const side=Math.abs(Math.sin(a))<.06?-(m.lowFin||1):Math.sign(a);
  const offset=k==='sweep'?2.54:k==='bite'?.31:k==='refraction'?.36:0;
  const delta=a-side*Math.min(Math.abs(a),offset);
  const arc=Math.atan2(Math.sin(delta),Math.cos(delta));
  const turn=Math.max(-1.17,Math.min(1.17,arc)),aim=yaw+turn;
  const f={x:m.x,z:m.z,s,yaw,turn,aim,side,wind:1,delay:0,rest:1.4,marks:[]};
  if(!m.petAt){
    m.lowFin=side;
    if(k!=='bite')m.closeFold=k==='refraction' && Math.hypot(dx,dz)<4.53*s;
  }
  const u=Math.sin(aim),v=Math.cos(aim);
  const mark=(x,z,r,at,cue,part=null)=>{
    f.marks.push({x:m.x+s*(x*v+z*u),z:m.z+s*(z*v-x*u),r:r*s,at,cue,part});
    f.delay=at;
  };
  if(k==='refraction'){
    f.wind=m.atk.w*rate;
    f.delay=1.6;f.rest=1.62;
    if(m.enr && !m.broke.head && !m.broke.arms){
      f.delay=2.18;
      f.marks.push({x:p.x,z:p.z,r:1.81*s,at:f.delay,cue:'grFocus',part:'pair'});
    }
  }else if(k==='bite'){
    f.wind=.96;
    mark(0,2.84,1.38,0,'grSnap');
    if(!m.broke[lamp(side)] && !m.petAt)
      mark(side*2.26,2.55,1.41,.4,side<0?'grCold':'grWarm',lamp(side));
  }else if(k==='sweep'){
    f.wind=1.2;f.rest=1.57;
    // Strike with the silk tassel, not a full-body disc.
    for(let i=0;i<5;i++){
      const a=i*.397;
      mark(side*3.65*Math.sin(a),-1-3.65*Math.cos(a),1.62,i*.14,
        i===0?'grSilk':i===4?'grCurl':null,'tail');
    }
  }else if(k==='charge'){
    f.wind=1.38;f.rest=1.68;
    // Stop short of the target, leaving the two lamps within reach.
    const dot=m.x*u+m.z*v;
    const rim=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-m.x*m.x-m.z*m.z))-dot;
    const distance=Math.hypot(dx,dz);
    f.run=Math.max(0,Math.min(21,rim,distance<4.53*s?6.4*s:distance-2.32*s));
    f.delay=Math.max(.51,f.run/16);
  }
  return f;
}

export function unlit(m,q){
  return q.part==='pair'?m.broke.head||m.broke.arms:m.broke[q.part];
}

// Leading edge of the low fin. The lamp shattering mid-pass narrows
// the remaining ribbon on that side, without changing the centreline.
export function rayRibbon(m){
  const f=m.rayPlan,t=m.t-f.wind;
  const edge=m.broke[lamp(f.side)]?1.09:3.62;
  const offset=(edge-1.09)*.5*f.s*f.side,along=.51*f.s+f.run*sat(t/f.delay);
  const u=Math.sin(f.aim),v=Math.cos(f.aim);
  return {x:f.x+offset*v+along*u,z:f.z-offset*u+along*v,yaw:f.aim,
    width:(edge+1.09)*f.s,len:2.47*f.s+f.run*(1-sat(t/f.delay))};
}

export function runRay(sim,pillar){
  const m=sim.m,f=m.rayPlan,k=m.ak,t=m.t-f.wind;
  const hurt=(test,x,z)=>sim.hurtPlayers(test,m.atk.dmg,x,z,!!m.atk.heavy,true);
  m.yaw=f.yaw+f.turn*ease(m.t/(f.wind*.72));
  if(t<0)return;
  if(k==='refraction'){
    for(let i=0;i<2;i++){
      const q=sim.raySheet(i);
      if(!q?.active)continue;
      if(!(m.fired & (1<<i))){
        m.fired|=1<<i;
        sim.sound(i?'grRose':'grBlue');
        sim.burst('water',q.x,.32,q.z,8,4,.43);
      }
      const u=Math.sin(q.yaw),v=Math.cos(q.yaw);
      hurt(p=>{
        const x=p.x-q.x,z=p.z-q.z,l=x*u+z*v;
        return l>=0 && l<=q.len && Math.abs(x*v-z*u)<=q.width/2;
      },q.x,q.z);
    }
    if(f.marks.length && !f.chord && t>=1.18 && !unlit(m,f.marks[0])){
      f.chord=true;sim.sound('grChord');
    }
  }else if(k==='charge' && m.flag!==2){
    if(!m.flag)sim.sound('grGlide');
    const u=Math.sin(f.aim),v=Math.cos(f.aim),d=f.run*sat(t/f.delay);
    m.x=f.x+u*d;m.z=f.z+v*d;
    if(pillar())return;
    const q=rayRibbon(m);
    hurt(p=>{
      const x=p.x-q.x,z=p.z-q.z,l=x*u+z*v;
      return l>=0 && l<=2.47*f.s && Math.abs(x*v-z*u)<=q.width/2;
    },q.x,q.z);
  }
  for(const q of f.marks){
    if(q.done || t<q.at)continue;
    q.done=true;
    if(unlit(m,q))continue;
    if(q.cue)sim.sound(q.cue);
    hurt(p=>Math.hypot(p.x-q.x,p.z-q.z)<q.r,q.x,q.z);
    sim.burst(q.part==='pair'?'prism':'water',q.x,.28,q.z,8,5,.45);
  }
  if(t>=f.delay && m.flag!==2 && (k==='refraction'||k==='charge')){
    sim.sound('grSettle');
    sim.burst('water',m.x,.2,m.z,10,5,.52);
  }
  m.flag=t>=f.delay?2:1;
  if(t>=f.delay+f.rest){
    delete m.rayPlan;
    sim.finishMonAttack(k);
  }
}
