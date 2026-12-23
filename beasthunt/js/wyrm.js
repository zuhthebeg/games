// A spade anchors the dive; the drill sends a second shock around the
// crater. Both events use the original point, even if the target carts.
export function wyrmChoice(m,d,angle,s,now){
  const r=d/s,a=Math.abs(angle);
  if(m.petFocus)return a<.48 && r<4.4?'bite':null;
  if(a>1.12){
    return !m.broke.tail && m.last!=='sweep' && r<6.45?'sweep':null;
  }
  const dig=!m.broke.arms && !(m.digUntil>now) && d<25;
  if(dig && (r>7 || m.last==='quake' || m.enr && m.last==='bite'))return 'burrow';
  if(r<4.55){
    if(m.last==='bite')return 'quake';
    return 'bite';
  }
  if(a>.52)return null;
  if(r<12 && m.last!=='quake')return 'quake';
  if(!m.broke.head && d<29 && m.last!=='spit')return 'spit';
  if(d>=10 && d<32 && m.last!=='charge')return 'charge';
  return null;
}

const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function wyrmPlan(sim,p,pace){
  const {m,def}=sim,k=m.ak,s=def.scale;
  const yaw=Math.atan2(p.x-m.x,p.z-m.z),a=yaw-m.yaw-(k==='sweep'?Math.PI:0);
  const f={x:m.x,z:m.z,yaw:m.yaw,turn:Math.atan2(Math.sin(a),Math.cos(a)),
    wind:Math.max(.88,1.02*pace),delay:0,rest:1.12,marks:[]};
  const spot=(z,r)=>({x:m.x+Math.sin(yaw)*z*s,z:m.z+Math.cos(yaw)*z*s,r:r*s});
  if(k==='burrow'){
    const pit={x:p.x,z:p.z,r:3.24*s};
    sim.clampArena(pit,sim.R-2.45);
    f.marks.push(pit);
    f.wind=2.18;
    f.rest=1.53;
    if(m.enr && !m.broke.tail){
      f.delay=1.05;
      f.ring={x:pit.x,z:pit.z,inner:pit.r,outer:pit.r*1.86};
    }
  }else if(k==='quake'){
    // The shock travels one crest at a time, not an entire live carpet.
    for(let i=0;i<(m.broke.arms?2:5);i++)f.marks.push(spot(2.65+2.85*i,1.86));
    f.delay=.21*(f.marks.length-1);
    f.rest=m.broke.arms?1.51:1.14;
  }else if(k==='sweep'){
    f.lane={x:m.x,z:m.z,yaw,length:6.52*s,width:2.32*s};
  }else if(k==='spit'){
    const mouth=spot(3.5,0);
    // The warning includes both the sand ball and hunter collision radii.
    f.shots=[-.28,0,.28].map(offset=>({x:mouth.x,z:mouth.z,yaw:yaw+offset,
      speed:24,r:.7,width:2*(.7+.55),length:24*1.9}));
  }else if(k==='charge'){
    f.speed=23*(m.enr?1.15:1);
    f.delay=m.atk.a;
    f.r=(def.dims.armX+.85)*s+.7;
    f.length=f.speed*f.delay+(def.dims.headZ+1.15)*s+.7;
  }else{
    f.wind=Math.max(.72,.84*pace);
    f.marks.push(spot(3.41,m.broke.head?1.32:1.81));
    f.rest=m.broke.head?1.35:.92;
  }
  return f;
}

export function runWyrm(sim,dt){
  const {m}=sim,k=m.ak,f=m.wyrmPlan,t=m.t-f.wind;
  m.yaw=f.yaw+f.turn*smooth(m.t/(f.wind*.62));
  const hit=(test,heavy)=>sim.hurtPlayers(test,m.atk.dmg,m.x,m.z,heavy,true);
  const pit=f.marks[0];
  if(k==='burrow' && !m.flag){
    const u=smooth((m.t-.67)/1.17);
    m.x=f.x+(pit.x-f.x)*u;m.z=f.z+(pit.z-f.z)*u;
    m.y=-sim.def.dims.h*sim.def.scale*2.75*smooth((m.t-.28)/.39)*smooth(-t/.18);
    if(m.t>=.49)m.under=1;
    if(m.t>=.49 && m.t-dt<.49)sim.sound('dwDive');
    if(m.under && Math.floor(m.t*10)!==Math.floor((m.t-dt)*10))
      sim.burst('sand',m.x,.16,m.z,3,2.4,.26);
  }
  if(t<0)return;
  if(!m.flag){
    m.flag=1;
    if(k==='burrow'){
      delete m.under;m.y=0;
      hit(q=>Math.hypot(q.x-pit.x,q.z-pit.z)<pit.r,true);
      sim.sound('dwRise');
      sim.burst('sand',pit.x,.24,pit.z,17,7,.46);
    }else if(k==='spit'){
      for(const l of f.shots)sim.spawnProj(l.x,l.z,l.yaw,l.speed,l.r,m.atk.dmg,false);
      sim.sound('dwSpit');
    }else if(k==='sweep'){
      const l=f.lane,s=Math.sin(l.yaw),c=Math.cos(l.yaw);
      hit(q=>{
        const x=q.x-l.x,z=q.z-l.z,d=x*s+z*c;
        return d>=0 && d<=l.length && Math.abs(x*c-z*s)<l.width*.5;
      },false);
      sim.sound('dwWhip');
      for(let i=1;i<=5;i++)sim.burst('sand',l.x+s*i*l.length/5,.19,l.z+c*i*l.length/5,3,3,.3);
    }else if(k==='bite'){
      hit(q=>Math.hypot(q.x-pit.x,q.z-pit.z)<pit.r,false);
      sim.sound('dwBite');
      sim.burst('sand',pit.x,.36,pit.z,6,4,.3);
    }else sim.sound('dwQuake');
  }
  // Every crest and the return wave share one knockdown ledger.
  if(k==='quake')while(m.fired<f.marks.length && t>=.21*m.fired){
    const b=f.marks[m.fired++];
    hit(q=>Math.hypot(q.x-b.x,q.z-b.z)<b.r,true);
    sim.burst('sand',b.x,.15,b.z,9,5,.38);
  }
  if(f.ring && m.flag===1 && t>=f.delay){
    const b=f.ring;
    m.flag=2;
    hit(q=>{
      const d=Math.hypot(q.x-b.x,q.z-b.z);
      return d>=b.inner && d<b.outer;
    },true);
    sim.sound('dwEcho');
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,r=(b.inner+b.outer)/2;
      sim.burst('sand',b.x+Math.sin(a)*r,.2,b.z+Math.cos(a)*r,2,3,.33);
    }
  }
  if(t>=f.delay+f.rest){
    delete m.wyrmPlan;
    sim.finishMonAttack(k);
  }
}
