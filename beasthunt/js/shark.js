// The wedge saves the heat of a full press. Both ends stamp the ash,
// then the seam between them opens. Fracturing the wedge vents it.
const clamp=x=>Math.min(1,Math.max(0,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));

export function sharkChoice(m,dist,ad,s){
  const d=dist/s,a=Math.abs(ad),{broke,last}=m;
  if(m.petFocus)return !m.tempered && last!=='bite' && a<.4 && d<4?'bite':null;
  if(a>2.38)return !broke.tail && last!=='stomp' && d<5.45?'stomp':null;
  if(a>.78)return a<2.22 && !broke.arms && last!=='stomp' && d<4.84?'stomp':null;
  if(d>21)return null;
  if(d>5.05){
    if(a>.49)return null;
    if(last!=='press' && a<.32 && (d<6.4 || !broke.arms && d<11.7))return 'press';
    return last!=='charge'?'charge':null;
  }
  if(last!=='stomp' && (!broke.head && (m.tempered || m.enr) || last==='bite' && d<4.4))return 'stomp';
  if(a>.6)return null;
  if(a<.36 && last!=='press' && (last==='bite' || last==='stomp' || d>4.6))return 'press';
  return 'bite';
}

export function sharkPlan(sim,p){
  const {m}=sim,{x,z,yaw,ak}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw);
  const side=a<0?-1:1,drop=ak==='stomp';
  const rear=drop && Math.abs(a)>2.38,fin=drop && !rear && Math.abs(a)>.78;
  const turn=wrap(a-(rear?Math.PI:fin?side*1.72:0)),aim=yaw+turn;
  const split=drop && !rear && !fin && !m.broke.head && !!(m.tempered || m.enr);
  const f={x,z,s,yaw,aim,turn,side,rear,fin,split,wind:1,delay:.21,rest:1.42};
  if(drop){
    f.wind=split?1.34:1.13;
    f.delay=split?1.29:.24;
    f.rest=split?1.93:1.58;
  }else if(ak==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.hypot(dx,dz)-3.6*s));
    f.travel=.19+f.run/(12*s);
    f.wind=1.28;f.delay=f.travel+.08;f.rest=1.81;
  }
  return f;
}

// Same local boxes in the HUD and on every owner. For a slide, paint
// the entire path but only hit as far as the moving hammerhead.
export function hammerField(m){
  const f=m.sharkPlan;
  if(!f || m.state!=='atk')return null;
  const {x,z,s,aim,side,rear,fin,split,wind,delay}=f,t=m.t-wind;
  if(t>=delay || (rear && m.broke.tail) || (fin && m.broke.arms) || (split && m.broke.head))return null;
  const seam=split && t>=.24,age=seam?t-1.06:t;
  let boxes,front;
  if(rear)boxes=[{l:-1.82,r:1.82,a:-5.48,b:-1.47}];
  else if(fin)boxes=[{l:side*3-1.91,r:side*3+1.91,a:-2.29,b:1.42}];
  else if(seam)boxes=[{l:-1.52,r:1.52,a:1.16,b:7.65}];
  else if(split)boxes=[-1,1].map(i=>({l:i*2.84-1.32,r:i*2.84+1.32,a:1.16,b:5.53}));
  else if(m.ak==='charge'){
    const d=f.run/s*clamp(t/f.travel),w=m.broke.head?1.36:2.46;
    front=d+3.86;
    boxes=[{l:-w,r:w,a:Math.max(.54,d-.84),b:f.run/s+3.86}];
  }else{
    const w=m.ak==='bite'?1.28:m.broke.head?1.51:3.46;
    boxes=[{l:-w,r:w,a:1.12,b:5.13}];
  }
  return {x,z,yaw:aim,scale:s,boxes,front,seam,split,hot:age>=0,charge:clamp(1+age/(seam?.82:wind))};
}

export function runShark(sim,pillar){
  const {m}=sim,f=m.sharkPlan,k=m.ak,t=m.t-f.wind;
  const u=clamp(m.t/(.56*f.wind));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  const sn=Math.sin(f.aim),cs=Math.cos(f.aim);
  if(k==='charge' && m.flag!==2){
    const d=f.run*clamp(t/f.travel);
    m.x=f.x+sn*d;m.z=f.z+cs*d;
    if(pillar())return;
  }
  m.flag=t<f.delay?1:2;
  if(m.flag===1){
    const q=hammerField(m);
    if(!q?.hot)return;
    const beat=q.seam?2:1;
    if(m.fired<beat){
      m.fired=beat;
      sim.sound(q.seam?'khSeam':f.rear?'khFork':f.fin?'khFin':k==='charge'?'khSlide':k==='bite'?'khSaw':'khDrop');
      for(const {l,r,a,b} of q.boxes){
        const u=(l+r)*.5*f.s,v=(a+(q.front??b))*.5*f.s;
        sim.burst(q.seam?'fire':f.fin||f.split?'spark':'dust',f.x+cs*u+sn*v,.24,f.z+cs*v-sn*u,5,4,.31);
      }
    }
    sim.hurtPlayers(p=>{
      const dx=p.x-f.x,dz=p.z-f.z,u=(dx*cs-dz*sn)/f.s,v=(dx*sn+dz*cs)/f.s;
      return q.boxes.some(({l,r,a,b})=>u>=l && u<=r && v>=a && v<=(q.front??b));
    },m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
  }else if(t>=f.delay+f.rest){
    delete m.sharkPlan;
    sim.finishMonAttack(k);
  }
}
