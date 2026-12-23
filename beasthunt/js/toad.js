// Mire Toad. A tongue pad sticks where the prey WAS. The claws guard
// the cheeks while it reels, not the pad or the centre of the mouth.
export const TONGUE={reach:20,reach2:24,w:1.1,stop:3.2};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sat=x=>Math.max(0,Math.min(1,x));
const ease=x=>sat(x)**2*(3-2*sat(x));
const reach=m=>m.broke.head?8:m.phase?TONGUE.reach2:TONGUE.reach;

export function toadChoice(m,dist,angle,s,now){
  const r=dist/s,a=Math.abs(angle);
  if(m.petFocus)return r<3.9 && a<.54?'bite':null;
  if(r<4.6 && a>1.53 && m.last!=='sweep')return 'sweep';
  if(a>1.34)return null;
  if(r<4.15){
    if((m.last==='stomp'||m.broke.arms && m.last==='bite') && !(m.flopUntil>now))return 'flop';
    if(!m.broke.arms && (a>.73 || m.last==='bite') && m.last!=='stomp')return 'stomp';
    return 'bite';
  }
  const lash=dist<=reach(m) && m.last!=='tongue' && !(m.lashUntil>now);
  const puff=!m.broke.tail && r>=4.5 && dist<24 && !(m.puffUntil>now);
  const jump=dist<26 && m.last!=='flop' && !(m.flopUntil>now);
  if(lash && !(puff && m.phase && m.last==='flop'))return 'tongue';
  if(puff && (m.last==='tongue'||m.broke.head||!jump||m.phase))return 'bubbles';
  return jump?'flop':null;
}

export function toadPlan(sim,p){
  const {m,def}=sim,s=def.scale,k=m.ak;
  const dx=p.x-m.x,dz=p.z-m.z,dist=Math.hypot(dx,dz);
  let aim=Math.atan2(dx,dz);
  // Brace on the forearms. Turn the rump, not the face, towards the threat.
  const side=wrap(aim-m.yaw)>=0?1:-1;
  if(k==='sweep')aim-=side*2.48;
  const f={x:m.x,z:m.z,yaw:m.yaw,aim,turn:wrap(aim-m.yaw),side,wind:1,delay:0,rest:1.15,marks:[]};
  const n=Math.sin(aim),c=Math.cos(aim);
  const spot=(x,z,r)=>({x:m.x+s*(x*c+z*n),z:m.z+s*(z*c-x*n),r:r*s});
  const hands=()=>[-1,1].map(i=>spot(1.85*i,2.55,1.54));
  switch(k){
    case 'bite':
      f.wind=.8;f.rest=m.broke.head?1.38:1;
      f.marks=[spot(0,2.55,1.68)];
      break;
    case 'sweep':
      f.marks=[spot(side*1.72,-2.22,1.88)];
      break;
    case 'stomp':
      f.wind=1.07;f.marks=hands();
      break;
    case 'tongue':
      f.wind=1.04;f.delay=1.52;f.rest=1.05;
      f.lane={start:1.95*s,end:Math.min(reach(m),Math.max(3.6*s,dist+.98)),width:TONGUE.w*2};
      if((m.enr||m.phase) && !m.broke.arms)f.guard=hands();
      break;
    case 'flop': {
      const pt={x:p.x,z:p.z,r:3.74*s};
      sim.clampArena(pt,sim.R-3);
      f.wind=.81;f.delay=1;f.rest=1.63;
      f.marks=[pt];f.venom=!m.broke.tail;
      break;
    }
    case 'bubbles': {
      // Both hunters see the same folding arcs, even on a delayed client.
      // Sample each destination once, never chase a rolling player.
      const party=sim.players.filter(q=>q.state!=='dead' && q.state!=='down');
      if(!party.length)party.push(p);
      f.wind=1.08;f.delay=.93;f.rest=1.62;
      f.mouth=spot(0,2.18,0);f.waves=m.enr||m.phase?3:2;
      f.marks=party.map(q=>({x:q.x,z:q.z,r:1.45}));
      break;
    }
  }
  return f;
}

