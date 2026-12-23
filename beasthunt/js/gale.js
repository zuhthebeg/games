// Gale Wing: the upwind wing scythes one half of the pass. In rage
// cross the seam AFTER it snaps; the far wing is still drawing breath.
const ease=t=>t*t*(3-2*t);
export function galeChoice(m,d,angle,s,now){
  const off=Math.abs(angle),close=d<3.75*s;
  if(m.petFocus)return close && off<.58?'bite':null;
  if(off>1.05){
    if(!m.broke.tail && d<4.65*s && m.last!=='sweep')return 'sweep';
    return null; // Turn on foot. No instant about-face with a clipped fan.
  }
  const gust=d>(1.22*s) && d<(m.broke.arms?6.6:13.8)*s && m.last!=='gust';
  if(close){
    if(m.enr && m.last==='gust' && !m.broke.arms && !(m.diveUntil>now))return 'skydive';
    if(gust && (off>.55 || m.last==='bite' || m.enr && !m.broke.arms))return 'gust';
    return 'bite';
  }
  if(gust && (d<8*s || m.last==='feathers' || m.last==='skydive' || m.enr))return 'gust';
  if(!m.broke.arms && d<25 && d>=7*s && m.last!=='feathers' && !(m.quillUntil>now))return 'feathers';
  if(d>=5*s && d<=(m.broke.arms?10:33) && m.last!=='skydive' && !(m.diveUntil>now))return 'skydive';
  if(gust)return 'gust';
  if(d>=10 && d<34 && m.last!=='charge')return 'charge';
  if(d<4.4*s && m.last==='gust')return 'bite';
  return null;
}

export function wingPlan(sim,target,pace){
  const {m,def}=sim,k=m.ak,s=def.scale;
  const dx=target.x-m.x,dz=target.z-m.z,yaw=Math.atan2(dx,dz);
  const da=yaw-m.yaw,turn=Math.atan2(Math.sin(da),Math.cos(da));
  const side=Math.abs(turn)<.04?-(m.wingSide||-1):Math.sign(turn);
  const f={yaw:m.yaw,turn,side,wind:Math.max(.96,1.06*pace),delay:0,rest:1.12};
  const strip=(a,along,lateral,width,length)=>({
    x:m.x+Math.sin(a)*along+Math.cos(a)*lateral,
    z:m.z+Math.cos(a)*along-Math.sin(a)*lateral,yaw:a,width,length
  });
  if(k==='gust'){
    const width=(m.broke.arms?3.4:5.4)*s;
    const stroke=sign=>strip(yaw,.85*s,sign*(width/2-.72*s),width,(m.broke.arms?6:13.25)*s);
    f.lines=[stroke(side)];
    if(m.enr && !m.broke.arms){f.lines.push(stroke(-side));f.delay=1.04}
    f.rest=m.broke.arms?1.55:1.27;
  }else if(k==='feathers'){
    // The crest steers the outer quills. The three paths diverge so the
    // safe pockets widen with distance. Move through them, not along them.
    f.lines=(m.broke.head?[0]:[-.32,0,.32]).map(a=>strip(yaw+a,2*s,0,1.54*s,25));
    f.delay=.84;f.rest=1.13;
  }else if(k==='skydive'){
    sim.diveTarget(target.x,target.z);
    f.x=m.tx;f.z=m.tz;sim.clampArena(f,sim.R-2);
    f.fromX=m.x;f.fromZ=m.z;
    f.height=m.broke.arms?2.5:8;f.r=(m.broke.arms?2.38:3.67)*s;
    f.delay=m.broke.arms?.77:1.03;f.rest=m.broke.arms?1.86:1.53;
  }else if(k==='charge'){
    f.speed=23*(m.enr?1.15:1);f.delay=m.atk.a;
    f.r=(def.dims.armX+.85)*s+.7;
    f.length=f.speed*f.delay+(def.dims.headZ+1.15)*s+.7;
    f.rest=m.atk.r;
  }else{
    const tail=k==='sweep',reach=(tail?3.14:2.62)*s;
    // Swing the tail into the marked pocket, NOT the entire radius.
    if(tail)f.turn=turn-Math.sign(turn||1)*Math.PI;
    f.x=m.x+Math.sin(yaw)*reach;f.z=m.z+Math.cos(yaw)*reach;
    f.r=(tail?1.91:1.67)*s;
    f.wind=Math.max(.71,(tail?.94:.79)*pace);
    f.rest=tail?1.13:m.broke.head?1.19:.88;
  }
  return f;
}

function inside(p,l,lo,hi){
  const x=p.x-l.x,z=p.z-l.z,c=Math.cos(l.yaw),s=Math.sin(l.yaw),d=x*s+z*c;
  return d>=lo && d<=hi && Math.abs(x*c-z*s)<=l.width/2;
}
export function runWing(sim,dt){
  const {m}=sim,k=m.ak,f=m.wingPlan,t=m.t-f.wind;
  m.yaw=f.yaw+f.turn*ease(Math.min(1,m.t/(f.wind*.72)));
  const hit=(test,heavy)=>sim.hurtPlayers(test,m.atk.dmg,m.x,m.z,heavy,true);
  if(k==='gust'){
    const l=f.lines[m.flag];
    if(l && t>=(m.flag?f.delay:0)){
      hit(p=>inside(p,l,0,l.length),true);
      sim.sound(m.flag?'gwBack':'gwSlice');
      for(let i=0;i<4;i++)sim.jet('feather',l.x,.91,l.z,l.yaw,l.length*2,.44,.57);
      m.flag++;
    }
  }else if(k==='feathers'){
    if(t>=0 && m.flag<2){
      if(!m.flag){sim.sound('gwQuill');m.flag=1}
      for(const l of f.lines){
        const z=Math.min(l.length,l.length*t/f.delay);
        hit(p=>inside(p,l,Math.max(0,z-.85-l.length*dt/f.delay),z),false);
        if(t===0 || Math.floor(t*15)!==Math.floor((t-dt)*15))
          sim.burst('feather',l.x+Math.sin(l.yaw)*z,.84,l.z+Math.cos(l.yaw)*z,2,2,.18);
      }
      if(t>=f.delay)m.flag=2;
    }
  }else if(m.flag<2){
    if(t<f.delay)sim.showTele('circle',f.x,f.z,0,f.r,f.r,m.t/(f.wind+f.delay));
    if(k==='skydive'){
      const climb=ease(Math.max(0,Math.min(1,(m.t/f.wind-.26)/.74)));
      const drop=ease(Math.max(0,Math.min(1,t/f.delay)));
      m.y=f.height*climb*(1-drop);
      m.x=f.fromX+(f.x-f.fromX)*drop;m.z=f.fromZ+(f.z-f.fromZ)*drop;
      if(m.y>5.3)m.air=1;else delete m.air;
      if(!m.flag && t>=0){sim.sound('gwStoop');m.flag=1}
    }
    if(t>=f.delay){
      sim.hideTele();
      const dive=k==='skydive',tail=k==='sweep';
      hit(p=>Math.hypot(p.x-f.x,p.z-f.z)<f.r,dive);
      sim.sound(dive?'gwCrash':tail?'gwFan':'gwBeak');
      sim.burst(dive?'dust':'feather',f.x,dive?.17:.95,f.z,dive?10:5,4,.35);
      m.flag=2;
    }
  }
  if(t>=f.delay+f.rest){
    delete m.wingPlan;
    sim.finishMonAttack(k);
  }
}
