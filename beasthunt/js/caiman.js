// Volt Caiman. A wet jaw conducts through the planted electrode on
// ONE bank. Walk back through the spent bite or dodge against the flow.
const clamp=x=>Math.min(1,Math.max(0,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
export function caimanChoice(m,dist,ad,s){
  const a=Math.abs(ad),d=dist/s,{broke,last}=m;
  if(m.petFocus)return d<4 && a<.46 && last!=='bite' && last!=='fork'?'bite':null;
  if(a>2.43 && d<5.68 && !broke.tail && last!=='stomp')return 'stomp';
  if(a>.88)return a<2.09 && d<4.53 && !broke.arms && last!=='stomp'?'stomp':null;
  if(d>22)return null;
  if(d>4.85){
    if(a<.39 && d<=16 && last!=='fork' && !(broke.head && d>8 && last!=='charge'))return 'fork';
    return 'charge';
  }
  if(m.wetBank)return 'bite';
  if(a>.47 && !broke.arms && last!=='stomp')return 'stomp';
  // Staying under the chin after dodging draws a slam, while backing
  // past the snout invites a short rush. Reconnect the channels only
  // once the forefeet have grounded the body again.
  if(last==='bite')return d>4.22?'charge':'stomp';
  if(last==='stomp' && a<.38 && d>1.73)return 'fork';
  return 'bite';
}

export function caimanPlan(sim,p,wet){
  const {m}=sim,{x,z,yaw,ak:k,broke}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw),side=a<0?-1:1;
  const rear=k==='stomp' && Math.abs(a)>2.43 && !broke.tail;
  const hook=k==='stomp' && !rear && Math.abs(a)>.47 && !broke.arms;
  const flow=k==='bite' && !broke.arms && !m.petAt && !!(wet || m.enr);
  const turn=wrap(a-(rear?Math.PI:hook?side*1.15:0)),aim=yaw+turn;
  const f={x,z,yaw,s,turn,aim,side,rear,hook,flow,wind:1.04,delay:flow?1.72:.19,rest:flow?1.85:1.43};
  if(k==='stomp'){
    f.wind=rear?1.18:hook?1.11:1.22;f.rest=1.64;
  }else if(k==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.hypot(dx,dz)-3.1*s));
    f.wind=1.34;f.delay=.24+f.run/(12*s);f.rest=1.8;
  }
  return f;
}

// Identical world-space strips drive the tell and the owner's contact.
// Breaking an electrode mid-wave grounds every remaining step immediately.
export function caimanLane(m,i){
  const f=m.caimanPlan;
  if(!f || m.state!=='atk' || i>3)return null;
  const {x,z,s,aim,side,wind,delay}=f,t=m.t-wind;
  if(t>=delay)return null;
  const sn=Math.sin(aim),cs=Math.cos(aim);
  const lane=(u,v,len,width,cue,yaw=aim,when=0)=>({
    x:x+s*(cs*u+sn*v),z:z+s*(cs*v-sn*u),yaw,len:s*len,width:s*width,cue,
    active:t>=when,charge:clamp(when?(t+.3)/(when+.3):m.t/wind)
  });
  if(i){
    const when=.84+(i-1)*.33;
    if(!f.flow || m.broke.arms || t>=when+.22)return null;
    return lane(side*(1.25+(i-1)*1.9),2.96,1.9,3.58,['','vcRoot','vcRun','vcTip'][i],aim+side*Math.PI/2,when);
  }
  if(m.ak==='charge'){
    const d=f.run/s*clamp(t/delay),back=Math.max(0,d-1.2);
    const q=lane(0,.71+back,f.run/s+3.52-back,m.broke.head?2.41:3.41,'vcRush');
    q.reach=(d+3.52-back)*s;
    return q;
  }
  if(t>=.19)return null;
  if(f.rear)return m.broke.tail?null:lane(0,-1.13,4.61,2.94,'vcPaddle',aim+Math.PI);
  if(f.hook)return m.broke.arms?null:lane(side*.75,.36,3.87,2.72,'vcRake',aim+side*1.15);
  return m.ak==='bite'?lane(0,1.05,m.broke.head?3.42:3.87,2.5,'vcSnap'):lane(0,.97,3.86,3.32,'vcSlam');
}

export function runCaiman(sim,pillar){
  const {m}=sim,f=m.caimanPlan,k=m.ak,t=m.t-f.wind;
  const u=clamp(m.t/(f.wind*.56));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  if(k==='charge' && m.flag!==2){
    const d=f.run*clamp(t/f.delay);
    m.x=f.x+Math.sin(f.aim)*d;m.z=f.z+Math.cos(f.aim)*d;
    if(pillar())return;
  }
  if(t<f.delay){
    for(let i=0;i<(f.flow?4:1);i++){
      const q=caimanLane(m,i);
      if(!q?.active)continue;
      const sn=Math.sin(q.yaw),cs=Math.cos(q.yaw);
      if(!(m.fired & (1<<i))){
        m.fired|=1<<i;
        sim.sound(q.cue);
        const d=k==='charge'?3*f.s:q.len*(i?.5:.68);
        sim.burst(i?'thunder':'water',q.x+sn*d,.22,q.z+cs*d,6,4,.32);
      }
      sim.hurtPlayers(p=>{
        const dx=p.x-q.x,dz=p.z-q.z,d=dx*sn+dz*cs;
        return d>=0 && d<=(q.reach??q.len) && Math.abs(dx*cs-dz*sn)<=q.width/2;
      },m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
    }
  }
  m.flag=t<f.delay?1:2;
  if(t>=f.delay+f.rest){
    delete m.caimanPlan;
    sim.finishMonAttack(k);
  }
}
