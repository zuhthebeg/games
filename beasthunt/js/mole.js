// The rays read depth, not a point. After a full dig, split the rock
// across that depth. Both banks travel inwards along the same fracture.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sat=x=>Math.max(0,Math.min(1,x));
export function moleChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad),{broke,last}=m;
  if(m.petFocus || d>21)return null;
  if(a>2.4)return !broke.tail && d<=5.26 && last!=='stomp'?'stomp':null;
  if(a>.83)return a<2.17 && d<=4.98 && !broke.arms && last!=='stomp'?'stomp':null;
  if(a>.38)return null;
  if(d>10.45)return last==='charge'?null:'charge';
  if(!broke.head && (m.sounded || m.enr && last!=='stomp') && d>=2.45)return 'stomp';
  if(m.digDue && d>2.3)return 'furrow';
  if(d>4.93)return last==='furrow' || m.crossed?'charge':'furrow';
  if(last==='bite')return 'stomp';
  if(last==='stomp' && !m.crossed && d>3.31 && !broke.head && !broke.tail)return 'furrow';
  return 'bite';
}

export function molePlan(sim,p){
  const {m}=sim,{x,z,yaw,ak}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)/s;
  const a=wrap(Math.atan2(dx,dz)-yaw),side=a<0?-1:1;
  const heave=ak==='stomp',rear=heave && Math.abs(a)>2.4;
  const claw=heave && !rear && Math.abs(a)>.83;
  const cross=heave && !rear && !claw && !m.broke.head && (m.sounded || m.enr) && d>=2.45 && d<=10.45;
  const turn=wrap(a-(rear?Math.PI:claw?side*1.21:0)),aim=yaw+turn;
  const f={x,z,yaw,aim,s,side,turn,rear,claw,cross:!!cross,wind:.95,delay:.2,rest:1.31};
  if(ak==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge/s,d-3.12));
    f.travel=.18+f.run/12;
    f.wind=1.32;f.delay=f.travel+.1;f.rest=1.68;
  }else if(cross){
    f.depth=d;f.wind=1.4;f.delay=.8;f.rest=2.11;
  }else if(heave){
    f.wind=1.1;f.delay=.25;f.rest=1.63;
  }
  return f;
}

// All widths are half widths. Render and hit-test the same rows as
// furrow. The reverse bank uses negative local Z and reversed arrows.
export function moleField(m){
  const f=m.molePlan;
  if(!f || m.state!=='atk')return null;
  const {x,z,s,wind,delay,aim,side,claw,rear,cross}=f,t=m.t-wind;
  if(t>=delay || rear && m.broke.tail || claw && m.broke.arms || cross && m.broke.head)return null;
  const yaw=aim+(cross?Math.PI/2:claw?side*1.21:rear?Math.PI:0);
  const field={x,z,yaw,scale:s,hot:t>=0,charge:sat(m.t/wind),beat:0};
  if(cross){
    const edge=6.6,width=m.broke.arms?1.09:1.82;
    // One deterministic strip per tick even across snapshot restores.
    const tick=Math.max(0,Math.floor(60*t+1e-7));
    const lo=t<0?0:edge*sat(1-tick/36),hi=t<0?edge:Math.min(edge,lo+2.2);
    const u=-f.depth;
    return {...field,beat:1,stop:0,cross:true,rows:[{u,width,lo,hi},{u,width,lo:-hi,hi:-lo,reverse:true}]};
  }
  const short=m.broke.head;
  let row;
  if(m.ak==='charge'){
    const reach=f.run*sat(t/f.travel);
    row={u:0,width:short?1.17:1.67,lo:1.71+reach,hi:(short?4.05:4.71)+(t<0?f.run:reach)};
  }else if(rear)row={u:0,width:1.55,lo:1.72,hi:5.28};
  else if(claw)row={u:0,width:1.49,lo:1.41,hi:5};
  else if(m.ak==='bite')row={u:0,width:short?1.17:1.55,lo:1.39,hi:short?4.2:4.96};
  else row={u:0,width:m.broke.arms?1.69:2.47,lo:1.18,hi:5.05};
  return {...field,rows:[row]};
}

export function runMole(sim,pillar){
  const {m}=sim,f=m.molePlan,t=m.t-f.wind;
  const u=sat(m.t/(.52*f.wind));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  if(m.ak==='charge' && m.flag!==2){
    const d=f.s*f.run*sat(t/f.travel);
    m.x=f.x+Math.sin(f.aim)*d;m.z=f.z+Math.cos(f.aim)*d;
    if(pillar())return;
  }
  m.flag=t<f.delay?1:2;
  if(m.flag===2){
    if(t>=f.delay+f.rest){
      // Spend three close strokes packing the earth for a fresh dig.
      if(f.cross)m.crossed=true;
      else if(m.ak!=='charge'){
        m.strokes=(m.strokes||0)+1;
        m.digDue=m.strokes>=3;
      }
      delete m.molePlan;
      sim.finishMonAttack(m.ak);
    }
    return;
  }
  const q=moleField(m);
  if(!q)return;
  const c=Math.cos(q.yaw),s=Math.sin(q.yaw);
  if(!m.fired || f.cross && m.fired===1 && q.rows[0].lo===0){
    const close=m.fired++>0;
    sim.sound(close?'stLock':f.cross?'stRift':f.claw?'stClaw':f.rear?'stBell':
      m.ak==='bite'?'stNip':m.ak==='charge'?'stDrill':'stHeave');
    for(const row of q.rows){
      const v=(row.lo+row.hi)*.5;
      sim.burst(close?'crystal':'dust',q.x+q.scale*(c*row.u+s*v),.25,q.z+q.scale*(c*v-s*row.u),5,4,.32);
    }
  }
  sim.hurtPlayers(p=>{
    const dx=(p.x-q.x)/q.scale,dz=(p.z-q.z)/q.scale;
    const x=c*dx-s*dz,z=s*dx+c*dz;
    return q.rows.some(r=>Math.abs(x-r.u)<=r.width && z>=r.lo && z<=r.hi);
  },m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
}
