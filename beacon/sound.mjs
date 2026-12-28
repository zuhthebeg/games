// Original 86-second instrumental soundtrack; transients remain procedural.
let music, active=false
function sync(){
 if(!music)return
 if(!active||muted||document.hidden){music.pause();return}
 if(music.paused)music.play().catch(()=>{})
}
export function score(mode){
 active=['count','play','draft','lobby'].includes(mode)
 if(music&&mode==='count')music.currentTime=0
 sync()
}
document.addEventListener('visibilitychange',sync)
window.addEventListener('pagehide',()=>music?.pause())
window.addEventListener('pageshow',sync)
let ctx,out,noise,muted=false,last=0
export function mute(value){
 muted=value;sync()
 if(out)out.gain.value=muted?0:.32
}
export function unlock(){
 if(muted||!window.AudioContext)return
 if(!music){music=new Audio(new URL("./storm.mp3",import.meta.url));music.loop=true;music.preload="none";music.volume=.37;music.id="soundtrack";document.body.append(music)}
 sync()
 if(!ctx){
  ctx=new AudioContext();out=ctx.createGain();out.gain.value=.32;out.connect(ctx.destination)
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function impact(start,end,duration,power,type='sine'){
 const t=ctx.currentTime,env=ctx.createGain()
 const hiss=type==='noise',source=hiss?ctx.createBufferSource():ctx.createOscillator()
 let pitch
 if(hiss){
  const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.88
  source.buffer=noise;source.connect(filter);filter.connect(env);pitch=filter.frequency
 }else{source.type=type;source.connect(env);pitch=source.frequency}
 pitch.setValueAtTime(start,t);pitch.exponentialRampToValueAtTime(end,t+duration)
 env.gain.setValueAtTime(.001,t);env.gain.linearRampToValueAtTime(power,t+.006)
 env.gain.exponentialRampToValueAtTime(.001,t+duration)
 env.connect(out);source.start(t);source.stop(t+duration+.01)
}
export function sound(k,local=true){
 if(muted||!ctx||document.hidden||document.body.dataset.state==="pause")return
 switch(k){
 case 0:
  if(!local&&ctx.currentTime-last<.108)return
  last=ctx.currentTime;impact(361,54,.127,local?.28:.086,'triangle');impact(5300,601,.084,local?.36:.12,'noise');break
 case 1:impact(610,3290,.29,.6,'noise');break
 case 2:if(local){impact(206,49,.32,.42,'sawtooth');impact(3312,114,.23,.73,'noise')}break
 case 3:impact(1820,75,.27,.46,'noise');impact(107,42,.18,.25);break
 case 4:impact(873,92,.33,.34,'noise');break
 case 5:impact(93,38,.88,.92);impact(5322,82,.74,.98,'noise');impact(327,1948,.41,.1,'triangle');break
 case 6:impact(384,1117,.24,.17);break
 case 7:impact(233,927,.66,.29,'triangle');impact(843,4710,.63,.36,'noise');break
 case 8:case 9:impact(109,33,.88,.54,'sawtooth');impact(569,87,.98,1,'noise');break
 default:impact(920,524,.074,.18)
 }
}
