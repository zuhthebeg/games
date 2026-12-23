// The old guardian stamps a furrow. In rage the two banks of that
// furrow flower AFTER the thorns pass: step aside, then cut back in.
function furrow(m,s,root){
  const count=m.broke.arms?root.n-2:root.n;
  const gap=Math.min(root.gap,1.92*root.r*s);
  return {count,gap,span:(count-1)*gap};
}
export function stagChoice(m,d,angle,s,now,root){
  const off=Math.abs(angle), near=d<3.55*s;
  if(m.petFocus)return near && off<.68?'bite':null;
  const ring=!(m.gardenUntil>now) && m.last!=='bloom';
  if(off>2.12)return ring && d>3.8*s && d<7.6*s?'bloom':null;
  if(near){
    // Once it has stamped, even a hunter hugging the shoulder has a
    // choice: stay under the crown, or withdraw through the broken gate.
    if(ring && m.last==='stomp' && d>2*s)return 'bloom';
    if(ring && m.enr && !m.broke.head && m.last==='bite' && d>=2*s)return 'roots';
    if(!m.broke.head && m.last!=='sweep' && off>.62)return 'sweep';
    if(off>1)return null;
    if(!m.broke.arms && m.last==='bite')return 'stomp';
    if(m.last==='bite' && !m.broke.head)return 'sweep';
    return 'bite';
  }
  if(ring && d<7.45*s && (off>.7 || m.last==='roots' || m.last==='stomp'))return 'bloom';
  if(off>.94)return null;
  if(d<4.7*s && !m.broke.arms && m.last!=='stomp')return 'stomp';
  if(d<Math.min(18,3.2*s+furrow(m,s,root).span+root.r*s) && !(m.gardenUntil>now) && m.last!=='roots')return 'roots';
  if(d>=7*s && d<21 && m.last!=='leap' && !m.broke.arms)return 'leap';
  if(d>=9 && d<34 && m.last!=='charge')return 'charge';
  return null;
}

export function stagPlan(sim,target,pace,root,bloom){
  const {m,def}=sim,k=m.ak,s=def.scale;
  const dx=target.x-m.x,dz=target.z-m.z;
  const yaw=Math.atan2(dx,dz),a=yaw-m.yaw;
  const turn=Math.atan2(Math.sin(a),Math.cos(a)),side=turn<0?-1:1;
  const f={yaw:m.yaw,turn:k==='bloom' && Math.abs(turn)>2.12?0:turn,side,
    wind:1.08*pace,delay:0,rest:1.15*pace};
  if(k==='charge'){
    // Use the common pillar/wall collision, but commit to the angle and
    // speed at the time of the call, including across the end of rage.
    f.wind=Math.max(.92,m.atk.w*pace);
    f.rest=m.atk.r*pace;
    f.delay=m.atk.a;
    f.speed=23*(m.enr?1.15:1);
    f.r=1.15*s+.7;
    f.length=f.speed*f.delay+def.dims.headZ*s+f.r;
  }else if(k==='roots'){
    f.wind=Math.max(.94,1.15*pace);
    const {count,gap,span}=furrow(m,s,root);
    // Keep the leading spike on line at every body size. No homing on a
    // client's current hunter and no piling up spikes along the wall.
    f.count=count;f.gap=gap;
    f.start=Math.min(3.2*s,Math.max(2*s,Math.hypot(dx,dz)-span));
    f.banks=m.enr && !m.broke.head;
    f.delay=(f.count-1)*root.step+(f.banks?.94:0);
    f.rest=1.26;
  }else if(k==='bloom'){
    f.wind=1.42*pace;
    f.rings=m.phase?2:1;
    f.gate=!!m.broke.head;
    f.delay=(f.rings-1)*bloom.gap2;
  }else if(k==='leap'){
    f.wind=Math.max(.89,1.04*pace);
    f.delay=.71;f.x=target.x;f.z=target.z;
    sim.clampArena(f,sim.R-2);
    f.fromX=m.x;f.fromZ=m.z;f.r=2.65*s;
  }else{
    const jab=k==='bite',hook=k==='sweep';
    f.wind=Math.max(.7,(jab?.78:hook?.94:1.06)*pace);
    f.rest=(jab?(m.broke.head?1.21:.89):1.16)*pace;
    const reach=(jab?(m.broke.head?1.94:2.4):hook?2.52:2.26)*s;
    f.x=m.x+Math.sin(yaw)*reach;f.z=m.z+Math.cos(yaw)*reach;
    f.r=(jab?1.35:hook?1.71:2.46)*s;
  }
  return f;
}

