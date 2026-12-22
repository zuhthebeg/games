// A mantis hunts with the nearer blade. An intact, enraged pair closes
// like scissors; crossing back into the spent cut is safe. No live tracking.
export function reaperChoice(m,dist,ad,s,clock){
  const angle=Math.abs(ad);
  if(dist<=(m.broke.arms?3.2:3.95)*s){
    if(angle>1.23)return m.last==='sweep'?null:'sweep';
    if(m.last==='bite' && angle<.68)return 'stomp';
    if(m.last==='stomp' && dist>3.1*s && angle<.4 && !m.petFocus && !(m.fanUntil>clock))return 'reap';
    return 'bite';
  }
  if(!m.petFocus && dist<=16 && angle<.43 && m.last!=='reap' && !(m.fanUntil>clock))return 'reap';
  return null;
}

export function makeCut(sim,target,pace,pattern){
  const {m,def}=sim,s=def.scale,k=m.ak,a=m.atk;
  const yaw=Math.atan2(target.x-m.x,target.z-m.z);
  const angle=Math.atan2(Math.sin(yaw-m.yaw),Math.cos(yaw-m.yaw));
  const side=angle<0?-1:1, tail=k==='sweep', single=k==='bite';
  const paired=single && m.enr && !m.broke.arms && !m.petAt;
  const mark=(bearing,d,r)=>({x:m.x+Math.sin(bearing)*d*s,z:m.z+Math.cos(bearing)*d*s,r:r*s});
  // The tail stays on its own half, even when the hunter is directly behind.
  const first=tail?mark(m.yaw+side*Math.min(2.55,Math.max(1.86,Math.abs(angle))),m.broke.tail?1.86:2.68,m.broke.tail?1.54:2.22):
    single?mark(m.yaw+side*.57,2.57,m.broke.arms?1.78:2.32):
    mark(m.yaw,def.dims.headZ*.8,k==='reap'?pattern.slam:m.broke.arms?1.88:2.5);
  const second=paired?mark(m.yaw-side*.57,2.57,2.32):null;
  const wind=Math.max(.7,(single?.81:a.w)*(m.enr?.85:1)*pace);
  const rest=(a.r+(m.broke.head?.32:0)+(paired?.35:0))*pace;
  return {first,second,side,wind,rest,delay:paired?.91*pace:0,
    lines:k==='reap'?sim.reapLines():0,yaw:m.yaw};
}

// Same function for the preview and the erupted zones, including wall clipping.
// Send only the locked centre, heading and count over the wire.
export function forSpikes(sim,f,pattern,visit){
  const {spread,spikes,lead,gap,delay,step,r}=pattern;
  for(let i=0;i<f.lines;i++){
    const a=f.yaw+(i-(f.lines-1)/2)*spread;
    for(let j=0;j<spikes;j++){
      const d=lead+j*gap;
      const pt={x:f.first.x+Math.sin(a)*d,z:f.first.z+Math.cos(a)*d,r,d:delay+j*step,chime:i===0 && j===0};
      sim.clampArena(pt,sim.R-1);
      visit(pt);
    }
  }
}

export function runCut(sim,pattern){
  const m=sim.m,f=m.cut,k=m.ak,a=m.atk;
  const tell=(p,u)=>sim.showTele('circle',p.x,p.z,0,p.r,p.r,u);
  const strike=(p,cue)=>{
    sim.hideTele();
    sim.hurtPlayers(q=>Math.hypot(q.x-p.x,q.z-p.z)<p.r,a.dmg,m.x,m.z,!!a.heavy,true);
    sim.sound(cue);
    sim.burst('crystal',p.x,.25,p.z,a.heavy?15:8,5,.41);
  };
  if(m.t<f.wind)return tell(f.first,m.t/f.wind);
  if(!m.flag){
    m.flag=m.fired=1;
    strike(f.first,k==='bite'?'glassCut':k==='sweep'?'glassClub':'glassPlant');
    if(f.lines)forSpikes(sim,f,pattern,pt=>(m.zones ||= []).push({...pt,t:0,k:'spike',dmg:a.dmg*.8,heavy:true,
      fx:'crystal',c:0xc79bff,sc:0xd6b8ff,se:0x5a2aa0}));
  }
  if(f.second && m.flag===1){
    if(m.t<f.wind+f.delay)return tell(f.second,(m.t-f.wind)/f.delay);
    m.flag=2;
    strike(f.second,'glassReturn');
  }
  if(m.t>=f.wind+f.delay+a.a+f.rest){
    delete m.cut;
    sim.finishMonAttack(k);
  }
}
