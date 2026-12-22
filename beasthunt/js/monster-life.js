// Presentation only. Pose, voice and impact share the same clock on host and guests.
const group = {};
for (const [type, ids] of Object.entries({
  heavy:'bramble boar warrok stag mammoth atlas forge ram walrus mandrill slag camel yak basin rhino',
  bird:'gale jade crane owl penguin pelican darter glider sickle chord',
  shell:'weaver scorp crab shrimp weevil scarab orchid lacquer looper',
  tide:'ray opal goby shark loom sepia dancer eel',
  hiss:'wyrm cobra chameleon frill caiman newt veil hydra',
  spirit:'lantern golem moth bell lotus fennec reaper',
})) for (const id of ids.split(' ')) group[id]=type;
const profile = {
  // fundamental, throat, nasal resonance, air, impact delay, roll
  heavy:[52,320,710,.39,.52,.71], bird:[256,1050,2520,.28,.39,.48],
  shell:[120,690,2150,.72,.35,.61], tide:[71,440,1170,.47,.44,.45],
  hiss:[92,590,2290,.95,.38,.54], spirit:[183,870,1650,.22,.42,.47],
  beast:[83,520,1250,.46,.41,.61]
};
const smooth = x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
export function fallPose(id,time,dur=3) {
  const [, , , ,delay,roll] = profile[group[id]||'beast'];
  const d=Math.max(.1,dur||3), hit=Math.min(delay,d*.33), rise=Math.min(.78,d*.32);
  const t=Math.max(0,Math.min(time,d)), a=t/hit, b=(t-d+rise)/rise;
  const load=smooth(a/.31)*(1-smooth((a-.31)/.28)), land=smooth((a-.18)/.82);
  const push=smooth(b), down=land*(1-push);
  const rebound=Math.sin(Math.max(0,t-hit)*21)*Math.exp(-Math.max(0,t-hit)*6)*down;
  const kick=down*Math.sin((t-hit)*10)*Math.exp(-Math.max(0,t-hit)*1.8);
  const brace=Math.sin(Math.PI*push);
  return {hit, down, kick, brace, load,
    roll:roll*(down-.17*rebound-.09*load+.09*kick), pitch:.12*load+.05*rebound-.11*brace,
    // Most GLBs author the floor at 40-60%; preserve each rig's recovery.
    clip:.42*smooth(a)+.16*smooth((t-hit)/(d-rise-hit))+.42*push,
    biped:.51*down+.04*kick};
}

// Seeded source/filter voice: pulsed air, two resonances, and a short subharmonic.
// No samples fetched, and no consumption of the simulation RNG.
export function voicePCM(id,impact=false) {
  if(id==='reaper')return reaperPCM(typeof impact==='string'?impact:impact?'land':'roar');
  if(id==='legacy_ember')return emberPCM(typeof impact==='string'?impact:impact?'land':'roar');
  if(id==='legacy_frost')return frostPCM(typeof impact==='string'?impact:impact?'land':'roar');
  if(id==='bramble')return boarPCM(typeof impact==='string'?impact:impact?'land':'roar');
  const type=group[id]||'beast', [base,f1,f2,air]=profile[type];
  let seed=17; for(const c of id)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
  const rate=24000, pitch=.88+(seed%29)/100, length=impact?.72:1.24+(seed%47)/100;
  const out=new Float32Array(Math.floor(length*rate)), tau=2*Math.PI;
  function resonator(f,width){
    const r=Math.exp(-Math.PI*width/rate), k=2*r*Math.cos(tau*f/rate);
    let x=0,y=0;
    return v=>{const z=(1-r)*v+k*x-r*r*y;y=x;x=z;return z};
  }
  const throat=resonator((impact?102:f1)*pitch,impact?55:109);
  const nose=resonator((impact?530:f2)*pitch,impact?350:225);
  let phase=0,low=0,peak=.001;
  for(let i=0;i<out.length;i++){
    const t=i/rate,u=t/length;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/2147483648-1; low+=.16*(n-low);
    let v;
    if(impact){
      const e=Math.exp(-9*t),clatter=Math.exp(-46*Math.abs(t-.115));
      phase+=tau*(43+99*Math.exp(-28*t))*pitch/rate;
      v=e*(.44*Math.sin(phase)+1.7*throat(n))+(e+.57*clatter)*nose(n)+.15*low*Math.exp(-4*t);
    }else{
      const swell=smooth(u/.1)*(1-smooth((u-.52)/.48));
      const pulse=type==='shell'? .59+.41*Math.sin(t*153):type==='bird'? .77+.23*Math.sin(t*28):1;
      const trill=type==='bird'? .15*Math.sin(t*42):.041*Math.sin(t*59);
      phase+=tau*base*pitch*(.86+.53*swell-.31*u+trill+.23*low)/rate;
      const glottis=Math.pow(.5+.5*Math.cos(phase),7)-.2095;
      const drive=glottis*(1+.46*Math.cos(phase*.5))+.47*air*n;
      const chest=.13*Math.sin(phase*.5)+.16*Math.sin(phase);
      v=(.25+.75*swell)*pulse*(chest+throat(drive)+1.45*nose(drive)+air*.25*low);
      if(type==='spirit')v+=.095*swell*Math.sin(phase*2.013);
      if(type==='tide')v*=.71+.29*Math.sin(t*19+Math.sin(12*t));
    }
    out[i]=Math.tanh(v*1.6)*smooth(t/(impact?.004:.065))*(1-smooth((u-.73)/.27));
    peak=Math.max(peak,Math.abs(out[i]));
  }
  for(let i=0;i<out.length;i++)out[i]*=.83/peak;
  return out;
}

