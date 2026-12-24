// Mire Lotus: the thorns pin the edges first. The maw waits for prey
// in the untouched middle. Reuse the spent ground, or tear off the thorns.
const sat=u=>Math.max(0,Math.min(1,u));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function lotusChoice(m,dist,ad,s){
  const a=Math.abs(ad),d=dist/s,{broke,last}=m;
  if(m.petFocus)return d<3.7 && a<.45 && last!=='bite'?'bite':null;
  if(d>21)return null;
  if(a>2.34 && d<4.29 && !broke.tail && last!=='stomp')return 'stomp';
  if(a>.77){
    if(a<2.12 && d<4.35 && !broke.arms && last!=='bite')return 'bite';
    return !broke.tail && last!=='germinate' && d<16?'germinate':null;
  }
  if(d>4.35){
    if(d<16 && last!=='germinate' && (!broke.tail || last==='charge'))return 'germinate';
    return last==='charge'?null:'charge';
  }
  if(last==='stomp')return broke.tail?'bite':'germinate';
  if(m.enr && !broke.arms || last==='bite')return 'stomp';
  return 'bite';
}

export function lotusPlan(sim,p,rate){
  const {m}=sim,{x,z,yaw,ak:k,atk}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw),side=a<0?-1:1;
  const pod=k==='stomp' && Math.abs(a)>2.34 && !m.broke.tail;
  const hook=k==='bite' && Math.abs(a)>.77 && !m.broke.arms;
  const turn=k==='germinate'?0:wrap(a-(pod?side*Math.PI:hook?side*1.26:0));
  const aim=yaw+turn;
  const f={x,z,yaw,aim,s,turn,side,pod,hook,wind:hook?1.07:.98,delay:.18,rest:1.46};
  if(k==='germinate'){
    f.wind=atk.w*rate;f.delay=atk.a;f.rest=atk.r*rate;
  }else if(k==='stomp'){
    f.wind=pod?1.08:1.24;
    f.rest=pod?1.59:1.82;
    if(!pod && m.enr && !m.broke.arms){
      f.close=1.04;
      f.delay=f.close+.18;
      f.rest=1.95;
    }
  }else if(k==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.max(2*s,Math.hypot(dx,dz)-2.57*s)));
    f.wind=1.26;f.delay=.28+f.run/(14*s);f.rest=1.8;
  }
  return f;
}

export function lotusLane(m,i){
  const f=m.lotusPlan;
  if(!f || m.state!=='atk' || m.ak==='germinate')return null;
  const {x,z,aim,s,side,wind,delay,close}=f,t=m.t-wind;
  if(t>=delay)return null;
  const lane=(start,off,len,width,cue,yaw=aim,wait=0)=>({
    x:x+s*(start*Math.sin(yaw)+off*Math.cos(yaw)),
    z:z+s*(start*Math.cos(yaw)-off*Math.sin(yaw)),
    yaw,len:s*len,width:s*width,cue,active:t>=wait,charge:sat(m.t/(wind+wait))
  });
  if(i){
    if(i>2 || !close || m.broke.arms || t>=.18)return null;
    return lane(.82,i===1?2.73:-2.73,3.98,2.26,'mlFence');
  }
  if(m.ak==='charge'){
    const front=f.run/s*sat(t/delay),back=Math.max(0,front-1.05);
    const q=lane(.35+back,0,f.run/s+3.16-back,m.broke.head?2.24:3.43,'mlRun');
    q.reach=(front+3.16-back)*s;
    return q;
  }
  if(m.ak==='bite')return f.hook?
    lane(.8,0,3.68,2.4,'mlHook',aim+side*1.26):
    lane(.91,0,3.61,m.broke.head?1.73:2.88,'mlBite');
  if(f.pod)return lane(.97,0,3.45,2.88,'mlPod',aim+Math.PI);
  // The centre is not threatening until the outside jaws have released.
  if(close && t<.18)return null;
  const q=lane(.59,0,4.21,m.broke.head?1.97:3.2,'mlMaw',aim,close);
  if(close)q.charge=sat((t-.18)/(close-.18));
  return q;
}

export function runLotus(sim,pillar){
  const {m}=sim,f=m.lotusPlan,k=m.ak,t=m.t-f.wind;
  const u=sat(m.t/(f.wind*.53));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  if(k==='charge' && m.flag!==2){
    const d=f.run*sat(t/f.delay);
    m.x=f.x+Math.sin(f.aim)*d;m.z=f.z+Math.cos(f.aim)*d;
    if(pillar())return;
  }
  if(t<f.delay){
    if(k==='germinate')sim.newAct(k,t,0);
    else for(let i=0;i<3;i++){
      const q=lotusLane(m,i);
      if(!q?.active)continue;
      const sn=Math.sin(q.yaw),cs=Math.cos(q.yaw);
      if(!(m.fired&(1<<i))){
        m.fired|=1<<i;
        if(i!==2)sim.sound(q.cue);
        const at=k==='charge'?0:1.99*f.s;
        sim.burst(i||f.hook?'spark':f.pod?'poison':'water',q.x+sn*at,.35,q.z+cs*at,7,4,.34);
      }
      // Keep the same hit ledger through the closing beat.
      sim.hurtPlayers(p=>{
        const dx=p.x-q.x,dz=p.z-q.z,d=dx*sn+dz*cs;
        return d>=0 && d<=(q.reach??q.len) && Math.abs(dx*cs-dz*sn)<=q.width/2;
      },i?16:m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
    }
  }
  m.flag=t<f.delay?1:2;
  if(t>=f.delay+f.rest){
    delete m.lotusPlan;
    if(k==='germinate'){delete m.budEnr;delete m.buds;delete m.bulb;}
    sim.finishMonAttack(k);
  }
}