function cast(sim,f){
  const m=sim.m,{x,z}=f.mouth;
  const wave=m.fired++;
  sim.sound('mtPuff');
  for(const side of [-1,1]){
    const bank=f.marks.length<=f.waves?wave:wave*2+(side+1)/2;
    const pt=f.marks[bank%f.marks.length];
    const dx=pt.x-x,dz=pt.z-z,r=Math.hypot(dx,dz);
    // Fire from the two corners of the mouth, never from the safe seam.
    const gap=side*1.72,span=side*Math.min(6.3,r*.95)*[1,.65,.44][wave];
    const nx=dz/(r||1),nz=-dx/(r||1);
    const life=Math.max(1.16,Math.hypot(r,span*2)/7.9);
    const count=sim.projs.length;
    sim.spawnProj(x+gap*nx,z+gap*nz,Math.atan2(dx,dz),0,.9,m.atk.dmg,false,'bubble',{life});
    if(sim.projs.length===count)continue;
    sim.projs[count].spent={...m.hitPlayers};
    sim.projs[count].fold={
      x:x+gap*nx,z:z+gap*nz,dx:dx-gap*nx,dz:dz-gap*nz,life,ax:nx*span,az:nz*span,cast:m.seed
    };
  }
}

// The two banks fold back together. Constant along-track speed leaves
// time to move down the centre before the bubbles meet.
export function foldBubble(q,dt){
  const {x,z,dx,dz,life,ax,az}=q.fold;
  const u=sat(1-(q.life-dt)/life),bend=Math.sin(Math.PI*u);
  q.vx=(x+u*dx+ax*bend-q.x)/dt;
  q.vz=(z+u*dz+az*bend-q.z)/dt;
}

function lash(sim,f,t){
  const m=sim.m,l=f.lane,n=Math.sin(f.aim),c=Math.cos(f.aim);
  const out=ease(t/.26),back=ease((t-1.13)/.39);
  m.tl=(l.end-l.start)*out*(1-back);
  if(t>=.26 && !f.stuck){
    f.stuck=true;sim.sound('mtStick');
    sim.burst('water',f.x+l.end*n,.23,f.z+l.end*c,7,3,.36);
  }
  if(t>.29)return;
  const active=sim.activeId;
  for(const q of sim.players){
    const dx=q.x-f.x,dz=q.z-f.z,d=dx*n+dz*c;
    if(m.hitPlayers[q.id] || d<l.start || d>l.start+m.tl || Math.abs(dx*c-dz*n)>l.width/2)continue;
    sim.activeId=q.id;
    if(!sim.hurt(m.atk.dmg,f.x,f.z,true))continue;
    m.hitPlayers[q.id]=m.hitP=true;
    if(q.state==='down'){
      const pull=Math.max(0,d-TONGUE.stop*sim.def.scale)*.08*60;
      q.kbx=-n*pull;q.kbz=-c*pull;
    }
  }
  sim.activeId=active;
}

export function runToad(sim){
  const {m}=sim,k=m.ak,f=m.toadPlan,t=m.t-f.wind;
  m.yaw=f.yaw+f.turn*ease(m.t/(f.wind*.79));
  const strike=pts=>{
    sim.hurtPlayers(q=>pts.some(a=>Math.hypot(q.x-a.x,q.z-a.z)<a.r),m.atk.dmg,f.x,f.z,!!m.atk.heavy,true);
    for(const a of pts)sim.burst('water',a.x,.21,a.z,9,5,.37);
  };
  if(t<0)return;
  if(!m.flag){
    m.flag=1;
    if(k!=='bubbles')sim.sound({bite:'mtGulp',stomp:'mtPalm',sweep:'mtKick',tongue:'mtCast',flop:'mtLeap'}[k]);
    if(!f.delay)strike(f.marks);
  }
  if(m.flag===1){
    if(f.lane)lash(sim,f,t);
    if(f.mouth && m.fired<f.waves && t>=m.fired*.43)cast(sim,f);
    if(k==='flop'){
      const a=f.marks[0],u=sat(t/f.delay);
      m.x=f.x+(a.x-f.x)*ease(u);m.z=f.z+(a.z-f.z)*ease(u);
      m.y=36*u*(1-u);
    }
    if(t>=f.delay){
      m.flag=2;
      if(f.lane){
        delete m.tl;
        if(f.guard){strike(f.guard);sim.sound('mtPalm')}
      }
      if(k==='flop'){
        const a=f.marks[0];
        strike(f.marks);sim.sound('mtBelly');
        // One hit per landing. The lip hardens outside the belly only
        // after a visible pause; a step back inside beats the outward wave.
        if(f.venom)sim.zone({k:'ring',mire:true,x:a.x,z:a.z,r:a.r+1.34,v:11,rmax:a.r+10,d:.76,
          dmg:m.atk.dmg*.5,heavy:false,hit:{...m.hitPlayers},fx:'poison',c:0x8cff4a});
      }
    }
  }
  if(t>=f.delay+f.rest){
    delete m.toadPlan;
    sim.finishMonAttack(k);
  }
}