// Split-hoof doublet through leaf litter, then a rough nasal second register.
// Short sounds use the same 24 kHz voice bus and pause/mute boundary as the roar.
function boarPCM(kind){
  const duration={roar:1.23,land:.72,boarRoot:.38,boarKick:.31,breath:.42,step:.165,flinch:.235}[kind];
  const rate=24000,out=new Float32Array(Math.round(duration*rate));
  const tau=Math.PI*2,voice=kind==='roar'||kind==='flinch'||kind==='breath';
  let seed=35704,phase=0,low=0,mid=0,peak=.001;
  for(let i=0;i<out.length;i++){
    const t=i/rate,u=t/duration;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    low+=.07*(noise-low);mid+=.38*(noise-mid);
    let v;
    if(voice){
      const air=kind==='breath',squeal=kind==='flinch';
      const call=smooth(u/.085)*(1-smooth((u-.28)/.28));
      const reply=smooth((u-.42)/.15)*(1-smooth((u-.63)/.37));
      const swell=air?Math.sin(Math.PI*u):squeal?1-u:call+.74*reply;
      const hz=air?63:squeal?210-151*u:68+49*call+95*reply-24*u;
      phase+=tau*hz*(1+.062*Math.sin(57*t)+.33*low)/rate;
      const throat=Math.pow(.5+.5*Math.cos(phase),6)-.226;
      const rasp=(mid-low)*(.53+.47*Math.cos(.5*phase));
      v=swell*(air?rasp+low:.39*rasp+.68*throat+.19*Math.sin(phase)+.12*Math.sin(phase*4+.9*Math.sin(phase)));
    }else{
      const step=kind==='step',land=kind==='land',kick=kind==='boarKick';
      const gap=step?.033:land?.116:kick?.056:.083;
      const echo=t>gap?Math.exp(-(t-gap)*8/duration):0;
      const hit=Math.exp(-7*u);
      phase+=tau*((step?116:land?46:kick?79:64)+134*Math.exp(-43*t))/rate;
      const wood=(hit+.56*echo)*(.38*Math.sin(phase)+.65*low);
      const leaves=(mid-low)*(hit+echo*.69+(!step&&!land?.44*Math.sin(Math.PI*u):0));
      v=wood+leaves*(land?.4:kick?.93:.67);
    }
    out[i]=v*smooth(t/.003)*(1-smooth((u-.85)/.15));peak=Math.max(peak,Math.abs(out[i]));
  }
  for(let i=0;i<out.length;i++)out[i]*=.8/peak;
  return out;
}

// Frostmane: an ascending, doubled howl over a breathy fundamental.
// Packed snow and fracture cues share the same seeded noise, not the hunt RNG.
function frostPCM(kind){
  const duration={roar:1.51,step:.17,breath:.43,iceFang:.27,iceCrack:.36,iceBreak:.56,flinch:.32,land:.69}[kind];
  const out=new Float32Array(Math.round(duration*24000)),tau=2*Math.PI;
  let phase=0,seed=43,lp=0,peak=.001;
  for(let i=0;i<out.length;i++){
    const u=i/out.length,t=i/24000;
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    lp+=.21*(noise-lp);
    const air=noise-lp;
    let v;
    if(kind==='roar'||kind==='flinch'){
      const hz=kind==='roar'?124+207*smooth(u*3.9)-142*u*u+6*Math.sin(t*31):280-162*u;
      phase+=tau*hz/24000;
      const hum=Math.sin(phase)+.37*Math.sin(2*phase)+.24*Math.sin(phase*.502);
      v=(hum+.18*Math.sin(phase*1.013)+lp*(1.6-1.43*smooth(u*4)))*pulseEnvelope(u);
    }else if(kind==='breath'){
      v=(lp+.13*air)*Math.sin(Math.PI*u)**1.5*(.76+.24*Math.sin(t*25));
    }else{
      const land=kind==='land',foot=kind==='step',bite=kind==='iceFang';
      const thump=Math.sin(tau*t*((land?85:foot?155:204)-64*u));
      v=(thump+1.28*lp+.16*air)*Math.exp(-8*u);
      const base=kind==='iceBreak'?840:bite?2150:1540;
      for(let j=0;j<(foot?2:6);j++){
        const dt=t-j*(land?.043:foot?.032:.021);
        if(dt<0)break;
        v+=(air+.54*Math.sin(tau*dt*base*(1+.193*j)))*Math.exp(-dt*(foot?133:36))*(foot?.24:.74);
      }
    }
    out[i]=v*smooth(t/.004)*smooth((duration-t)/.038);
    peak=Math.max(peak,Math.abs(out[i]));
  }
  for(let i=0;i<out.length;i++)out[i]*=.87/peak;
  return out;
  function pulseEnvelope(u){return smooth(u/.09)*(1-smooth((u-.52)/.48))}
}

