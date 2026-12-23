// Prism Colossus. Each emitter has its own break: knuckles launch,
// the back grows a prison, the crown recalls the orbiting shards.
export const CAGE={n:10,R:4.2,pr:1.4,gap:2,rise:.15,life:1.9,boom:1.6,max:3};
export const FIST={reach:18,out:.6,back:.75,side:5.4,r:1.46,lag:.47};
export const ORBIT={n:4,n2:6,w:2.2,r0:4.5,r1:11.5,period:3,r:1.4};
export const BAR={angle:1.65,reach:3.03,radius:1.18,short:2.67,chipped:.87};
const TAU=2*Math.PI;
const sat=u=>Math.max(0,Math.min(1,u));
const smooth=u=>sat(u)**2*(3-2*sat(u));
const wrap=u=>Math.atan2(Math.sin(u),Math.cos(u));

export function golemChoice(m,dist,angle,s,now){
  const d=dist/s,a=Math.abs(angle),last=m.last;
  if(m.petFocus)return d<3.85 && a<.7 && last!=='bite'?'bite':null;
  const cage=!m.broke.tail && last!=='cage' && !(m.cellUntil>now);
  const orbit=!m.broke.head && last!=='orbit' && !(m.orbitUntil>now);
  const fist=!m.broke.arms && last!=='fist' && !(m.fistUntil>now);
  if(a>1.63){
    if(d<4.45 && last!=='sweep')return 'sweep';
    if(dist>5 && dist<11 && orbit)return 'orbit';
    return null;
  }
  if(d<4.12){
    if(orbit && (m.impacts>=2 || last==='fist' && d>2.92))return 'orbit';
    if(m.impacts>=2 && cage)return 'cage';
    if(m.impacts>=2 && last==='stomp' && (m.enr||m.phase))return 'sweep';
    if(a>1.12 && last!=='sweep')return 'sweep';
    return last==='bite'||(last!=='stomp' && d<2.5)?'stomp':'bite';
  }
  if(a>.86)return null;
  if(dist<11.5 && orbit && (last==='cage'||last==='fist'||dist<9))return 'orbit';
  if(dist<=18 && fist && dist>6.2)return 'fist';
  if(dist<19 && cage)return 'cage';
  if(dist<11.5 && orbit)return 'orbit';
  return null;
}

function point(f,x,z,r=0){
  const c=Math.cos(f.aim),n=Math.sin(f.aim);
  return {x:f.x+(x*c+z*n)*f.s,z:f.z+(z*c-x*n)*f.s,r:r*f.s};
}

// A prison is rooted at the *warning*, not at detonation. Prefer an
// exit towards the exposed core. Never point through a pillar, another
// prison or the arena wall; neighbouring hunters share a single gate.
function prisons(sim,targets,spots,radius){
  const cells=[],{m}=sim;
  for(const {x,z} of targets){
    if(cells.length===CAGE.max)break;
    if(cells.every(c=>Math.hypot(c.x-x,c.z-z)>8))cells.push({x,z});
  }
  const stones=spots.filter((_,i)=>!(sim.pd>>i&1));
  for(const c of cells){
    const toward=Math.atan2(m.x-c.x,m.z-c.z);
    for(let i=0;i<32;i++){
      const a=toward+Math.ceil(i/2)*(i%2?1:-1)*TAU/32;
      let open=true;
      for(let d=.5;d<=5.5;d+=.5){
        const x=c.x+d*Math.sin(a),z=c.z+d*Math.cos(a);
        if(Math.hypot(x,z)>sim.R-.1 || Math.hypot(x-m.x,z-m.z)<Math.min(1.21*sim.def.scale+.35,Math.hypot(c.x-m.x,c.z-m.z)-.04) ||
           stones.some(q=>Math.hypot(x-q.x,z-q.z)<Math.min(radius+.75,Math.hypot(c.x-q.x,c.z-q.z)+.07)) ||
           cells.some(q=>q!==c && Math.hypot(x-q.x,z-q.z)<5.8)){open=false;break;}
      }
      if(open){c.exit=a;break;}
    }
  }
  return cells.filter(c=>c.exit!==undefined);
}

