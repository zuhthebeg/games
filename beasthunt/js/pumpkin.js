// The hollow head draws the burning seeds home. A hot hammer drives them
// the other way. The complete trail is fixed before the first warning.
export function pumpkinChoice(m,d,angle,s,now){
  const facing=Math.abs(angle), close=d<=(m.broke.arms?2.86:4.52)*s;
  if(m.petFocus && !close)return null;
  if(close && facing>1.05)return m.broke.arms || m.last==='sweep'?null:'sweep';
  // Push a hunter hugging the wrists out with the butt, not a blind
  // second swing over their head. A broken maul has only this short jab.
  if(close && (m.broke.arms || (d<2.66*s && m.last==='bite')))return 'stomp';
  // Against someone camping at the head of the hammer, sow BEHIND
  // them. Backpedalling now meets the seeds; stepping in beats all three.
  const ready=!m.petFocus && !m.broke.head && !(m.seedUntil>now);
  if(close && m.last==='bite' && ready)return 'breath';
  if(close)return 'bite';
  if(facing>.72)return null;
  if(ready && m.last!=='breath' && d<=21)return 'breath';
  if(d>=8 && d<=22 && m.last!=='leap')return 'leap';
  if(d>13 && d<=35 && m.last!=='charge')return 'charge';
  return !m.broke.head && d>18 && d<=42 && m.last!=='fireball'?'fireball':null;
}

export function seedPlan(sim,target,pace){
  const {m,def}=sim,s=def.scale,cast=m.ak==='breath',hook=m.ak==='sweep';
  const dx=target.x-m.x,dz=target.z-m.z,a=Math.atan2(dx,dz)-m.yaw;
  const turn=Math.atan2(Math.sin(a),Math.cos(a));
  const jab=m.ak==='stomp';
  const hot=m.enr && !m.petAt && !m.broke.arms && !(m.seedUntil>sim.clock);
  const steps=cast || (m.ak==='bite' && hot)?3:1;
  // World-space distances in units of scale, measured at the low point
  // of each Mixamo excerpt after the spine dip (see pumpkin-seeds.test).
  const distance=Math.hypot(dx,dz);
  const retreatTrap=cast && distance<=4.52*s;
  const reach=cast?distance+(retreatTrap?5.46*s:0):(jab?1.17:hook?(turn<0?2.70:2.97):3.64)*s;
  const gap=cast?-Math.min(2.73*s,reach*.32):2.86*s;
  const r=(cast?1.73:jab?1.75:hook?1.91:2.08)*s;
  const points=[];
  for(let i=0;i<steps;i++){
    const d=reach+i*gap;
    points.push({x:m.x+d*Math.sin(m.yaw+turn),z:m.z+d*Math.cos(m.yaw+turn),r:i?1.61*s:r});
  }
  const wind=Math.max(cast?1.08:.83,(cast?1.3:hook?.98:.95)*pace*(m.enr?.91:1));
  const beat=.48,delay=(steps-1)*beat;
  const rest=(cast?1.12:hook?.96:1.02)*pace+(m.broke.arms?.32:0);
  return {points,turn,wind,beat,delay,rest};
}

export function runSeeds(sim){
  const m=sim.m,f=m.seeds,t=m.t-f.wind,cast=m.ak==='breath';
  if(m.flag<f.points.length){
    const p=f.points[m.flag],due=m.flag*f.beat;
    if(t<due){
      const progress=m.flag?1+(t-due)/f.beat:m.t/f.wind;
      return sim.showTele('circle',p.x,p.z,0,p.r,p.r,progress);
    }
    sim.hideTele();
    // Single ledger for the entire line, including the physical hammer.
    const seed=cast || m.flag>0;
    sim.hurtPlayers(q=>Math.hypot(q.x-p.x,q.z-p.z)<p.r,seed?9:m.atk.dmg,m.x,m.z,false,true);
    sim.sound(seed?['gourdSpit','gourdPop','gourdCoal'][m.flag]:
      m.ak==='stomp'?'gourdStub':m.ak==='sweep'?'gourdHook':'gourdHammer');
    sim.burst(seed?'fire':m.ak==='stomp'?'dust':'spark',p.x,.21,p.z,seed?6:8,4,.36);
    const next=f.points[++m.flag];
    if(next)sim.showTele('circle',next.x,next.z,0,next.r,next.r,0);
  }
  if(t>=f.delay+f.rest){
    delete m.seeds;
    sim.finishMonAttack(m.ak);
  }
}
