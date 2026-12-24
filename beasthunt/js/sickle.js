// Sickle Drake. Both cuts use the same frozen frame on the lake. The first
// knife scores a rail; the other one shears across that notch, not the hunter.
const clamp=t=>Math.min(1,Math.max(0,t));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function onSpentIce(m,p){
  if(!m.lastIce || m.broke.tail || m.broke.arms || m.petFocus)return false;
  const {x,z,yaw}=m.lastIce,dx=p.x-x,dz=p.z-z,sn=Math.sin(yaw),cs=Math.cos(yaw);
  const depth=dx*sn+dz*cs;
  return depth>=0 && depth<=4 && Math.abs(dx*cs-dz*sn)<=2;
}
export function sickleChoice(m,dist,ad,s,p){
  const d=dist/s,a=Math.abs(ad),{broke,last}=m;
  if(m.petFocus)return a<.51 && d<3.75 && last!=='bite'?'bite':null;
  if(a>2.32 && d<4.4 && !broke.tail && last!=='stomp')return 'stomp';
  if(a>.78)return a<2.08 && d<4.12 && !broke.arms && last!=='bite'?'bite':null;
  if(d>23)return null;
  const row=dist*Math.cos(ad)-1.36*s;
  const grid=last!=='floe' && row>(broke.tail?4:0) && row<(broke.head?12:16) &&
    Math.abs(Math.sin(ad)*dist)<6;
  if(d>4.3){
    if(grid && (last==='charge' || !broke.arms || d<7))return 'floe';
    return last==='charge'?null:'charge';
  }
  // Punish lingering on the spent centre tile, but only after the full
  // recovery. A severed plume removes that row from both attacks.
  if(onSpentIce(m,p))return 'stomp';
  if(!broke.arms && last!=='stomp' && (m.enr || last==='bite' || a>.4))return 'stomp';
  if(last==='bite'){
    if(broke.arms && d<3.6)return 'stomp';
    if(grid && !broke.arms)return 'floe';
    return d>3.5?'charge':'stomp';
  }
  if(last==='stomp' && grid && !m.enr && (!broke.arms || d>3.21))return 'floe';
  return 'bite';
}

export function sicklePlan(sim,p,rate){
  const {m}=sim,{x,z,yaw,ak:k,atk}=m,s=sim.def.scale;
  const dx=p.x-x,dz=p.z-z,a=wrap(Math.atan2(dx,dz)-yaw),side=a<0?-1:1;
  const d=Math.hypot(dx,dz)/s;
  const rear=k==='stomp' && Math.abs(a)>2.32 && !m.broke.tail;
  const hook=k==='bite' && Math.abs(a)>.78 && !m.broke.arms;
  const score=k==='stomp' && !rear && !m.broke.arms;
  // Turn the shoulder, not the beak, towards the prey.
  const offset=score?Math.min(1.85,.56*d):0;
  const angle=rear?Math.PI:hook?1.34:Math.asin(offset/Math.max(.01,d));
  const turn=k==='floe'?0:wrap(a-side*angle),aim=yaw+turn;
  const f={x,z,yaw,aim,s,turn,side,rear,hook,score,offset,wind:hook?1.07:.96,delay:.2,rest:1.47};
  if(k==='floe'){
    f.wind=atk.w*rate;f.delay=atk.a;f.rest=atk.r*rate;
  }else if(k==='stomp'){
    f.wind=rear?1.09:1.22;f.rest=rear?1.58:1.76;
    if(score && (m.enr || onSpentIce(m,p))){
      f.notch=Math.min(3.76,Math.max(2.35,d*Math.cos(angle)));
      f.delay=1.27;f.rest=1.93;
    }
  }else if(k==='charge'){
    const dot=x*Math.sin(aim)+z*Math.cos(aim);
    const edge=Math.sqrt(Math.max(0,dot*dot+(sim.R-2)**2-x*x-z*z))-dot;
    f.run=Math.max(0,Math.min(edge,Math.max(1.75*s,d*s-2.49*s)));
    f.wind=1.26;f.delay=.28+f.run/(13*s);f.rest=1.68;
  }
  return f;
}

