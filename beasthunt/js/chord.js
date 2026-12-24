// Chord Bat. A call travels along the cave; a tail crystal rings around
// the hunter's last footprint. Neither samples the target again after lock.
const clamp=u=>Math.max(0,Math.min(1,u));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function chordChoice(m,dist,ad,s,p){
  const d=dist/s,a=Math.abs(ad),{last,broke}=m;
  if(m.petFocus)return d<3.9 && a<.54 && last!=='bite'?'bite':null;
  if(a>2.38 && d<4.5 && !broke.tail && last!=='stomp')return 'stomp';
  if(a>.75)return a<2.14 && d<4.14 && !broke.arms && last!=='bite'?'bite':null;
  if(d>22)return null;
  const call=last!=='sonar' && dist<1.35*s+(broke.tail?8:14) &&
    Math.abs(Math.sin(ad)*dist)<(Math.cos(ad)*dist-1.35*s)*Math.tan(broke.arms?.31:.62);
  // Returning to the centre gives a full punish. Camping there after the
  // bat has recovered lets it find you by the last vibration, even deaf.
  const mark=m.chordMark;
  if(mark && !broke.tail && d>2.52 && a<.49 &&
    Math.hypot(p.x-mark.x,p.z-mark.z)<1.05*s)return 'charge';
  if(d>4.28){
    if(call && (last==='charge' || !broke.head || d<8))return 'sonar';
    return last==='charge'?null:'charge';
  }
  if(last==='stomp'){
    if(call)return 'sonar';
    return d>3.64 && a<.43?'charge':'bite';
  }
  if(last==='bite'||m.enr && !broke.tail && last!=='sonar')return 'stomp';
  return 'bite';
}

export function chordPlan(sim,p,rate){
  const {m}=sim,{x,z,yaw,ak:k,atk}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw),side=a<0?-1:1;
  const rear=k==='stomp' && Math.abs(a)>2.38 && !m.broke.tail;
  const hook=k==='bite' && Math.abs(a)>.75 && !m.broke.arms;
  const turn=k==='sonar'?0:wrap(a-(rear?side*Math.PI:hook?side*1.39:0)),aim=yaw+turn;
  const f={x,z,yaw,aim,s,turn,side,rear,hook,wind:hook?1.05:.94,delay:.19,rest:1.43};
  if(k==='sonar'){
    f.wind=atk.w*rate;f.delay=atk.a;f.rest=atk.r*rate;
  }else if(k==='stomp'){
    f.wind=rear?1.08:1.23;f.rest=rear?1.56:1.74;
    if(!rear && m.enr && !m.broke.tail){
      f.ping={x:p.x,z:p.z};
      f.delay=1.29;f.rest=1.92;
    }
  }else if(k==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.max(1.83*s,Math.hypot(dx,dz)-2.42*s)));
    f.wind=1.24;f.delay=.27+f.run/(13*s);f.rest=1.72;
  }
  return f;
}

// The centre goes dark before the rim sounds. No damage in the gap,
// no second hit on someone who took the first, even across a late packet.
export function chordPulse(m){
  const f=m.chordPlan;
  if(!f?.ping || m.state!=='atk' || m.broke.tail)return null;
  const t=m.t-f.wind;
  if(t>=f.delay)return null;
  const rim=t>=.2;
  return {...f.ping,rim,inner:rim?1.85*f.s:0,outer:(rim?5.1:1.85)*f.s,
    active:!rim?t>=0:t>=1.09,charge:clamp(rim?(t-.2)/.89:m.t/f.wind),cue:rim?'cbRim':'cbTap'};
}
export function chordLane(m,i){
  const f=m.chordPlan;
  if(i || !f || f.ping || m.state!=='atk' || m.ak==='sonar')return null;
  const {x,z,aim,s,side,wind,delay}=f,t=m.t-wind;
  if(t>=delay)return null;
  const lane=(start,len,width,cue,yaw=aim)=>({
    x:x+s*start*Math.sin(yaw),z:z+s*start*Math.cos(yaw),
    yaw,len:s*len,width:s*width,cue,active:t>=0,charge:clamp(m.t/wind)
  });
  if(m.ak==='charge'){
    const front=f.run/s*clamp(t/delay),back=Math.max(0,front-1.1);
    const q=lane(.35+back,f.run/s+3.08-back,m.broke.arms?2.84:4.46,'cbRush');
    q.reach=(front+3.08-back)*s;
    return q;
  }
  if(f.hook)return lane(.97,3.46,2.64,'cbHook',aim+side*1.39);
  if(f.rear)return lane(1.19,3.55,2.99,'cbSpike',aim+Math.PI);
  if(m.ak==='bite')return lane(.92,3.62,2.52,'cbFang');
  return lane(.68,3.88,m.broke.arms?2.44:4.13,'cbPalm');
}
export function runChord(sim,pillar){
  const {m}=sim,f=m.chordPlan,k=m.ak,t=m.t-f.wind;
  const u=clamp(m.t/(f.wind*.54));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  if(k==='charge' && m.flag!==2){
    const d=f.run*clamp(t/f.delay);
    m.x=f.x+Math.sin(f.aim)*d;m.z=f.z+Math.cos(f.aim)*d;
    if(pillar())return;
  }
  if(t<f.delay){
    if(k==='sonar')sim.newAct(k,t,0);
    else {
      const q=f.ping?chordPulse(m):chordLane(m,0);
      if(q?.active){
        const bit=q.rim?2:1;
        if(!(m.fired&bit)){
          m.fired|=bit;sim.sound(q.cue);
          if(q.rim){
            for(let i=0;i<8;i++){
              const a=i*Math.PI/4;
              sim.burst('crystal',q.x+q.outer*Math.sin(a),.24,q.z+q.outer*Math.cos(a),2,3,.31);
            }
          }else{
            const at=k==='charge'||f.ping?0:1.76*f.s;
            sim.burst(f.ping||f.rear?'crystal':f.hook?'feather':'dust',
              q.x+Math.sin(q.yaw??0)*at,.27,q.z+Math.cos(q.yaw??0)*at,8,4,.34);
          }
        }
        sim.hurtPlayers(p=>{
          const dx=p.x-q.x,dz=p.z-q.z;
          if(f.ping){
            const r=Math.hypot(dx,dz);
            return r>=q.inner && r<=q.outer;
          }
          const sn=Math.sin(q.yaw),cs=Math.cos(q.yaw),d=dx*sn+dz*cs;
          return d>=0 && d<=(q.reach??q.len) && Math.abs(dx*cs-dz*sn)<=q.width/2;
        },m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
      }
    }
  }
  m.flag=t<f.delay?1:2;
  if(t>=f.delay+f.rest){
    if(f.ping)m.chordMark=f.ping;
    delete m.chordPlan;
    if(k==='sonar')delete m.note;
    sim.finishMonAttack(k);
  }
}