export function golemPlan(sim,p,spots,radius){
  const {m}=sim,k=m.ak,a=wrap(Math.atan2(p.x-m.x,p.z-m.z)-m.yaw);
  const side=a<0?-1:1,rage=!!(m.enr||m.phase);
  const f={x:m.x,z:m.z,s:sim.def.scale,side,yaw:m.yaw,wind:1,delay:0,rest:1.28,rage};
  const offset=k==='bite'?side*.65:k==='sweep'?side*2.32:k==='stomp' && Math.abs(a)>.24?side*.59:0;
  f.turn=k==='orbit'||k==='cage'?0:Math.max(-1.16,Math.min(1.16,a-offset));
  f.aim=f.yaw+f.turn;
  if(!m.petAt)m.impacts=['bite','sweep','stomp'].includes(k)?Math.min(2,(m.impacts||0)+1):0;
  const targets=[p,...sim.players.filter(q=>q!==p && q.state!=='dead')];
  const small=m.broke.arms;
  switch(k){
    case 'bite':
      f.wind=.84;
      f.marks=[point(f,side*1.72,2.14,small?1.12:1.53)];
      break;
    case 'stomp':
      // The gap between the knuckles is a lane to the low crown.
      f.wind=1.07;f.rest=1.61;
      f.marks=[-1,1].map(i=>point(f,i*1.57,2.37,small?1:1.34));
      break;
    case 'sweep':
      f.wind=.95;f.delay=.57;
      f.reach=small?BAR.short:BAR.reach;f.radius=small?BAR.chipped:BAR.radius;
      break;
    case 'cage':
      f.cells=prisons(sim,targets,spots,radius);
      f.delay=CAGE.life+CAGE.rise;f.rest=1.18;
      break;
    case 'fist':
      f.paths=[];
      for(let i=0;i<(rage?2:1);i++){
        const q=targets[i%targets.length],hand=i?1:-1,b=point(f,hand*1.21,2.33);
        const yaw=Math.atan2(q.x-b.x,q.z-b.z),len=Math.min(FIST.reach,Math.hypot(q.x-b.x,q.z-b.z)+3);
        f.paths.push({x:b.x,z:b.z,yaw,len,hand});
      }
      f.delay=FIST.out+FIST.back+(rage?FIST.lag:0);f.rest=1.48;
      break;
    case 'orbit':
      f.count=rage?ORBIT.n2:ORBIT.n;f.delay=ORBIT.period;f.rest=1.52;
      // At max extension the enraged crown rings backwards.
      f.angle=m.yaw+a-side*ORBIT.w*1.25;
      break;
  }
  return f;
}

