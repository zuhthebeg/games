const track=new Audio('sunset.mp3');track.loop=true;track.volume=.39;
let ctx,mix,engine,motor,air,filter;
export let muted=false;
try{muted=localStorage.getItem('ss.mute')==='yes'}catch{}
export function enable(restart=false){
 if(!window.AudioContext)return;
 if(!ctx){
  ctx=new AudioContext();mix=ctx.createGain();mix.connect(ctx.destination);
  const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),a=buf.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  const breeze=ctx.createBufferSource();breeze.buffer=buf;breeze.loop=true;
  filter=ctx.createBiquadFilter();filter.type='bandpass';air=ctx.createGain();
  air.gain.value=0;breeze.connect(filter).connect(air).connect(mix);breeze.start();
  engine=ctx.createOscillator();engine.type='triangle';motor=ctx.createGain();motor.gain.value=0;
  engine.connect(motor).connect(mix);engine.start()
 }
 if(restart)track.currentTime=0;
 if(!muted){ctx.resume().catch(()=>{});track.play().catch(()=>{})}
}
export function stop(){track.pause();ctx?.suspend().catch(()=>{})}
export function mute(){muted=!muted;try{localStorage.setItem('ss.mute',muted?'yes':'no')}catch{}
 if(muted)stop();else enable()}
export function loop(v,b){
 if(!ctx||muted)return;
 const t=ctx.currentTime;
 motor.gain.setTargetAtTime(.012+.02*v/80,t,.09);engine.frequency.setTargetAtTime(57+v*2.73+50*b,t,.11);
 air.gain.setTargetAtTime(.12*v/80+.11*b,t,.086);filter.frequency.setTargetAtTime(320+v*14+800*b,t,.092)
}
export function fx(what){
 if(!ctx||muted)return;
 const [from,to,d,vol]=({wall:[111,27,.24,.25],perfect:[204,1600,.4,.14],pad:[326,950,.22,.085],
  nice:[416,920,.24,.088],pass:[550,240,.17,.05],count:[650,650,.13,.09],go:[840,1380,.33,.1],finish:[488,1790,.7,.104],
  late:[110,82,.25,.08],early:[186,142,.22,.07]})[what]||[523,428,.07,.04];
 const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
 o.type=what==='wall'?'sawtooth':'sine';o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g).connect(mix);o.start();o.stop(t+d+.01)
}
