// Frost Tusk. A raised foot is a commitment: the next step can
// turn, but an ice seam that is already marked cannot follow a roll.
export const TRUNK={reach:2.55,w:1.6,fling:10};
export const STAMPEDE={spikes:4,offset:1.8,gap:3,r:1.7,step:.12,lead:.31,every:.72};
export const BLIZZARD={range:18,pull:4.2,near:3,burst:7,lee:3.28,shelter:2.32};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sat=x=>Math.max(0,Math.min(x,1));
const ease=x=>sat(x)**2*(3-2*sat(x));
const inside=(q,a)=>Math.hypot(q.x-a.x,q.z-a.z)<a.r;

export function tuskChoice(m,dist,angle,s,now){
  const d=dist/s,a=Math.abs(angle),last=m.last;
  if(m.petFocus)return d<4.5 && a<.48 && last!=='bite'?'bite':null;
  const wind=!m.broke.tail && !(m.whiteout>now) && last!=='blizzard';
  const ice=!(m.iceWalk>now) && last!=='stampede';
  if(a>1.78)return wind && d<5?'blizzard':null;
  if(d<4.9){
    if(!m.broke.head && a>.54 && last!=='sweep')return 'sweep';
    if(a>1.05)return null;
    if(last==='stomp' && wind && (m.enr||m.phase))return 'blizzard';
    // A second approach after the toss: step over a hunter staying
    // under the chin. The broken greaves take away this follow-up.
    if(ice && !m.broke.arms && (m.enr||m.phase) && last==='bite' && a<.44)return 'stampede';
    if(d>4.24 && last==='bite' && !(m.grabUntil>now))return 'trunk';
    if(d<2.68||last==='bite')return last==='stomp'?'bite':'stomp';
    if(last==='stomp' && !m.broke.head)return 'sweep';
    if(last==='stomp' && d>3.1 && !(m.grabUntil>now))return 'trunk';
    if(last==='sweep' && !(m.grabUntil>now))return 'trunk';
    return 'bite';
  }
  if(a>.67)return null;
  if(d<5.55 && !(m.grabUntil>now) && last!=='trunk')return 'trunk';
  if(dist<17 && ice && (last!=='trunk'||!wind))return 'stampede';
  if(dist<17.6 && wind)return 'blizzard';
  return null;
}

function foot(f,yaw){
  const {s,x,z}=f,n=Math.sin(yaw),c=Math.cos(yaw);
  return {x:x+n*2.13*s,z:z+c*2.13*s,r:1.77*s,yaw};
}

export function tuskPlan(sim,p){
  const {m}=sim,s=sim.def.scale,k=m.ak;
  const bearing=Math.atan2(p.x-m.x,p.z-m.z),angle=wrap(bearing-m.yaw);
  const side=angle<0?-1:1;
  // Only the head sweeps. The storm is anchored to the shoulders,
  // so circling behind cannot spin its shelter out from under you.
  const turn=k==='blizzard'?0:k==='sweep'?angle-side*.85:
    Math.max(-1.03,Math.min(1.03,angle));
  const aim=m.yaw+turn,n=Math.sin(aim),c=Math.cos(aim);
  const f={x:m.x,z:m.z,yaw:m.yaw,aim,turn,side,s,wind:1,delay:0,rest:1.23};
  const spot=(x,z,r)=>({x:f.x+s*(x*c+z*n),z:f.z+s*(z*c-x*n),r:r*s});
  switch(k){
    case 'bite':
      f.wind=.84;f.rest=m.broke.head?1.44:1.04;
      f.mark=spot(0,m.broke.head?2.82:3.51,m.broke.head?1.38:1.76);
      break;
    case 'sweep':
      f.mark=spot(side*2.36,2.1,1.91);
      break;
    case 'stomp':
      f.wind=1.09;f.rest=1.53;
      f.mark=spot(0,2.15,m.broke.arms?1.53:2.18);
      break;
    case 'trunk': {
      const start=1.84*s;
      f.lane={n,c,start,end:(3+TRUNK.reach)*s,w:TRUNK.w};
      f.rest=1.67;
      break;
    }
    case 'stampede':
      f.wind=1.02;f.rest=1.56;
      f.count=m.broke.arms?1:3;
      f.delay=STAMPEDE.every*(f.count-1);
      f.reverse=!!(m.phase||m.enr);
      // Freeze the party's bearings on the host. Swing the middle
      // step towards the other hunter, then return to the first line.
      if(sim.network){
        const other=sim.players.find(q=>q!==p && q.state!=='dead');
        f.second=other?Math.atan2(other.x-m.x,other.z-m.z):aim;
      }
      f.mark=foot(f,aim);
      break;
    case 'blizzard':
      f.wind=.9;f.delay=2.4;f.rest=1.58;
      f.mark=spot(0,0,BLIZZARD.burst);
      f.lee=[-1,1].map(i=>spot(i*BLIZZARD.lee,0,BLIZZARD.shelter));
      break;
  }
  return f;
}

