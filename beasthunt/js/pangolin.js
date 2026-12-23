// Storm Pangolin. Capture the whole circuit on the authority. A remote
// hunter dodging on their own screen must never redirect another leg.
export const ROLL={v:19,legs:2,legs2:3,brake:.66};
export const BOLT={far:10,every:.49,every2:.42,r:2.3,delay:.7};
export const CHAIN={jump:10,jump2:14,w:1.1,lock:0};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sat=x=>Math.max(0,Math.min(1,x));
const ease=x=>sat(x)**2*(3-2*sat(x));

export function pangoChoice(m,dist,angle,s,now){
  const d=dist/s,a=Math.abs(angle),last=m.last;
  if(m.petFocus)return d<3.45 && a<.52 && last!=='bite'?'bite':null;
  if(!m.broke.tail && a>1.68 && d<4.12 && last!=='sweep')return 'sweep';
  if(a>1.28)return null;
  const chain=!m.broke.tail && last!=='chain' && !(m.linkUntil>now);
  const storm=!m.broke.head && last!=='bolts' && !(m.stormUntil>now);
  if(d<3.62){
    // A hunter camping the chest gets a short, counterable wheel
    // instead of a fixed rake/slam/chain rotation.
    if(last==='stomp'){
      if((m.enr||m.phase) && d>1.95 && !(m.wheelUntil>now))return 'roll';
      if(chain)return 'chain';
      if(storm)return 'bolts';
    }
    if(last==='bite'||a>.66)return 'stomp';
    return 'bite';
  }
  if(a>.73)return null;
  if(dist<22 && last!=='roll' && !(m.wheelUntil>now) && (d>5||!chain))return 'roll';
  if(dist<=26 && chain && (dist<BOLT.far||last==='bolts'||!storm))return 'chain';
  return storm && dist<36?'bolts':null;
}

const line=(x,z,yaw,length,r)=>({x,z,yaw,length,r,dx:Math.sin(yaw),dz:Math.cos(yaw)});
function path(f,targets,R,count,s){
  // Intersect the travel ray with the cliff circle. Show both segments
  // BEFORE launch, including the reflection; no homing during the turn.
  let x=f.x,z=f.z;
  const radius=1.035*s+.6;
  const legs=[];
  for(let i=0;i<count;i++){
    const q=targets[i%targets.length];
    const yaw=i?Math.atan2(q.x-x,q.z-z):f.aim;
    const length=Math.min(ROLL.v*.9,Math.hypot(q.x-x,q.z-z)+5);
    const first=line(x,z,yaw,length,radius),lines=[first];
    const dot=x*first.dx+z*first.dz;
    const edge=Math.max(0,Math.sqrt(Math.max(0,dot*dot+R*R-x*x-z*z))-dot);
    if(edge<length){
      first.length=edge;
      const bx=x+edge*first.dx,bz=z+edge*first.dz;
      const k=2*(bx*first.dx+bz*first.dz)/(R*R);
      const bounce=Math.atan2(first.dx-k*bx,first.dz-k*bz);
      // A grazing reflection ends at the next rim, never outside it.
      const rem=Math.min(length-edge,Math.max(0,k*R*R));
      lines.push(line(bx,bz,bounce,rem,radius));
    }
    const last=lines.at(-1);
    x=last.x+last.dx*last.length;z=last.z+last.dz*last.length;
    const start=i?legs[i-1].end+ROLL.brake:0;
    legs.push({start,end:start+lines.reduce((a,l)=>a+l.length,0)/ROLL.v,lines});
  }
  return legs;
}

export function pangoPlan(sim,p){
  const {m,def}=sim,s=def.scale,k=m.ak,rage=!!(m.phase||m.enr);
  let aim=Math.atan2(p.x-m.x,p.z-m.z);
  const side=wrap(aim-m.yaw)>=0?1:-1;
  if(k==='sweep')aim-=side*2.43;
  const f={x:m.x,z:m.z,yaw:m.yaw,aim,turn:wrap(aim-m.yaw),side,wind:1,delay:0,rest:1.2,marks:[]};
  const n=Math.sin(aim),c=Math.cos(aim);
  const spot=(x,z,r)=>({x:m.x+s*(x*c+z*n),z:m.z+s*(z*c-x*n),r:r*s});
  const party=[p,...sim.players.filter(q=>q!==p && q.state!=='dead')];
  switch(k){
    case 'bite':
      f.wind=.82;f.rest=m.broke.arms?1.44:.98;
      f.marks=[spot(0,2.19,m.broke.arms?1.24:1.55)];
      break;
    case 'stomp':
      f.wind=1.09;f.rest=1.43;
      f.marks=[spot(0,1.81,2.07)];
      break;
    case 'sweep':
      f.marks=[spot(side*1.65,-1.97,1.61)];
      // The claws dig in to reverse the loaded tail. Step onto the
      // spent side after the first knock, or move past the shoulder.
      if(rage && !m.broke.arms){
        f.returnMark=spot(-side*1.65,-1.97,1.61);
        f.delay=.9;
      }
      break;
    case 'roll':
      f.wind=.97;f.brake=ROLL.brake;f.rest=m.broke.arms?1.84:1.22;
      f.legs=path(f,party,sim.R-2,m.broke.arms?1:rage && !m.broke.tail?ROLL.legs2:ROLL.legs,s);
      f.delay=f.legs.at(-1).end;
      break;
    case 'chain': {
      f.wind=1.04;f.rest=1.26;
      const points=m.chain=sim.chainPath(p);
      f.lines=[];
      for(let i=0;i+3<points.length;i+=2){
        const dx=points[i+2]-points[i],dz=points[i+3]-points[i+1];
        f.lines.push(line(points[i],points[i+1],Math.atan2(dx,dz),Math.hypot(dx,dz),CHAIN.w));
      }
      break;
    }
    case 'bolts':
      f.marks=party.map(q=>{
        const dx=q.x-m.x,dz=q.z-m.z,d=Math.hypot(dx,dz)||1;
        const pt={x:q.x,z:q.z,r:BOLT.r*s,dx:dx/d,dz:dz/d,far:d>=BOLT.far};
        sim.clampArena(pt,sim.R-1);
        return pt;
      });
      f.rounds=f.marks.some(a=>a.far)?3:1;
      f.every=rage?BOLT.every2:BOLT.every;
      f.delay=(f.rounds-1)*f.every+BOLT.delay;
      break;
  }
  return f;
}