export function sickleLane(m,i){
  const f=m.sicklePlan;
  if(!f || m.state!=='atk' || m.ak==='floe' || i>1)return null;
  const {x,z,aim,s,side,wind,delay}=f,t=m.t-wind;
  const sn=Math.sin(aim),cs=Math.cos(aim);
  const lane=(u,v,len,width,cue,yaw=aim,when=0)=>({
    x:x+s*(cs*u+sn*v),z:z+s*(cs*v-sn*u),yaw,len:s*len,width:s*width,cue,
    active:t>=when,charge:clamp(when?(t-.2)/(when-.2):m.t/wind)
  });
  if(t>=delay)return null;
  if(i){
    if(!f.notch || m.broke.arms)return null;
    return lane(-side*4.85,f.notch,9.7,2.42,'sdSplit',aim+side*Math.PI/2,1.07);
  }
  if(m.ak==='charge'){
    const front=f.run/s*clamp(t/delay),back=Math.max(0,front-1.2);
    const q=lane(0,.36+back,f.run/s+3.12-back,m.broke.arms?2.72:4.55,'sdSkate');
    q.reach=(front+3.12-back)*s;
    return q;
  }
  if(t>=.2)return null;
  if(f.rear)return m.broke.tail?null:lane(0,-1.12,3.63,3.04,'sdPlume',aim+Math.PI);
  if(f.hook)return m.broke.arms?null:lane(side*.88,.21,3.64,2.7,'sdHook',aim+side*1.34);
  if(f.score)return m.broke.arms?null:lane(side*f.offset,.66,4.36,2.46,'sdScore');
  return m.ak==='bite'?lane(0,.92,3.65,2.64,'sdFang'):lane(0,.71,3.56,2.68,'sdHeel');
}

export function runSickle(sim,pillar){
  const {m}=sim,f=m.sicklePlan,k=m.ak,t=m.t-f.wind;
  const u=clamp(m.t/(f.wind*.57));
  m.yaw=f.yaw+f.turn*u*u*(3-2*u);
  if(t<0)return;
  if(k==='charge' && m.flag!==2){
    const d=f.run*clamp(t/f.delay);
    m.x=f.x+Math.sin(f.aim)*d;m.z=f.z+Math.cos(f.aim)*d;
    if(pillar())return;
  }
  if(t<f.delay){
    if(k==='floe')sim.newAct(k,t,0);
    else {
      const i=+(t>=.2 && !!f.notch),q=sickleLane(m,i);
      if(q?.active){
        const sn=Math.sin(q.yaw),cs=Math.cos(q.yaw);
        if(!(m.fired & (1<<i))){
          m.fired|=1<<i;sim.sound(q.cue);
          const n=i?6:f.score?3:1;
          for(let j=0;j<n;j++){
            const d=k==='charge'?0:q.len*(j+.5)/n;
            sim.burst(f.rear?'feather':'ice',q.x+sn*d,.23,q.z+cs*d,n===1?7:3,4,.32);
          }
        }
        sim.hurtPlayers(p=>{
          const dx=p.x-q.x,dz=p.z-q.z,d=dx*sn+dz*cs;
          return d>=0 && d<=(q.reach??q.len) && Math.abs(dx*cs-dz*sn)<=q.width/2;
        },m.atk.dmg,m.x,m.z,!!m.atk.heavy,true);
      }
    }
  }
  m.flag=t<f.delay?1:2;
  if(t>=f.delay+f.rest){
    delete m.sicklePlan;
    if(k==='floe'){
      if(!m.broke.tail && !m.broke.arms)m.lastIce=m.iceGrid;
      delete m.iceGrid;
    }
    sim.finishMonAttack(k);
  }
}
