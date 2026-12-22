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