function wheel(sim,f,t,collision){
  const {m}=sim;
  const i=f.legs.findIndex(l=>t<=l.end),leg=f.legs[i];
  // Seat the shell at the exact endpoint, even on fractional ticks.
  if(!leg || t<leg.start){
    const prev=f.legs[leg?i-1:f.legs.length-1].lines.at(-1);
    m.x=prev.x+prev.dx*prev.length;m.z=prev.z+prev.dz*prev.length;
    if(!leg)return;
    m.yaw=prev.yaw+wrap(leg.lines[0].yaw-prev.yaw)*ease(1+(t-leg.start)/f.brake);
    return;
  }
  const [a,b]=leg.lines;
  if(i!==m.leg){
    m.leg=i;m.hitPlayers={};
    sim.sound('pgRoll');
  }
  const dist=(t-leg.start)*ROLL.v,returned=b && dist>=a.length;
  const l=returned?b:a,d=returned?dist-a.length:dist;
  if(returned && !leg.bounced){
    leg.bounced=true;sim.sound('pgRim');
    sim.burst('dust',b.x,.21,b.z,8,5,.36);
  }
  m.yaw=m.ryaw=l.yaw;
  m.x=l.x+l.dx*d;m.z=l.z+l.dz*d;
  if(collision())return;
  sim.hurtPlayers(q=>Math.hypot(q.x-m.x,q.z-m.z)<l.r,m.atk.dmg,m.x,m.z,true,true);
  if(sim.tick%5===0)sim.burst('thunder',m.x,.21,m.z,2,3,.24);
}

export function runPango(sim,collision){
  const {m}=sim,f=m.pangoPlan,t=m.t-f.wind,k=m.ak;
  if(t<=0 || !f.legs)m.yaw=f.yaw+f.turn*ease(m.t/(.8*f.wind));
  if(t<0)return;
  const strike=(a,cue)=>{
    sim.hurtPlayers(q=>Math.hypot(q.x-a.x,q.z-a.z)<a.r,m.atk.dmg,a.x,a.z,!!m.atk.heavy,true);
    sim.burst(k==='sweep'?'thunder':'dust',a.x,.21,a.z,8,5,.41);
    sim.sound(cue);
  };
  if(!m.flag){
    m.flag=1;
    if(f.lines){
      sim.hurtPlayers(q=>f.lines.some(l=>{
        const x=q.x-l.x,z=q.z-l.z,d=Math.min(l.length,Math.max(0,x*l.dx+z*l.dz));
        return Math.hypot(x-d*l.dx,z-d*l.dz)<l.r;
      }),m.atk.dmg,m.x,m.z,true,true);
      sim.sound('pgArc');
      for(const l of f.lines)sim.burst('thunder',l.x+l.dx*l.length,.85,l.z+l.dz*l.length,7,4,.3);
    }else if(!f.legs && !f.rounds)strike(f.marks[0],{sweep:'pgWhip',stomp:'pgPlate',bite:'pgRake'}[k]);
  }
  if(m.flag===1){
    if(f.legs){
      wheel(sim,f,t,collision);
      if(m.state!=='atk')return;
    }
    if(f.rounds && m.fired<f.rounds && t>=m.fired*f.every){
      // A stepped discharge runs OUT from the locked footprint.
      // Running towards the source clears all three circles.
      const offset=m.fired*sim.def.scale*.78;
      let chime=true;
      for(const a of f.marks){
        if(m.fired && !a.far)continue;
        sim.zone({k:'rain',storm:true,chime,x:a.x+offset*a.dx,z:a.z+offset*a.dz,
          r:a.r,d:BOLT.delay,dmg:m.atk.dmg,heavy:true,fx:'thunder',c:0xffdf72});
        chime=false;
      }
      m.fired++;sim.sound('pgSpark');
    }
    if(t>=f.delay){
      if(f.returnMark)strike(f.returnMark,'pgWhip');
      if(f.legs)sim.sound('pgBrake');
      m.flag=2;
    }
  }
  if(t>=f.delay+f.rest){
    delete m.pangoPlan;
    sim.finishMonAttack(k);
  }
}
