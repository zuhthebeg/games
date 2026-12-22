// Freeze the hunter's footprint, then heave up the surrounding ice.
// The spent centre is a refuge. Both owners derive the rim from the same disc.
export const HALO_RATIO=2.25;

export function mutantChoice(m,d,angle,s,now){
  const a=Math.abs(angle), near=d<=(m.broke.arms?3.24:4.34)*s;
  if(near && a>1.08)return m.last==='sweep'?null:'sweep';
  if(m.petFocus)return near?'bite':null;
  if(a>.63 && !near)return null;
  const ready=!m.broke.arms && m.last!=='iceHalo' && !(m.haloUntil>now);
  if(near){
    if(m.last && !m.coat && !(m.coatCd>now) && m.last!=='icecoat')return 'icecoat';
    if(ready && (m.coat || m.enr))return 'iceHalo';
    return 'bite';
  }
  if(ready && d<=19)return 'iceHalo';
  if(d>=9 && d<=20 && m.last!=='leap')return 'leap';
  if(d>=8 && d<=31 && m.last!=='spit' && !m.broke.head)return 'spit';
  return d>14 && d<=35 && m.last!=='charge'?'charge':null;
}

export function freezePlan(sim,target,pace){
  const {m,def}=sim,s=def.scale,hook=m.ak==='sweep',halo=m.ak==='iceHalo';
  const yaw=Math.atan2(target.x-m.x,target.z-m.z);
  const diff=yaw-m.yaw,angle=Math.atan2(Math.sin(diff),Math.cos(diff));
  const limit=hook?2.79:1.08,turn=Math.max(-limit,Math.min(limit,angle));
  const reach=(m.broke.arms?1.96:hook?(turn<0?2.49:2.89):3.23)*s;
  const x=halo?target.x:m.x+Math.sin(m.yaw+turn)*reach;
  const z=halo?target.z:m.z+Math.cos(m.yaw+turn)*reach;
  const r=(halo?2.24:m.broke.arms?1.62:hook?2.08:1.94)*s;
  const wind=Math.max(halo?1:.74,(halo?1.26:hook?.91:.82)*pace*(m.enr?.87:1));
  // The fractured crest cannot channel the second pulse.
  const delay=halo && !m.broke.head ? .96:0;
  const rest=(m.atk.r+(m.broke.head?.32:0))*pace;
  return {x,z,turn,r,wind,delay,rest};
}

export function runFreeze(sim){
  const m=sim.m,f=m.freeze,a=m.atk,t=m.t-f.wind;
  const halo=m.ak==='iceHalo',outer=f.r*HALO_RATIO;
  if(t<0)return sim.showTele('circle',f.x,f.z,0,f.r,f.r,m.t/f.wind);
  if(!m.flag){
    m.flag=1;
    sim.hideTele();
    sim.hurtPlayers(p=>Math.hypot(p.x-f.x,p.z-f.z)<f.r,a.dmg,m.x,m.z,false,true);
    sim.sound(halo?'mutCore':m.broke.arms?'mutGrip':m.ak==='sweep'?'mutHook':'mutAxe');
    sim.burst(m.broke.arms?'dust':'ice',f.x,.23,f.z,halo?9:5,4,.39);
  }
  if(f.delay && m.flag===1){
    if(t<f.delay)return sim.showTele('halo',f.x,f.z,0,outer,outer,t/f.delay);
    m.flag=2;
    sim.hideTele();
    sim.hurtPlayers(p=>{
      const d=Math.hypot(p.x-f.x,p.z-f.z);
      return d>=f.r && d<outer;
    },a.dmg,f.x,f.z,false,true);
    sim.sound('mutRim');
    for(let i=0;i<10;i++){
      const u=i*Math.PI/5,d=(outer+f.r)*.5;
      sim.burst('ice',f.x+d*Math.sin(u),.16,f.z+d*Math.cos(u),2,5,.42);
    }
  }
  if(t>=f.delay+a.a+f.rest){
    delete m.freeze;
    sim.finishMonAttack(m.ak);
  }
}
