// Sand-tail: pry the guard apart with two widely planted pincers.
// Once enraged it also drives its stinger through the gap, AFTER the slam.
export function scorpChoice(m,d,angle,s,now){
  const off=Math.abs(angle),r=d/s;
  if(m.petFocus)return off<.5 && r<3.55?'bite':null;
  if(off>1.15){
    return !m.broke.tail && r<4.65 && m.last!=='sweep'?'sweep':null;
  }
  const drill=d<26 && !(m.sinkUntil>now);
  // If the hunter camps under the shield after a slam, loosen the
  // sand under them. A cut barb can only churn sand at a distance.
  if(drill && !m.broke.tail && (m.last==='stomp' || m.broke.arms && m.last==='bite') && r<3.96)return 'whirl';
  const stab=r<(m.broke.tail?6:m.phase?10:8.5);
  if(r<3.96){
    if(!m.broke.arms && m.last!=='stomp' && (off>.42 || m.last==='bite' || m.enr))return 'stomp';
    if(m.last==='bite' && off<.26 && r>2.5)return 'sting';
    return 'bite';
  }
  if(drill && r>4.25 && (!stab || m.last==='sting' || m.phase && m.last==='charge'))return 'whirl';
  if(stab && off<.22 && m.last!=='sting')return 'sting';
  if(d>=10 && d<33 && m.last!=='charge')return 'charge';
  return null;
}

export function scorpPlan(sim,p,pace,sting,whirl){
  const {m,def}=sim,s=def.scale,k=m.ak;
  // A fully raised sting can only fire along the spine. Sidestep the body.
  const yaw=k==='sting'?m.yaw:Math.atan2(p.x-m.x,p.z-m.z),a=yaw-m.yaw;
  const turn=Math.atan2(Math.sin(a),Math.cos(a));
  const f={yaw:m.yaw,turn,wind:Math.max(.94,1.06*pace),delay:0,rest:1.2,marks:[]};
  const spot=(x,z,r)=>({x:m.x+(Math.sin(yaw)*z+Math.cos(yaw)*x)*s,
    z:m.z+(Math.cos(yaw)*z-Math.sin(yaw)*x)*s,r:r*s});
  const line=length=>({x:m.x,z:m.z,yaw,length:length*s,width:2*sting.w*s});
  if(k==='charge'){
    f.speed=23*(m.enr?1.15:1);
    f.delay=m.atk.a;f.r=(def.dims.armX+.85)*s+.7;
    f.length=f.speed*f.delay+(def.dims.headZ+1.15)*s+.7;
  }else if(k==='whirl'){
    const pit={x:p.x,z:p.z,r:whirl.r*s};
    sim.clampArena(pit,sim.R-2);
    f.marks.push(pit);
    if(m.phase && !m.broke.tail){
      // Only the authority selects a second hunter. At the wall choose
      // the inward tangent. The two pull fields must not stack.
      const gap=2*whirl.pr*s+.3;
      const other=sim.players.find(q=>q.state!=='dead' && Math.hypot(q.x-pit.x,q.z-pit.z)>gap);
      const sign=pit.x*Math.cos(yaw)-pit.z*Math.sin(yaw)>0?-1:1;
      const b=other?{x:other.x,z:other.z,r:pit.r}:
        {x:pit.x+sign*gap*Math.cos(yaw),z:pit.z-sign*gap*Math.sin(yaw),r:pit.r};
      if(Math.hypot(b.x,b.z)>sim.R-1){
        const d=Math.hypot(pit.x,pit.z)||1;
        b.x=pit.x*(1-gap/d);b.z=pit.z*(1-gap/d);
      }
      f.marks.push(b);
    }
    f.pullRadius=whirl.pr*s;
    f.rest=whirl.d+(f.marks.length-1)*whirl.gap2+.48;
  }else if(k==='sting'){
    f.line=line(sim.stingReach());
    if(!m.broke.tail)f.marks.push(spot(0,sim.stingReach()*.85,sting.pool));
    f.rest=m.broke.tail?1.55:1.16;
  }else if(k==='stomp'){
    f.marks=[spot(-1.93,2.52,1.33),spot(1.93,2.52,1.33)];
    if(m.enr && !m.broke.arms && !m.broke.tail){
      f.line=line(5.25);f.delay=.94;
    }
    f.rest=1.46;
  }else if(k==='sweep'){
    f.turn=turn-Math.sign(turn||1)*Math.PI;
    f.marks.push(spot(0,3.08,1.94));
  }else{
    f.marks.push(spot(0,2.45,m.broke.head?1.34:1.76));
    f.wind=Math.max(.71,.8*pace);f.rest=m.broke.head?1.32:.91;
  }
  return f;
}

export function runScorp(sim,sting,whirl){
  const {m}=sim,f=m.scorpPlan,k=m.ak,t=m.t-f.wind;
  const u=Math.min(1,m.t/(f.wind*.7));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  const hit=(test,heavy)=>sim.hurtPlayers(test,m.atk.dmg,m.x,m.z,heavy,true);
  if(t<0)return;
  if(!m.flag){
    m.flag=1;
    if(k==='whirl'){
      sim.sound('scDrill');
      f.marks.forEach(({x,z,r},i)=>sim.zone({k:'whirl',x,z,r,pr:f.pullRadius,
        pull:whirl.pull,d:whirl.d+i*whirl.gap2,dmg:m.atk.dmg,heavy:true,fx:'sand',c:0xffc060}));
    }else if(k!=='sting'){
      hit(p=>f.marks.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<q.r),k==='stomp');
      sim.sound(k==='stomp'?'scClamp':k==='bite'?'scSnap':'scRake');
      for(const q of f.marks)sim.burst('sand',q.x,.28,q.z,7,4,.33);
    }
  }
  // The jab has its own tell but shares the first hit's knockdown ledger.
  if(f.line && m.flag===1 && t>=f.delay){
    m.flag=2;
    const l=f.line,s=Math.sin(l.yaw),c=Math.cos(l.yaw);
    hit(p=>{
      const x=p.x-l.x,z=p.z-l.z,d=x*s+z*c;
      return d>=0 && d<=l.length && Math.abs(x*c-z*s)<=l.width/2;
    },true);
    const pool=k==='sting' && f.marks[0];
    sim.sound('scJab');
    if(pool)sim.zone({k:'pool',...pool,d:.15,life:sting.life,dmg:m.atk.dmg*sting.tick,tick:0,fx:'poison'});
    for(let i=0;i<4;i++)sim.jet(pool?'poison':'sand',l.x+s,.87,l.z+c,l.yaw,l.length*3,.21,.34);
  }
  if(t>=f.delay+f.rest){
    delete m.scorpPlan;
    sim.finishMonAttack(k);
  }
}