// Schedule directly into the existing zone pool: damage, warning rings
// and late snapshots all use the same radii and centres, including edges.
function garden(sim,f,dt,root,bloom){
  const {m,def}=sim,s=def.scale,yaw=f.yaw+f.turn;
  const plant=(a,d,offset,at,r,bind,chime)=>{
    const x=m.x+Math.sin(a)*d+Math.cos(a)*offset,z=m.z+Math.cos(a)*d-Math.sin(a)*offset;
    if(Math.hypot(x,z)>sim.R-1)return false;
    sim.zone({k:bind?'spike':'bloom',garden:true,x,z,r,d:at,t:m.t-dt,
      dmg:m.atk.dmg,heavy:!bind,root:bind,fx:bind?'loam':'poison',
      c:bind?0xd1a05d:0xb8ff6a,sc:0x6b4a2a,se:0x2f6a10,chime});
    return true;
  };
  if(f.rings){
    for(let j=0;j<f.rings;j++){
      let cue=true;
      for(let i=0;i<bloom.n;i++){
        // A broken rack leaves an actual avenue straight to the lowered
        // head. Do not redistribute the remaining buds across that gap.
        if(f.gate && (i===0 || i===bloom.n/2))continue;
        const a=yaw+(i+(f.gate?0:j*.5))*2*Math.PI/bloom.n;
        if(plant(a,(j?bloom.R2:bloom.R)*s,0,f.wind+j*bloom.gap2,bloom.r*s,0,cue))cue=false;
      }
    }
  }else{
    for(let i=0;i<f.count;i++){
      plant(yaw,f.start+f.gap*i,0,f.wind+root.step*i,root.r*s,root.hold,i%3===0);
    }
    if(f.banks){
      let cue=true;
      for(let i=0;i<f.count;i++)for(const side of [-1,1]){
        if(plant(yaw,f.start+f.gap*i,side*3.02*s,f.wind+f.delay,1.52*s,0,cue))cue=false;
      }
    }
  }
}

export function runStag(sim,dt,root,bloom){
  const {m}=sim,f=m.grovePlan,k=m.ak,t=m.t-f.wind;
  const u=Math.min(1,m.t/(.73*f.wind));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(f.count || f.rings){
    if(!m.flag){
      // The central path fires first. The green banks use their own
      // later fill and cannot damage a hunter caught by the first root.
      garden(sim,f,dt,root,bloom);
      m.flag=1;
    }
    if(m.flag===1 && t>=-.32){
      sim.sound(f.rings?'stagBud':'stagPaw');m.flag=2;
    }
  }else if(!m.flag){
    if(t<f.delay)sim.showTele('circle',f.x,f.z,0,f.r,f.r,m.t/(f.wind+f.delay));
    if(t<0)return;
    if(k==='leap'){
      const v=Math.min(1,t/f.delay);
      if(!m.air){m.air=1;sim.sound('stagPaw')}
      m.x=f.fromX+(f.x-f.fromX)*v;m.z=f.fromZ+(f.z-f.fromZ)*v;
      m.y=4*v*(1-v)*3.86;
      if(v<1)return;
      delete m.air;
    }
    sim.hideTele();
    const hoof=k==='leap'||k==='stomp';
    sim.hurtPlayers(p=>Math.hypot(p.x-f.x,p.z-f.z)<f.r,m.atk.dmg,m.x,m.z,hoof,true);
    sim.sound(hoof?'stagHoof':k==='bite'?'stagJab':'stagRake');
    sim.burst(hoof?'loam':'dust',f.x,hoof?.18:1.18,f.z,7,4,.32);
    m.flag=1;
  }
  if(t>=f.delay+f.rest){
    delete m.grovePlan;
    sim.finishMonAttack(k);
  }
}