function grab(sim,f){
  const {m}=sim,{n,c,start,end,w}=f.lane;
  const side=q=>(q.x-f.x)*c-(q.z-f.z)*n;
  sim.hurtPlayers(q=>{
    const d=(q.x-f.x)*n+(q.z-f.z)*c;
    return d>=start && d<=end && Math.abs(side(q))<=w;
  },m.atk.dmg,f.x,f.z,true,true);
  for(const q of sim.players)if(m.hitPlayers[q.id] && q.state==='down'){
    const v=(side(q)<0?-1:1)*TRUNK.fling*.08*60;
    q.kbx=c*v;q.kbz=-n*v;
    sim.burst('ice',q.x,1.35,q.z,7,4,.39);
  }
  sim.sound('ftThrow');
}

// The authority's target sample, not a remote owner's local input,
// determines the two later steps. Leave the full warning on every plant.
function march(sim,f,t){
  const {m}=sim,i=m.fired,b=STAMPEDE;
  if(i>=f.count)return;
  if(i && !f.mark){
    if(t<(i-1)*b.every+.075)return;
    const bearing=f.second==null?Math.atan2(sim.p.x-f.x,sim.p.z-f.z):i===1?f.second:f.aim;
    f.from=m.yaw;
    const delta=wrap(bearing-m.yaw);
    f.mark=foot(f,m.yaw+Math.max(-.52,Math.min(.52,delta)));
  }
  const a=f.mark,remaining=i*b.every-t;
  if(i)m.yaw=f.from+(a.yaw-f.from)*ease(1-remaining/.64);
  if(remaining>0)return;
  m.yaw=a.yaw;
  sim.hurtPlayers(q=>inside(q,a),m.atk.dmg,a.x,a.z,true,true);
  for(let j=0;j<b.spikes;j++){
    const index=i===2 && f.reverse?b.spikes-1-j:j;
    const d=b.offset+(index+1)*b.gap;
    sim.zone({k:'spike',seam:true,chime:!j,x:a.x+Math.sin(a.yaw)*d,z:a.z+Math.cos(a.yaw)*d,
      r:b.r,d:b.lead+j*b.step,dmg:m.atk.dmg*.75,heavy:true,fx:'ice',c:0x9fe8ff});
  }
  sim.burst('ice',a.x,.25,a.z,9,5,.38);
  sim.sound('ftPlant');m.fired++;delete f.mark;
}

export function runTusk(sim,dt){
  const {m}=sim,f=m.tuskPlan,t=m.t-f.wind,k=m.ak;
  if(t<0 || !m.flag)m.yaw=f.yaw+f.turn*ease(m.t/(f.wind*.81));
  if(t<0)return;
  if(!m.flag){
    m.flag=1;
    if(f.lane)grab(sim,f);
    else if(f.lee)sim.sound('ftWind');
    else if(!f.count){
      const a=f.mark;
      sim.hurtPlayers(q=>inside(q,a),m.atk.dmg,a.x,a.z,!!m.atk.heavy,true);
      sim.burst(k==='stomp'?'ice':'crystal',a.x,.42,a.z,7,4,.37);
      sim.sound({bite:'ftGore',sweep:'ftScythe',stomp:'ftCrush'}[k]);
    }
  }
  if(m.flag===1){
    if(f.count)march(sim,f,t);
    if(f.lee){
      const b=BLIZZARD;
      if(!m.fired && t>=f.delay-.72){m.fired=1;sim.sound('ftInhale');}
      for(const q of sim.players){
        if(q.state==='dead'||f.lee.some(a=>inside(q,a)))continue;
        const dx=f.x-q.x,dz=f.z-q.z,d=Math.hypot(dx,dz);
        if(d>b.range||d<=b.near*f.s)continue;
        const v=Math.min(d-b.near*f.s,b.pull*dt)/d;
        q.x+=dx*v;q.z+=dz*v;
      }
      if(t>=f.delay){
        sim.hurtPlayers(q=>inside(q,f.mark)&&!f.lee.some(a=>inside(q,a)),m.atk.dmg,f.x,f.z,true,true);
        sim.burst('ice',f.x,1,f.z,16,7,.56);sim.sound('ftBurst');
      }
    }
    if(t>=f.delay)m.flag=2;
  }
  if(t>=f.delay+f.rest){
    delete m.tuskPlan;
    sim.finishMonAttack(k);
  }
}