// Emberhorn: a double reed under pressure, coal pops and two leathery
// membranes catching air in succession. Separate the wing clap from the jet.
function emberPCM(kind){
  const len={roar:1.39,land:.73,step:.26,breath:.41,flinch:.37,hornDrive:.32,ashFan:.54,fireTongs:.64}[kind];
  const rate=24000,tau=2*Math.PI,out=new Float32Array(Math.round(len*rate));
  let seed=103,phase=0,low=0,mid=0,pop=0,peak=.001;
  for(let i=0;i<out.length;i++){
    const t=i/rate,u=t/len;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/2147483648-1;
    low+=.027*(n-low);mid+=.24*(n-mid);
    pop=n>.995?1:pop*.977;
    let v;
    if(kind==='roar'||kind==='flinch'){
      const hurt=kind==='flinch',rise=smooth(u/.22);
      phase+=tau*(hurt?198-101*u:73+91*rise-109*u*u+8*Math.sin(t*34)+13*low)/rate;
      const drive=.37*Math.sin(phase)+.24*Math.sin(2.04*phase)+.17*Math.sin(phase*.5);
      const valve=.5+.5*Math.cos(phase);
      v=(drive+.2*mid+valve**4*(.55*n+.29*Math.sin(5*phase)))*(.87+.13*Math.sin(t*27));
    }else if(kind==='breath'||kind==='fireTongs'){
      const jet=kind==='fireTongs';
      phase+=tau*(jet?106+83*Math.exp(-14*t):332+158*u)/rate;
      const pressure=jet?.75+Math.exp(-9*t):.3+smooth(u/.79);
      v=pressure*(1.8*low+.3*mid+.42*n*pop+.13*Math.sin(phase)*(jet?1:.35));
    }else{
      const wing=kind==='ashFan',horn=kind==='hornDrive',step=kind==='step';
      const delay=wing?.128:step?.051:.088;
      const slap=Math.exp(-Math.abs(t-delay)*(wing?21:60));
      const body=Math.exp(-t*(step?24:horn?17:wing?9:7));
      phase+=tau*((horn?129:47)+(wing?67:122)*Math.exp(-29*t))/rate;
      v=body*(.57*Math.sin(phase)+1.46*low+(horn?.45:.11)*n)+
        slap*(wing?2.6*low+.44*mid:.37*n+.14*Math.sin(phase*4.1));
      if(horn)v+=.19*Math.sin(tau*937*t)*Math.exp(-17*t);
    }
    out[i]=Math.tanh(v)*smooth(t/(kind==='roar'?.058:.003))*(1-smooth((u-.68)/.32));
    peak=Math.max(peak,Math.abs(out[i]));
  }
  for(let i=0;i<out.length;i++)out[i]*=.86/peak;
  return out;
}

// Crystal Reaper: chitin clicks below an inharmonic quartz ring. The recorded
// call stays primary; only a missing sample uses the bowed-glass roar.
function reaperPCM(kind){
  // seconds, resonance, body, air
  const [len,hz,body,air]=({
    roar:[1.42,366,.68,.56],land:[.76,267,1,.37],step:[.21,720,.84,.19],
    breath:[.43,918,.08,.93],flinch:[.33,1250,.45,.38],
    glassCut:[.36,804,.26,.87],glassReturn:[.39,1088,.24,.83],
    glassClub:[.47,403,.96,.38],glassPlant:[.54,482,.94,.56],glassBloom:[.68,593,.21,.42],
    bladeSnap:[.49,1375,.48,.76],tailSnap:[.59,493,.95,.48],crownSnap:[.63,954,.48,.61]
  })[kind];
  const out=new Float32Array(24000*len),tau=Math.PI*2,breath=kind==='breath',roar=kind==='roar';
  let seed=hz,low=0,phase=0;
  for(let i=0;i<out.length;i++){
    const t=i/24000,u=t/len;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    low+=.29*((seed/2147483648-1)-low);
    const rise=kind==='glassBloom'?1+.125*Math.floor(t/.09):roar?.67+.42*Math.sin(Math.PI*u):1;
    phase+=tau*hz*rise/24000;
    const envelope=Math.min(1,t*280)*(breath||roar?Math.sin(Math.PI*u):Math.exp(-4.6*u))*Math.min(1,(len-t)*65);
    const bell=Math.sin(phase)+.43*Math.sin(phase*1.513)+.22*Math.sin(phase*3.181);
    const knock=Math.sin(tau*(61*t+.55*(1-Math.exp(-70*t))))*(roar?1:Math.exp(-14*t));
    const rasp=low*(.72+.28*Math.cos(tau*(roar?32:47)*t));
    out[i]=envelope*((breath?.021:.153)*bell+.38*body*knock+.43*air*rasp);
  }
  return out;
}