export function fistPoint(path,t){
  const {x,z,yaw,len,hand}=path,u=sat((t-FIST.out)/FIST.back);
  const d=len*(t<FIST.out?1-(1-sat(t/FIST.out))**2:1-u);
  const bend=2*u*(1-u)*FIST.side*hand,n=Math.sin(yaw),c=Math.cos(yaw);
  return {x:x+n*d+c*bend,z:z+c*d-n*bend};
}
export function sweepYaw(f,t){
  return f.aim+f.side*BAR.angle*sat(t/f.delay);
}
export function fistAway(m,side){
  const f=m.golemPlan;
  if(!f?.paths || side>0 && !f.rage)return false;
  const t=m.t-f.wind-(side>0?FIST.lag:0);
  return t>=0 && t<FIST.out+FIST.back;
}
export function golemParts(m,add){
  const f=m.golemPlan,t=f?m.t-f.wind:0;
  if(m.state==='topple'){
    const down=smooth(m.t/.42)*smooth((m.dur-m.t)/.78);
    add('head',(m.broke.arms?1:-1)*.23*down,.54+.94*down,1.13);
    if(!m.broke.arms)for(const side of [-1,1])add('arms',side*1.65,.48+2.08*down,.88);
    return;
  }
  const slam=m.ak==='stomp',low=f && (slam||f.cells)?smooth(1+t/.25)*smooth(1-(t-(slam?.73:1.23))/.46):0;
  add('head',0,.54+.85*low,1.13);
  if(m.broke.arms)return;
  for(const side of [-1,1]){
    if(fistAway(m,side))continue;
    if(f?.paths && (side<0 || f.rage)){
      const age=t-(side>0?FIST.lag:0);
      const reach=sat(1+age/.2)*sat(1-(age-FIST.out-FIST.back)/.47);
      add('arms',side*(1.65-.44*reach),.48+1.85*reach,.88);
    }else if(f?.reach){
      const wide=smooth(1+t/.36)*smooth(1-(t-f.delay)/.65);
      add('arms',side*(1.65+(f.reach-1.65)*wide),.48*(1-wide),.88);
    }else if(f?.marks && m.ak==='bite' && side===f.side){
      const hit=sat(1+t/.21)*sat(1-(t-.38)/.75);
      add('arms',side*1.65,.48+1.61*hit,.88);
    }else add('arms',side*1.65,.48+1.62*low,.88);
  }
}
function walls(sim,f){
  const {m}=sim;
  // Do not clamp individual columns onto one another at the map rim.
  for(const [i,{x,z,exit}] of f.cells.entries()){
    for(let j=CAGE.gap;j<CAGE.n;j++){
      const a=exit+(j-(CAGE.gap-1)/2)*TAU/CAGE.n;
      (m.zones||=[]).push({k:'pillar',prison:true,t:0,x:x+Math.sin(a)*CAGE.R,z:z+Math.cos(a)*CAGE.R,
        cx:x,cz:z,r:CAGE.pr,d:CAGE.rise,life:CAGE.life,dmg:m.atk.dmg*.35,heavy:false,fx:'crystal',c:0xc79bff});
    }
    m.zones.push({k:'spike',chime:i===0,prison:true,t:0,x,z,r:CAGE.R,d:CAGE.boom,dmg:m.atk.dmg,heavy:true,fx:'crystal',c:0xc79bff});
  }
  sim.sound('gcWall');
}
function rockets(sim,f,t){
  const {m}=sim;m.fp=[];
  f.paths.forEach((path,i)=>{
    const age=t-i*FIST.lag;
    if(age<0)return;
    if(!path.sent){sim.sound('gcLaunch');path.sent=true;}
    if(age>=FIST.out && !path.back){sim.sound('gcRecall');path.back=true;}
    if(age>=FIST.out+FIST.back){
      if(!path.home){sim.sound('gcCatch');path.home=true;sim.burst('crystal',path.x,2.2,path.z,6,3,.36);}
      return;
    }
    const {x,z}=fistPoint(path,age);
    m.fp.push(x,z);
    sim.hurtPlayers(q=>Math.hypot(q.x-x,q.z-z)<FIST.r,m.atk.dmg,x,z,true,true);
  });
}
function shards(sim,f,t){
  const {m}=sim;
  if(t>=f.delay){delete m.op;return;}
  m.op=[];
  if(!m.fired){sim.sound('gcFree');m.fired=1;}
  if(m.fired===1 && t>=f.delay/2-.28){sim.sound(f.rage?'gcReverse':'gcDraw');m.fired++;}
  const age=f.rage?Math.min(t,f.delay-t):t;
  const r=ORBIT.r0+(ORBIT.r1-ORBIT.r0)*Math.sin(Math.PI*t/f.delay)**2;
  for(let i=0;i<f.count;i++){
    const a=f.angle+f.side*ORBIT.w*age+i*TAU/f.count;
    const x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r;
    m.op.push(x,z);
    sim.hurtPlayers(q=>Math.hypot(q.x-x,q.z-z)<ORBIT.r,m.atk.dmg,x,z,true,true);
  }
}
export function runGolem(sim){
  const {m}=sim,f=m.golemPlan,t=m.t-f.wind;
  if(t<0||!m.flag)m.yaw=f.yaw+f.turn*smooth(m.t/(f.wind*.73));
  if(t<0)return;
  if(!m.flag){
    m.flag=1;
    if(f.cells)walls(sim,f);
    if(f.reach)sim.sound('gcBar');
    if(f.marks){
      sim.sound(m.ak==='bite'?'gcHook':'gcSlam');
      for(const {x,z,r} of f.marks){
        sim.hurtPlayers(q=>Math.hypot(q.x-x,q.z-z)<r,m.atk.dmg,x,z,!!m.atk.heavy,true);
        sim.burst('dust',x,.35,z,6,4,.38);
      }
    }
  }
  if(m.flag===1){
    if(f.paths)rockets(sim,f,t);
    if(f.count)shards(sim,f,t);
    if(f.reach){
      m.yaw=sweepYaw(f,t);
      for(const side of [-1,1]){
        const [x,z]=sim.mPt(side*f.reach,0);
        sim.hurtPlayers(q=>Math.hypot(q.x-x,q.z-z)<f.radius*f.s,m.atk.dmg,x,z,true,true);
      }
    }
    if(t>=f.delay)m.flag=2;
  }
  if(t>=f.delay+f.rest){
    delete m.golemPlan;
    sim.finishMonAttack(m.ak);
  }
}
