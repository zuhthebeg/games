import { plant } from './bramble-motion.js?v=20261225bh319';

const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const pulse=(t,a,b,c)=>ease((t-a)/(b-a))*(1-ease((t-b)/(c-b)));

// The high breast sits on just two legs. Fold the ground-side wing back
// along the spine BEFORE rolling onto it, then use the wrist as a prop.
export function emberPose(g,m,d,time,fall,pace=1){
  const t=m.t, k=m.state==='atk'?m.ak:null, f=m.emberPlan, side=f?.side||1;
  const gait=m.moving?Math.sin(m.walk*(m.moving===2?.86:1.7)):0;
  let pitch=0,roll=0,yaw=0,nod=.23,look=0,jaw=.08,thrust=0;
  let fold=.27,lift=.05,fan=0,smack=0,brace=0,down=0;
  let bend=.12,reach=0,kick=0,curl=0,raise=.028;
  if(fall||m.state==='dead'){
    down=fall?.down??ease(t/.49);
    const load=fall?.load||0;
    brace=fall?.brace||0;kick=fall?.kick||0;
    roll=fall?2.49*fall.roll:1.53*down;
    pitch=(fall?.pitch||0)+.15*down;
    bend+=1.2*load+.68*down+.66*brace;
    fold+=.67*load+.97*down+.35*brace;
    lift+=.24*load-.35*brace;fan=.21*kick;
    look=.28*down;nod+=.37*down-.49*brace;jaw+=.35*down;
    curl=-.19*down+.12*kick;
  }else if(m.state==='roar'){
    const draw=pulse(t,0,.29,.53),cry=pulse(t,.26,.55,1.75);
    bend+=.81*draw;fold+=.58*draw-.24*cry;lift+=.32*cry;
    pitch=.11*draw-.18*cry;nod+=.26*draw-.71*cry;
    jaw+=cry*(.87+.083*Math.sin(t*32));raise+=.12*cry;
    fan=.115*cry*Math.sin(t*13);
  }else if(m.state==='flinch'){
    const hit=pulse(t/m.dur,0,.16,1);
    roll=-.15*hit;look=.46*hit;nod-=.32*hit;jaw+=.33*hit;
    bend+=.72*hit;lift+=.36*hit;fold+=.34*hit;
  }else if(k&&f){
    const dt=t-f.wind,load=pulse(dt,-f.wind,-.19,.055);
    const hit=pulse(dt,-.175,.012,.41),cool=pulse(dt,.07,m.atk.a,m.atk.a+f.rest);
    const aim=Math.max(-1,Math.min(1,f.angle));
    if(k==='hornDrive'){
      bend+=.92*load+.45*hit;pitch=.14*load+.44*hit+.12*cool;
      reach=.52*hit;fold+=.76*load;thrust=.51*hit-.3*load;
      nod+=.51*load+.77*hit+.27*cool;jaw+=.25*load;
      yaw=aim*(.45*load+.6*hit);look=aim*(.5*load+.39*hit);
    }else if(k==='ashFan'){
      // Cock only the near wing. The tail follows through a link at a time.
      bend+=.51*load+.71*hit;roll=side*(.17*load-.19*hit);
      yaw=aim*(.43*load-.25*hit);look=aim*(.67*load+.43*hit);
      fan=.51*load;smack=hit;curl=side*(.17*load-.32*hit);
      nod+=.23*cool;raise+=.13*load;
    }else{
      const inhale=f.last?pulse(dt,.08,f.delay-.16,f.delay):0;
      const jet=f.last?pulse(dt,f.delay-.14,f.delay,f.delay+.46):0;
      fold+=.62*load-.23*hit;lift+=.33*load-.69*hit;
      bend+=.52*hit+.72*jet+.47*cool;pitch=-.12*load+.25*jet;
      yaw=aim*(.68*load+.73*hit+.6*inhale+.7*jet);
      look=aim*(.35*load+.26*hit+.4*inhale+.31*jet);
      jaw+=.41*inhale+.93*jet;nod+=-.37*inhale+.29*jet+.28*cool;
      thrust=.39*jet;raise+=.12*inhale;
    }
  }else if(k){
    const er=pace*(m.enr?.85:1),w=m.atk.w*er,dt=t-w,a=m.atk.a;
    const load=pulse(t,0,w*.78,w+.09),active=pulse(dt,-.11,.13,a+.17);
    const land=pulse(dt,a-.16,a,a+m.atk.r*er);
    if(k==='leap'){
      const air=pulse(dt,0,a*.47,a);
      pitch=.15*load+.38*air*(2*dt/a-1)+.17*land;
      bend+=1.08*load+.7*air+1.11*land;reach=.61*air;
      fold+=.67*load-.27*air;lift+=.42*air-.39*land;nod+=.29*land;
    }else if(k==='charge'){
      fold+=.71*load+.86*active;bend+=.87*load;
      pitch=.32*active;nod+=.51*load+.34*active;raise+=.09*active;
    }else{
      const fire=k==='fireball'?pulse(m.enr&&dt>0?dt%.4:dt,-.03,.055,.34):1;
      pitch=.21*active;nod+=-.49*load+.23*active*fire;
      jaw+=.48*load+active*(.55+.38*fire);thrust=.33*active*fire;
      lift+=.29*load-.24*active;bend+=.53*active;fold+=.32*active;
    }
  }else{
    const air=Math.sin(time*2.63);
    nod+=.063*air;look=.13*Math.sin(time*1.5);jaw+=.04*air;
    fold+=.37*Math.abs(gait);lift+=.061*air+.09*gait;
  }
  g.root.position.set(m.x,m.y,m.z);g.root.rotation.y=m.yaw+m.spin;
  g.body.position.y=d.h;g.body.rotation.set(pitch,yaw,roll);
  g.head.position.z=d.headZ-.7+thrust;g.head.rotation.set(nod,look,-.22*roll);
  g.jaw.rotation.x=jaw;
  g.legs.forEach((leg,i)=>{
    const sign=i?1:-1, stride=sign*gait, knee=bend+.56*Math.max(0,stride);
    leg.rotation.set(.61*stride-.53*knee-reach+.7*kick*sign-.35*brace,0,sign*.17*down);
    g.knees[i].rotation.x=knee+.55*kick*sign;
    const near=sign===side, beat=near?smack:0;
    const tuck=fold+(i?-.42:.21)*down;
    g.wings[i].rotation.set(-.16*brace,sign*(tuck-.47*beat),
      sign*(lift+(near?fan:-fan*.43)-.69*beat+.19*kick*sign),'YXZ');
  });
  g.tail.forEach((link,i)=>{
    const lash=k==='ashFan'?pulse(t-f.wind-i*.046,-.11,.12,.51):0;
    link.rotation.set(raise+.042*kick,curl-.13*side*lash+.055*Math.sin(time*3-.65*i),0);
  });
  plant(g);
}
