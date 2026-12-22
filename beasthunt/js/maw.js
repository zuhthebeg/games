// The woodcutter plants the cleaver in the forest floor. At range the
// heartcrystal splits the soil along the blade, not along the hunter's path.
export function mawChoice(m,dist,angle,s,clock,food){
  const a=Math.abs(angle),near=(m.broke.arms?3.26:4.18)*s;
  if(!m.petFocus && food && m.last && m.last!=='charge')return 'forage';
  if(dist<=near){
    if(a>1.08)return m.last==='sweep'?null:'sweep';
    if(a<.62 && m.last!=='stomp' && (m.enr || dist>2.94*s || m.last==='bite'))return 'stomp';
    return 'bite';
  }
  if(m.petFocus || a>.55)return null;
  if(!m.broke.arms && dist<=15 && !(m.splitUntil>clock) && m.last!=='stomp')return 'stomp';
  if(food)return 'forage';
  return dist>=9 && dist<=36 && m.last!=='charge'?'charge':null;
}

export function mawChop(sim,target,pace){
  const {m,def}=sim,s=def.scale,heavy=m.ak==='stomp',back=m.ak==='sweep';
  const dx=target.x-m.x,dz=target.z-m.z,d=Math.hypot(dx,dz);
  const diff=Math.atan2(dx,dz)-m.yaw;
  const angle=Math.atan2(Math.sin(diff),Math.cos(diff));
  const limit=back?2.87:heavy?.62:1.08;
  const turn=Math.min(limit,Math.max(-limit,angle)),yaw=m.yaw+turn;
  const broken=!!m.broke.arms;
  const reach=(broken?2.03:heavy?3.4:back?2.32:2.92)*s;
  const r=(broken?1.62:heavy?2.27:back?2.04:1.91)*s;
  const split=heavy && !broken && !m.petAt && (m.enr || d>4.18*s) && !(m.splitUntil>sim.clock);
  const wind=Math.max(.72,(heavy?1.03:back?.87:.78)*(m.enr?.87:1)*pace);
  const rest=(m.atk.r+(m.broke.head?.37:0)+(heavy?.23:0))*pace;
  return {yaw,turn,x:m.x+Math.sin(yaw)*reach,z:m.z+Math.cos(yaw)*reach,r,wind,rest,
    delay:split?.82:0,width:2.4*s,length:Math.max(0,15.6-reach)};
}

export function runChop(sim){
  const m=sim.m,f=m.chop,a=m.atk,t=m.t-f.wind;
  if(t<0)return sim.showTele('circle',f.x,f.z,0,f.r,f.r,m.t/f.wind);
  if(!m.flag){
    m.flag=1;
    sim.hideTele();
    sim.hurtPlayers(p=>Math.hypot(p.x-f.x,p.z-f.z)<f.r,a.dmg,m.x,m.z,!!a.heavy,true);
    sim.sound(m.broke.arms?'mawHaft':m.ak==='sweep'?'mawHook':a.heavy?'mawPlant':'mawSlice');
    sim.burst('loam',f.x,.18,f.z,a.heavy?10:5,4,.4);
  }
  if(f.delay && m.flag===1){
    if(t<f.delay)return sim.showTele('rect',f.x,f.z,f.yaw,f.width,f.length,t/f.delay);
    m.flag=2;
    sim.hideTele();
    const x=Math.sin(f.yaw),z=Math.cos(f.yaw);
    // One hit budget across the plant and fissure, even for two owners.
    sim.hurtPlayers(p=>{
      const u=p.x-f.x,v=p.z-f.z,along=u*x+v*z;
      return along>=0 && along<f.length && Math.abs(u*z-v*x)<f.width/2;
    },a.dmg*.72,f.x,f.z,false,true);
    sim.sound('mawSplit');
    for(let i=0;i<6;i++){
      const d=(i+.5)*f.length/6;
      sim.burst(i%2?'crystal':'loam',f.x+x*d,.17,f.z+z*d,3,4,.35);
    }
  }
  if(t>=f.delay+a.a+f.rest){
    delete m.chop;
    sim.finishMonAttack(m.ak);
  }
}
