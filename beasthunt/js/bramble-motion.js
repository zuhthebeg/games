// The first hunt uses a procedural rig, not a GLB clip. Author absolute
// joint angles: a seek, flinch, or recovery must not inherit the last pose.
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const bell=(x,a,b,c)=>smooth((x-a)/(b-a))*(1-smooth((x-b)/(c-b)));

// Exact support on the small rigid meshes. A severed tail is no longer a
// descendant, and shrinking either tusk changes its support automatically.
export function plant(G) {
  G.root.updateMatrixWorld(true);
  let floor=Infinity;
  G.body.traverseVisible(o=>{
    if(!o.isMesh)return;
    const a=o.geometry.attributes.position.array,e=o.matrixWorld.elements;
    let low=Infinity;
    for(let j=0;j<a.length;j+=3)low=Math.min(low,e[1]*a[j]+e[5]*a[j+1]+e[9]*a[j+2]);
    floor=Math.min(floor,low+e[13]);
  });
  G.body.position.y+=(G.root.position.y+.012-floor)/G.root.scale.y;
  G.body.updateMatrixWorld(true);
}
export function bramblePose(G,m,d,clock,fall,pace=1) {
  const t=m.t, state=m.state, f=m.rooting, k=state==='atk'?m.ak:null;
  const stride=m.moving===2?.86:1.7, gait=m.walk*stride;
  const breath=Math.sin(clock*3.7);
  let pitch=0,roll=0,yaw=0,nod=.09,look=0,jaw=.04,thrust=0,curl=0,lift=0;
  let fold=0,brace=0,kick=0,rake=0,flail=0,rest=0,reach=0;
  if(fall || state==='dead'){
    const down=fall?.down??smooth(t/.53),load=fall?.load??0;
    flail=fall?.kick??0;brace=fall?.brace??0;
    fold=load*.92+down*.47+brace*.7;
    pitch=(fall?.pitch??0)+.11*load;
    roll=fall?2.12*fall.roll:1.49*down;
    nod=.09+.24*down+.22*flail-.36*brace;
    look=-.26*down+.14*flail;jaw+=.27*down;curl=.15*flail;
  }else if(state==='roar'){
    const draw=bell(t,0,.31,.53),call=bell(t,.32,.54,1.66),snort=bell(t,.89,1.1,1.53);
    fold=.65*draw+.16*call;pitch=.11*draw-.16*call;
    nod+=.21*draw-.63*call-.21*snort; jaw+=.67*call+.24*snort;
    look=.13*call*Math.sin((t-.5)*7);lift=.24*call;
  }else if(state==='flinch'){
    const u=t/Math.max(.01,m.dur),jolt=bell(u,0,.115,1);
    nod-=.45*jolt;look=.38*jolt*Math.cos(14*t);thrust=-.3*jolt;
    roll=.13*jolt*Math.sin(16*t);jaw+=.39*jolt;fold=.57*jolt;
  }else if(f && k){
    const dt=t-f.wind, u=t/f.wind;
    const load=smooth(u/.72)*(1-smooth((dt+.15)/.15));
    const hit=bell(dt,-.15,0,k==='tuskDig'?.39:.51);
    rest=bell(dt,.04,.41,m.atk.a+f.rest);
    const power=f.short?.66:f.rage?1.15:1;
    curl=f.side*(.16*load-.21*hit);fold=.68*load+.36*rest;
    if(k==='tuskDig'){
      // Dig under one cheek. The head whips up, then hangs within reach.
      nod+=.36*load-.53*hit+.29*rest;
      look=f.side*(.25*load+.55*hit*power+.17*rest);
      roll=f.side*(-.12*load+.085*hit);jaw+=.27*hit+.13*rest;
      thrust=-.18*load+.45*hit*power+.19*rest;pitch=.065*load-.06*hit+.05*rest;
    }else{
      kick=hit*power;reach=load;
      pitch=.1*load+.19*kick;roll=f.side*(.14*load+.18*kick);
      yaw=-f.side*(f.back?.11:.34)*kick;look=f.side*(.58*load+.28*hit);
      lift=.29*load+.12*kick;nod+=.16*load+.18*rest;
    }
  }else if(k){
    const w=m.atk.w*pace*(m.enr?.85:1),u=t/w,dt=t-w;
    rest=smooth((dt-m.atk.a)/(m.atk.r*pace*(m.enr?.85:1)));
    if(k==='stomp'){
      const rise=bell(u,0,.71,1),slam=bell(dt,-.1,.03,.75);
      pitch=-.4*rise+.13*slam;fold=.53*rise+.85*slam;nod-=.17*rise;jaw+=.26*rise;
    }else if(k==='charge'||k==='thorn'){
      const load=smooth(u)*(1-smooth(dt/.22)),run=smooth(dt/.14)*(1-rest);
      if(k==='charge')for(const beat of [.26,.68]){
        rake+=.66*bell(u,beat-.22,beat-.1,beat)-.69*bell(u,beat-.1,beat,beat+.17);
      }
      fold=.72*load;roll=rake*.065;pitch=.064*load;
      nod+=.32*load+.18*run;thrust=-.26*load+.19*run;lift=.21*load+.13*run;
      if(k==='thorn')curl=.23*Math.sin(t*18)*(load+run);
    }
  }else{
    nod+=(state==='idle'?.19:0)+.045*breath;jaw+=.028*breath;
    pitch=.017*breath;look=.08*Math.sin(clock*1.9);
  }
  G.root.position.set(m.x,m.y,m.z);G.root.rotation.y=m.yaw+m.spin;
  G.body.position.y=d.h;G.body.rotation.set(pitch,yaw,roll);
  G.head.position.z=d.headZ-.7+thrust;G.head.rotation.set(nod,look,-roll*.33);
  G.jaw.rotation.x=jaw;
  for(let i=0;i<4;i++){
    const side=i%2?1:-1,front=i<2,leg=G.legs[i],knee=G.knees[i];
    const walk=m.moving && (state==='chase'||m.moving===2&&k);
    const swing=walk?Math.sin(gait+(i===0||i===3?0:Math.PI)):0;
    // Fold in opposite directions at the carpus and the hock.
    const tuck=fold*(front?1:.62),bend=front?1:-1;
    let hip=swing*(m.moving===2?.74:.46)-bend*tuck*.54;
    let flex=bend*(tuck+.39*Math.max(0,swing)),splay=0;
    if(i===0){hip+=rake;flex+=.4*Math.abs(rake)}
    if(!front && side===f?.side){
      hip+=.56*reach+(f.back?1.21:.53)*kick;
      flex-=1.07*reach;splay=side*(.24*reach+(f.back?.34:1.04)*kick);
    }
    hip+=flail*(front?1:-1)*side*.77;
    flex+=flail*side*.49;
    if(front)hip-=.24*brace;
    leg.rotation.set(hip,0,splay);knee.rotation.x=flex;
  }
  G.tail.forEach((seg,i)=>seg.rotation.set(lift+.04,curl+.09*Math.sin(clock*3+i*.65),0));
  plant(G);
}
