// Eclipse Moth. The combs sense direction, the eyespots close the
// pupil and each streamer carries one diagonal. Nothing tracks after
// the warning: the world sends one locked pattern to every owner.
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>sat(x)**2*(3-2*sat(x));
const clamp=(x,r)=>Math.max(-r,Math.min(r,x));
export function mothChoice(m,dist,ad,s,now){
  const d=dist/s,a=Math.abs(ad),last=m.last;
  if(m.petFocus)return a<.61 && d<3.48 && last!=='bite'?'bite':null;
  const moon=!(m.moonUntil>now) && last!=='eclipse' && !m.broke.arms;
  const weave=!(m.loomUntil>now) && last!=='shuttle' && !(m.broke.tail && m.broke.head);
  if(d<4.13 && a>1.47 && !m.broke.tail && last!=='sweep')return 'sweep';
  if(a>1.5)return null;
  if(d<3.86){
    if(m.folds>=2){
      if(weave && m.lastCast==='eclipse' && !m.broke.tail)return 'shuttle';
      if(moon)return 'eclipse';
      if(weave && d>2.8)return 'shuttle';
    }
    if(a>.68 && last!=='stomp')return 'stomp';
    if(a>.93)return null;
    return last==='bite'?'stomp':'bite';
  }
  if(dist>21)return null;
  if(moon && (dist>9 || !weave || last==='shuttle'))return 'eclipse';
  if(weave)return 'shuttle';
  return null;
}

export function mothPlan(sim,p){
  const {m}=sim,k=m.ak,yaw=m.yaw,angle=Math.atan2(p.x-m.x,p.z-m.z);
  const a=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw)),side=a<0?-1:1;
  const s=sim.def.scale,rage=!!(m.enr||m.phase);
  const offset=k==='sweep'?side*2.46:k==='stomp' && Math.abs(a)>.53?side*.85:0;
  const turn=clamp(a-offset,m.broke.head?.36:1.16),aim=yaw+turn;
  const f={yaw,turn,aim,side,s,rage,wind:.84,delay:0,rest:1.29};
  const cast=k==='eclipse'||k==='shuttle';
  if(!m.petAt)m.folds=cast?0:Math.min(2,(m.folds||0)+1);
  if(!cast){
    f.marks=[];
    const mark=(x,z,r,at=0)=>{
      const c=Math.cos(aim),n=Math.sin(aim);
      f.marks.push({x:m.x+s*(x*c+z*n),z:m.z+s*(z*c-x*n),r:r*s,at});
    };
    if(k==='bite')mark(0,2.06,m.broke.head?1.23:1.52);
    if(k==='stomp'){
      f.wind=1.03;f.rest=1.59;
      for(const i of [-1,1])mark(i*1.96,1.98,m.broke.arms?1.08:1.53);
    }
    if(k==='sweep'){
      // A train combs forward from behind the abdomen to that flank.
      // In rage the other one answers, never crossing the front.
      f.wind=.93;f.delay=rage?.95:.38;
      for(const i of rage?[side,-side]:[side]){
        const t=i===side?0:.57;
        mark(i*1.81,-2.58,1.37,t);
        mark(i*3.04,-1.08,1.31,t+.19);
        mark(i*3.22,.82,1.18,t+.38);
      }
    }
    return f;
  }
  m.lastCast=k;
  const center={x:p.x,z:p.z};sim.clampArena(center,sim.R-1);
  f.center=center;
  if(k==='eclipse'){
    f.wind=1.15;f.delay=1.85;f.rest=1.39;
    // A slipping pupil leaves a longer crescent on the monster side.
    const slip=rage && !m.broke.head?1.65:0;
    f.pupil={x:center.x+slip*Math.sin(angle),z:center.z+slip*Math.cos(angle)};
    sim.clampArena(f.pupil,sim.R-1);
    m.moonUntil=sim.clock+12;
  }else{
    f.wind=.99;f.delay=1.49;f.rest=1.38;
    f.knots=[];
    for(const i of m.broke.tail?[1]:[1,-1]){
      const axis=aim+i*Math.PI/4;
      for(let j=-3;j<=3;j++){
        if(!j && i<0)continue;
        const x=center.x+Math.sin(axis)*j*2.7,z=center.z+Math.cos(axis)*j*2.7;
        if(Math.hypot(x,z)>sim.R-1 && j)continue;
        const d=!j?1.32:.58+(3-Math.abs(j))*.23+(rage && i<0?.14:0);
        f.knots.push({x,z,r:1.55,d,cross:i<0,beat:Math.abs(j)});
      }
    }
    m.loomUntil=sim.clock+9;
  }
  return f;
}

// Wing eyes pitch forward with the dust. A cut streamer is never
// targetable. While combing, carry both soft targets around the fan.
export function mothParts(m,add){
  const f=m.mothPlan,t=f?m.t-f.wind:0;
  const down=m.state==='topple'?smooth(m.t/.42)*smooth((m.dur-m.t)/.78):0;
  const press=f && m.ak==='stomp'?smooth(1+t/.28)*smooth(1-t/1.33):0;
  for(const i of [-1,1]){
    if(!m.broke.arms)add('arms',i*(2.25-.39*press-1.14*down),.37+1.73*press-1.76*down,.87);
    if(m.broke.tail)continue;
    const age=t-(i===f?.side?0:.57);
    const cut=f && m.ak==='sweep' && (i===f.side||f.rage)?
      sat(1+age/.22)*sat(1-(age-.38)/.54):0;
    const reach=sat(age/.38)*cut;
    add('tail',i*(1.69+.65*reach),-1.66+2.22*reach,.78);
    add('tail',i*(1.87+.55*press+2.55*reach-1.2*reach**2-.46*down),-2.68+3.57*reach-.31*down,.8);
  }
}

export function runMoth(sim){
  const {m}=sim,f=m.mothPlan,t=m.t-f.wind,dmg=m.atk.dmg;
  if(!m.flag)m.yaw=f.yaw+f.turn*smooth(m.t/(f.wind*.73));
  if(t<0)return;
  if(!m.flag){
    m.flag=1;
    if(f.pupil){
      sim.sound('emVeil');
      sim.zone({k:'umbra',...f.center,pupil:f.pupil,r:8,inner:3.2,d:1,dmg,heavy:true,fx:'crystal',c:0xffa640});
    }else if(f.knots){
      sim.sound('emLoom');
      const sounded=new Set();
      for(const q of f.knots){
        sim.zone({k:'silk',...q,dmg,fx:'feather',chime:!sounded.has(q.d),c:q.cross?0xffb268:0x8fffe1});
        sounded.add(q.d);
      }
    }
  }
  if(m.flag===1 && f.marks){
    for(const q of f.marks){
      if(q.done || t<q.at)continue;
      q.done=true;
      if(!q.at && q===f.marks[0])sim.sound(m.ak==='bite'?'emJaw':m.ak==='stomp'?'emDust':'emWhip');
      if(q===f.marks[3])sim.sound('emAnswer');
      sim.hurtPlayers(p=>Math.hypot(p.x-q.x,p.z-q.z)<q.r,dmg,q.x,q.z,!!m.atk.heavy,true);
      sim.burst(m.ak==='bite'?'spark':'feather',q.x,.26,q.z,5,4,.42);
    }
  }
  if(t>=f.delay)m.flag=2;
  if(t>=f.delay+f.rest){
    delete m.mothPlan;
    sim.finishMonAttack(m.ak);
  }
}
