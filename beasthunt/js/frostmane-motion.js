// Rigid chapter-one rig. The front paw and gaze mark the crack; the
// delayed whip passes down the five tail links before the outer eruption.
import {plant} from './bramble-motion.js?v=20261225bh335';
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const pulse=(t,a,b,c)=>ease((t-a)/(b-a))*(1-ease((t-b)/(c-b)));
export function frostPose(g,m,d,time,fall,pace=1){
  const t=m.t,f=m.frostMark,k=m.state==='atk'?m.ak:null,side=f?.side||1;
  let pitch=0,yaw=0,roll=0,nod=.07,look=0,jaw=.05,thrust=0;
  let tuck=0,push=0,kick=0,reach=0,paw=0,coil=0,lift=0,whip=0;
  if(fall||m.state==='dead'){
    const down=fall?.down??ease(t/.47),load=fall?.load||0;
    kick=fall?.kick||0;push=fall?.brace||0;
    tuck=1.23*load+.63*down+.68*push;
    roll=fall?2.53*fall.roll:1.54*down;
    pitch=(fall?.pitch||0)+.12*load-.1*push;
    nod+=.47*down-.51*push+.22*kick;look=.25*down;
    jaw+=.33*down;coil=-.21*down+.19*kick;
  }else if(m.state==='roar'){
    const draw=pulse(t,0,.28,.5),howl=pulse(t,.28,.55,1.72);
    tuck=.83*draw;pitch=.09*draw-.19*howl;
    nod+=.22*draw-.94*howl;jaw+=howl*(.7+.07*Math.sin(t*24));
    lift=.17*howl;look=.12*howl*Math.sin(t*5);
  }else if(m.state==='flinch'){
    const hit=pulse(t/m.dur,0,.14,1);
    tuck=.79*hit;roll=.17*hit;look=-.46*hit;nod-=.35*hit;jaw+=.31*hit;
  }else if(k && f){
    const dt=t-f.wind, load=pulse(dt,-f.wind,-.19,.01);
    const snap=pulse(dt,-.17,0,.38),rest=pulse(dt,.05,m.atk.a,m.atk.a+f.rest);
    const turn=Math.max(-1,Math.min(1,f.angle));
    if(k==='iceFang'){
      thrust=-.26*load+.67*snap;reach=.83*snap;
      look=turn*(.35*load+.65*snap);jaw+=.81*load+.14*rest;
      pitch=.11*load+.15*snap;nod+=.14*load+.38*snap+.31*rest;
      tuck=.88*load+.47*rest;lift=.23*load;
    }else{
      const lash=pulse(dt,.10,f.delay-.13,f.delay+.32);
      yaw=turn*(.31*load+.18*snap-.24*lash);
      look=turn*(.77*load+.68*snap+.44*lash);
      roll=side*(.18*load-.16*snap);paw=load;
      pitch=-.14*load+.19*snap;tuck=.45*load+.95*snap+.5*rest;
      nod+=.24*snap+.36*rest;jaw+=.32*load;
      coil=side*(.26*load-.16*snap);lift=.23*load;whip=dt;
    }
  }else if(k){
    const w=m.atk.w*pace*(m.enr?.85:1),dt=t-w,load=pulse(t,0,w*.82,w+.07);
    const air=pulse(dt,0,m.atk.a*.47,m.atk.a);
    const land=pulse(dt,m.atk.a-.15,m.atk.a,m.atk.a+m.atk.r*pace*(m.enr?.85:1));
    if(k==='leap'){
      pitch=.12*load+.44*air*(2*dt/m.atk.a-1)+.14*land;
      tuck=1.18*load+1.07*land;reach=1.24*air;lift=.23*air;nod+=.32*land;
    }else if(k==='spit'){
      const spit=pulse(dt,-.1,.065,.51);
      nod+=-.59*load+.28*spit;thrust=.5*spit;jaw+=.35*load+.68*spit;tuck=.48*load;
    }else{nod+=.34*load+.19*air;reach=.51*Math.sin(t*21)*air;tuck=.95*load;lift=.2*air}
  }else{
    nod+=.049*Math.sin(time*3);look=.14*Math.sin(time*1.9);jaw+=.03*Math.sin(time*5);
  }
  g.root.position.set(m.x,m.y,m.z);g.root.rotation.y=m.yaw+m.spin;
  g.body.position.y=d.h;g.body.rotation.set(pitch,yaw,roll);
  g.head.position.z=d.headZ-.7+thrust;g.head.rotation.set(nod,look,-.32*roll);
  g.jaw.rotation.x=jaw;
  g.legs.forEach((leg,i)=>{
    const front=i<2,bend=front?1:-1,sign=i%2?1:-1;
    const gait=m.moving?Math.sin(m.walk*1.95+sign*bend*Math.PI/2):0;
    const plant=front&&sign===side?paw:0;
    const fold=tuck*(front?1:.76);
    leg.rotation.set(.49*gait-bend*(.51*fold+reach)+.8*kick*sign*bend-(front?.37*push+.99*plant:0),0,sign*.26*plant);
    g.knees[i].rotation.x=bend*(fold+.37*Math.max(0,gait))+.52*kick*sign+.61*plant;
  });
  g.tail.forEach((o,i)=>{
    const wave=k==='iceSeam'?pulse(whip-.047*i,0,.49,.89):0;
    o.rotation.set(.036+lift-.16*wave,coil-side*.46*wave+.073*Math.sin(time*4-i*.74),0);
  });
  plant(g);
}
