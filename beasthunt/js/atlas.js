// Tide Atlas. The lighthouse casts two opposite shadows over the reef.
// The outbound and returning fronts share one fixed world-space centre.
export const CHANNEL=.37, TIDE_RADIUS=24;
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>sat(x)**2*(3-2*sat(x));

export function atlasChoice(m,dist,ad,s,now){
  const d=dist/s,a=Math.abs(ad),last=m.last;
  if(m.zones?.some(q=>q.tide))return null;
  if(m.petFocus)return a<.48 && d<4.6 && last!=='bite'?'bite':null;
  if(a>1.86){
    if(!m.broke.tail && d<5.86 && last!=='sweep')return 'sweep';
    return null;
  }
  if(a>1.73)return null; // pivot far enough to set the shoulder
  if(dist<22 && !(m.ebbUntil>now) && last!=='highwater' &&
    (d>5.05 || m.reefBeats>=2))return 'highwater';
  if(d>4.87)return null;
  if(a>.56)return last==='stomp'?null:'stomp';
  if(last==='bite')return d<4.58?'stomp':null;
  return 'bite';
}

export function atlasPlan(sim,p){
  const {m}=sim,s=sim.def.scale,k=m.ak,yaw=m.yaw;
  const b=Math.atan2(p.x-m.x,p.z-m.z)-yaw,a=Math.atan2(Math.sin(b),Math.cos(b));
  // A hunter dead astern may get either bank. Wrap the aim across
  // the +/- pi seam before limiting how far the shell can pivot.
  const side=Math.abs(Math.sin(a))<.08?-(m.bank||-1):Math.sign(a);
  const offset=k==='sweep'?2.69:k==='stomp'?.9:0;
  const arc=a-side*offset;
  const turn=Math.max(-.93,Math.min(.93,Math.atan2(Math.sin(arc),Math.cos(arc)))),aim=yaw+turn;
  const f={x:m.x,z:m.z,s,side,yaw,turn,aim,wind:1,delay:0,rest:1.38,marks:[]};
  if(!m.petAt){
    m.bank=side;
    m.reefBeats=k==='highwater'?0:Math.min(2,1+(m.reefBeats||0));
  }
  const mark=(x,z,r,at,cue,part=null)=>{
    const u=Math.sin(aim),v=Math.cos(aim);
    f.marks.push({x:f.x+s*(x*v+z*u),z:f.z+s*(z*v-x*u),r:r*s,at,cue,part});
    f.delay=at;
  };
  if(k==='highwater'){
    f.wind=1.92;f.delay=m.broke.arms?1.66:3.8;f.rest=1.13;
    f.gap=aim+side*.91;
    f.half=CHANNEL;
    f.drift=(m.enr||m.phase) && !m.broke.head?side*.51:0;
    m.ebbUntil=sim.clock+11;
  }else if(k==='bite'){
    f.wind=.91;
    mark(0,3.43,1.48,0,'taSnap');
    if(!m.broke.head)mark(0,5.02,1.12,.28,'taSpout','head');
  }else if(k==='stomp'){
    f.wind=1.24;f.rest=1.53;
    mark(side*2.55,1.85,1.57,0,'taStamp');
    if(!m.broke.arms){
      mark(side*3.91,2.76,1.27,.29,'taShelf','arms');
      mark(side*5.32,3.64,1.24,.58,'taBreach','arms');
    }
  }else if(k==='sweep'){
    f.wind=1.15;f.rest=1.49;
    // The fan swings on the tail socket, not the centre of the shell.
    for(let j=0;j<4;j++){
      const phi=.46*j;
      mark(side*2.57*Math.sin(phi),-1.66-2.57*Math.cos(phi),1.58,.16*j,
        j===0?'taAnchor':j===3?'taWake':null,'tail');
    }
  }
  return f;
}

export function inShadow(z,p){
  const a=Math.atan2(p.x-z.x,p.z-z.z)-z.gap;
  return Math.abs(Math.cos(a))>=Math.cos(z.half);
}

export function runAtlas(sim){
  const m=sim.m,k=m.ak,f=m.atlasPlan,t=m.t-f.wind;
  const dmg=m.atk.dmg;
  if(!m.flag)m.yaw=f.yaw+f.turn*smooth(m.t/(f.wind*.75));
  if(k==='highwater'){
    if(!f.lit && m.t>=.4){
      f.lit=true;sim.sound('taBell');
      sim.burst('water',f.x,f.s*5.22,f.z,7,3,.48);
    }
    if(t>=0 && !m.flag){
      const {x,z,gap,half,drift}=f;
      sim.zone({k:'ring',tide:true,cast:m.seed,x,z,r:2.6,v:13,rmax:TIDE_RADIUS,d:0,gap,half,drift,
        dmg,heavy:true,hit:{},fx:'water',c:0x37e7ff});
      sim.sound('taFlood');
      for(const i of [-1,1]){
        const [px,pz]=sim.mPt(i*2.55,1.85);
        sim.burst('water',px,.2,pz,10,6,.58);
      }
    }
  }
  if(t<0)return;
  for(const q of f.marks){
    if(q.done || t<q.at)continue;
    q.done=true;
    if(m.broke[q.part])continue;
    if(q.cue)sim.sound(q.cue);
    sim.hurtPlayers(p=>Math.hypot(p.x-q.x,p.z-q.z)<q.r,dmg,q.x,q.z,!!m.atk.heavy,true);
    sim.burst(k==='stomp' && q.at?'crystal':'water',q.x,.24,q.z,8,5,.45);
  }
  m.flag=t>=f.delay?2:1;
  if(t>=f.delay+f.rest){
    delete m.atlasPlan;
    sim.finishMonAttack(k);
  }
}
