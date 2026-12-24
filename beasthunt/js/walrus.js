// Reef Walrus plants a coral paddle to push a broadside across its chest.
// The water travels from that paddle; the opposite edge is never a second hit.
const sat=u=>Math.max(0,Math.min(1,u));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function walrusChoice(m,dist,ad,s){
  const a=Math.abs(ad),d=dist/s,{broke,last}=m;
  if(m.petFocus)return d<4 && a<.55 && last!=='bite'?'bite':null;
  if(a>2.32 && d<4.62 && !broke.tail && last!=='stomp')return 'stomp';
  if(a>.81){
    if(a<2.15 && d<4.35 && !broke.arms && last!=='bite')return 'bite';
    return null;
  }
  if(d>22)return null;
  if(d>4.47){
    // Don't throw a split breaker straight down its own safe channel.
    const inSurf=dist<(broke.tail?9.9:18.9) && a<.36;
    if(inSurf && last!=='breaker' && (!broke.head || Math.abs(Math.sin(ad)*d)>1.71))return 'breaker';
    return last==='charge'?null:'charge';
  }
  // Use the tail to shove off after a slam if the hunter backed out.
  if(last==='stomp')return !broke.tail && d>3.63 && a<.52?'charge':'bite';
  if(m.enr && !broke.arms || last==='bite')return 'stomp';
  return 'bite';
}

export function walrusPlan(sim,p,rate){
  const {m}=sim,{x,z,yaw,ak:k,atk}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw),side=a<0?-1:1;
  const rear=k==='stomp' && Math.abs(a)>2.32 && !m.broke.tail;
  const hook=k==='bite' && Math.abs(a)>.81 && !m.broke.arms;
  const turn=k==='breaker'?0:wrap(a-(rear?side*Math.PI:hook?side*1.39:0));
  const aim=yaw+turn;
  const f={x,z,yaw,aim,s,turn,side,rear,hook,wind:hook?1.08:.97,delay:.19,rest:1.48};
  if(k==='breaker'){
    f.wind=atk.w*rate;f.delay=atk.a;f.rest=atk.r*rate;
  }else if(k==='stomp'){
    f.wind=rear?1.09:1.28;f.rest=rear?1.58:1.86;
    if(!rear && m.enr && !m.broke.arms){
      f.cross=true;
      f.delay=1.24; // 200 ms plant, then the wave travels to the far edge
      f.rest=1.97;
    }
  }else if(k==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.max(2*s,Math.hypot(dx,dz)-2.64*s)));
    f.wind=1.31;f.delay=.31+f.run/(13*s);f.rest=1.76;
  }
  return f;
}

export function walrusLane(m,i){
  const f=m.walrusPlan;
  if(!f || m.state!=='atk' || m.ak==='breaker')return null;
  const {x,z,aim,s,side,wind,delay}=f,t=m.t-wind;
  if(t>=delay)return null;
  const lane=(start,off,len,width,cue,yaw=aim,wait=0)=>({
    x:x+s*(start*Math.sin(yaw)+off*Math.cos(yaw)),
    z:z+s*(start*Math.cos(yaw)-off*Math.sin(yaw)),
    yaw,len:s*len,width:s*width,cue,active:t>=wait,charge:sat(m.t/(wind+wait))
  });
  if(f.cross){
    if(m.broke.arms)return null;
    if(!i)return t<.2?lane(.3,3.08*side,4.78,2.04,'rwPlant'):null;
    const u=sat((t-.2)/(delay-.2)),offset=3.08-7.2*u;
    if(i===1)return lane(1.27,offset*side,3.81,1.36,'rwCross',aim,.2);
    // Indicate unspent water without painting the wake as dangerous.
    if(i===2 && offset> -4.1){
      const path=lane(1.27,(offset-4.12)*side/2,3.81,offset+4.12,'rwPath');
      path.active=false;return path;
    }
    return null;
  }
  if(i)return null;
  if(m.ak==='charge'){
    const front=f.run/s*sat(t/delay),back=Math.max(0,front-1.17);
    const q=lane(.36+back,0,f.run/s+3.22-back,m.broke.head?2.94:3.87,'rwSlide');
    q.reach=(front+3.22-back)*s;
    return q;
  }
  if(f.hook)return lane(.94,0,3.56,2.56,'rwHook',aim+side*1.39);
  if(f.rear)return lane(1.31,0,3.45,3.48,'rwFan',aim+Math.PI);
  if(m.ak==='bite')return lane(.93,0,3.67,m.broke.head?1.95:3.18,'rwTusk');
  return lane(.72,0,4.04,m.broke.arms?2.62:3.92,'rwBelly');
}

export function runWalrus(sim,pillar){
  const {m}=sim,f=m.walrusPlan,k=m.ak,t=m.t-f.wind;
  const u=sat(m.t/(f.wind*.55));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  if(k==='charge' && m.flag!==2){
    const d=f.run*sat(t/f.delay);
    m.x=f.x+Math.sin(f.aim)*d;m.z=f.z+Math.cos(f.aim)*d;
    if(pillar())return;
  }
  if(t<f.delay){
    if(k==='breaker')sim.newAct(k,t,0);
    else {
      const i=f.cross && t>=.2?1:0,q=walrusLane(m,i);
      if(q?.active){
        const sn=Math.sin(q.yaw),cs=Math.cos(q.yaw);
        if(!(m.fired&(1<<i))){
          m.fired|=1<<i;sim.sound(q.cue);
          const at=k==='charge'?0:1.63*f.s;
          sim.burst(f.hook||f.cross&&!i?'crystal':'water',q.x+sn*at,.32,q.z+cs*at,8,4,.38);
        }
        sim.hurtPlayers(p=>{
          const dx=p.x-q.x,dz=p.z-q.z,d=dx*sn+dz*cs;
          return d>=0 && d<=(q.reach??q.len) && Math.abs(dx*cs-dz*sn)<=q.width/2;
        },m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
      }
    }
  }
  m.flag=t<f.delay?1:2;
  if(t>=f.delay+f.rest){
    delete m.walrusPlan;
    if(k==='breaker')delete m.surf;
    sim.finishMonAttack(k);
  }
}
