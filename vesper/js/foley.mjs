// Combat foley, no audio downloads. Render short mono one-shots once at device rate.
// Layers: moving noise band, falling body impulse, inharmonic metal and early stone reflections.
const {sin,PI,exp,min,max,tanh}=Math
const envelopes={
 // duration, air, cutoff multiplier, body, metal, scatter
 slash:[.33,.84,.54,0,.04,0],backhand:[.31,.82,.74,0,.08,0],
 cleave:[.47,1,.32,.27,.04,0],roll:[.34,.63,.22,.06,0,.18],
 bite:[.3,.6,.25,.09,.08,0],warn:[.24,.08,.4,0,.17,.2],
 // Sharp tang, low casting knock and brief rising scrape at lift-off.
 shear:[.29,.47,.74,.41,.33,.16],knock:[.47,.21,.13,.88,.39,.38],
 heave:[.54,.45,.24,.74,.33,.32],
 cut:[.36,.18,.44,.63,.23,.21],shatter:[.61,.12,.5,.52,.23,.62],
 quake:[.97,.57,.15,1,.29,.96],slam:[.78,.31,.18,.96,.14,.53],hurt:[.4,.27,.11,.74,.09,.32],
 rush:[.37,1,.43,.58,.12,.12],toll:[.65,.78,.24,.36,.25,.1],peal:[1.48,.55,.1,1,.64,.58],
 omen:[.91,.44,.85,.07,.52,.62],chant:[.58,.3,.63,.05,.36,.19],impale:[.58,.52,.52,.76,.25,.71],
 guard:[.51,.19,.92,.27,.76,.16],grind:[1,.84,.14,.48,.15,.38],
 hiss:[.85,.98,.73,.14,.13,.4],forge:[1.1,1,.29,1,.04,.9],
 arc:[.39,.82,1.22,.28,.1,.94],mirror:[.47,.16,1.13,.18,.48,.59],aegis:[.66,.05,.5,.12,.3,.37],
 vespers:[2.84,.16,.1,.52,.56,.03],
 swoop:[.42,1,.39,.11,.12,.21],
 stain:[.71,.36,.21,.13,.42,.19],
 unison:[1.04,.18,.43,.57,.42,.4],
 rekindle:[1.23,.53,.55,.24,.45,.19],
 glass:[.62,.43,1,.26,.49,.21],
 perfect:[.82,.36,.81,.11,.42,.13]
}
export const cues=Object.keys(envelopes)
export function strikeBuffer(key,hz){
 let [duration,air,cut,body,metal,scatter]=envelopes[key]
 let out=new Float32Array(Math.ceil((duration+.17+(key==='stain'?.23:key==='swoop'?.13:0))*hz)),seed=key.charCodeAt(0)*773
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 let lo=0,hi=0,phase=0,crackle=0,swipe=['slash','backhand','cleave','roll','bite','rush'].includes(key)
 for(let i=0;i<duration*hz;i++){
  let t=i/hz,v=t/duration,n=noise()
  let q=key==='swoop'?exp(-(((v-.69)/.25)**2)):swipe?exp(-(((v-.38)/.21)**2)):exp(-t*17)
  let band=1-exp(-cut*(.092+.52*q)*44100/hz)
  lo+=band*(n-lo);hi+=band*.22*(lo-hi)
  let wind=(lo-hi)*air*q*1.5
  phase+=2*PI*(46+cut*62+151*exp(-t*42))/hz
  let thud=body*(sin(phase)+.51*lo)*exp(-v*8)
  let f=(key==='omen'?413:key==="peal"?262:key==='perfect'?1823:key==='warn'?967:657+1301*cut)*2*PI*t
  if(key==='unison')f=2*PI*522*t
  let ring=metal*(sin(f)+.63*sin(f*1.497)+.41*sin(f*2.427))*exp(-v*5)
  if(key==='knock'||key==='heave'){
   const a=t*2*PI,up=key==='heave'
   ring=metal*(sin(172*a)+.61*sin(395*a)+.42*sin(707*a))*exp(-t*12)
   if(up)wind+=(lo-hi)*1.7*exp(-(((t-.114)/.072)**2))
  }else if(key==='shear'){
   const a=t*2*PI
   ring=metal*(sin(1317*a)+.53*sin(2247*a)+.34*sin(3944*a))*exp(-t*22)
  }
  if(key==='glass'){
   const a=t*2*PI
   ring=metal*(sin(1237*a)+.58*sin(2378*a)+.32*sin(3733*a))*exp(-t*9)
   wind+=(lo-hi)*1.8*exp(-(((t-.095)/.054)**2))
  }
  if(key==='rekindle'){
   const a=t*2*PI
   ring=metal*(sin(784*a)+.53*sin(786.5*a)+.62*sin(1892*a))*exp(-v*3)
   wind+=(lo-hi)*1.48*exp(-(((t-.24)/.14)**2))
  }
  if(key==='stain'){
   const a=2*PI*t*(183+183*v*v)
   ring=metal*(sin(a)+.7*sin(2.38*a)+.4*sin(3.67*a))*(.22+.73*v)
   wind+=(lo-hi)*v*1.17
  }
  if(key==='vespers'){
   // One heavy cast-bronze strike. The split rim and hum decay independently.
   const a=2*PI*t
   ring=.23*(sin(116*a)+.58*sin(116.7*a))*exp(-t*1.57)
    +.25*(sin(233.8*a)+.66*sin(236*a))*exp(-t*2)
    +.19*(sin(284*a)+sin(468*a)+sin(627*a))*exp(-t*3.7)
  }
  if(noise()>.999)crackle=1
  crackle*=exp(-300/hz)
  let debris=scatter*n*(crackle+.4)*exp(-v*4)
  out[i]=tanh((wind+thud+ring+debris)*1.55)*min(t*800,1,(1-v)*10)
 }
 for(let [lag,gain] of [[.043,.14],[.081,.09],[.157,.05]]){
  const d=Math.round(lag*hz)
  for(let i=out.length-1;i>=d;i--)out[i]+=out[i-d]*gain
 }
 return out
}
export function voice(e,listener){
 if(e.evade&&e.id===listener.id)return 'glass'
 if(e.key==='quench')return 'perfect'
 if(e.key==='aegisTone')return 'aegis'
 if(e.key==='crystal')return 'mirror'
 if(e.key==='thorn')return 'shear'
 if(e.key==='returning')return 'swoop'
 if(e.key==='chalice')return 'perfect'
 if(e.key==='motion')return e.action
 if(e.kill)return 'shatter'
 if(e.key!=='cut'||!e.edge||e.by!==listener.id)return e.key
 if(e.hilt)return 'knock'
 if(!listener.maul)return 'shear'
 return e.action==='backhand'?'heave':e.action==='slash'?'knock':e.key
}
export class Foley{
 constructor(button){
  this.button=button;this.samples=new Map();this.next=new Map();this.active=0
  try{this.muted=localStorage.getItem('vesper.muted')==='1'}catch{}
  this.update()
  // Prepare the first few seconds of combat off the render thread. Each
  // short clip transfers once; no AudioContext before the user's gesture.
  this.clips=new Map()
  if(globalThis.AudioContext)try{
   const worker=new Worker(new URL('./foley-worker.mjs',import.meta.url),{type:'module'})
   worker.onmessage=({data:[key,clip]})=>{
    if(!this.samples.has(key))this.clips.set(key,clip)
   }
   worker.onerror=e=>{e.preventDefault();worker.terminate()}
  }catch{}
  button.onclick=()=>{
   this.muted=!this.muted
   try{localStorage.setItem('vesper.muted',this.muted?'1':'0')}catch{}
   this.update();this.unlock()
  }
  for(const k of ['pointerdown','keydown'])addEventListener(k,()=>this.unlock(),true)
  document.addEventListener('visibilitychange',()=>this.update())
 }
 update(){
  this.button.setAttribute('aria-pressed',String(!!this.muted))
  if(this.ctx)this.master.gain.setTargetAtTime(this.muted||document.hidden?0:.49,this.ctx.currentTime,.012)
 }
 unlock(){
  if(this.muted||!globalThis.AudioContext)return
  if(!this.ctx){
   try{this.ctx=new AudioContext()}catch{return}
   const c=this.ctx,lim=c.createDynamicsCompressor()
   lim.threshold.value=-15;lim.knee.value=7;lim.ratio.value=9;lim.attack.value=.002;lim.release.value=.11
   this.master=c.createGain()
   lim.connect(this.master).connect(c.destination);this.bus=lim;this.update()
  }
  if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
 }
 play(e,listener){
  const c=this.ctx
  if(!c)return
  // Do not finish the rising cue under a shattered crown.
  if(this.riser&&(e.key==='unison'||e.key==='stain'||e.kill&&e.kind==='azrael')){
   this.riser.gain.setTargetAtTime(0,c.currentTime,.019)
   this.riser=null
  }
  if(this.muted||document.hidden||this.active>=16)return
  const key=voice(e,listener)
  const owner=e.key==='cut'||e.key==='guard'?e.by:e.id
  const ally=typeof owner==='string'&&owner!==listener.id
  // Ally chatter must never pre-empt a local hit of the same type.
  const slot=ally?'peer:'+key:key
  if(ally&&this.active>=10)return
  if(!Object.hasOwn(envelopes,key))return
  let dx=e.x-listener.x,d=Math.hypot(dx,e.z-listener.z),t=c.currentTime
  if(d>10||t<this.next.get(slot))return
  this.next.set(slot,t+(key==='warn'?.19:key==='bite'||key==='arc'||key==='aegis'?.1:.044))
  if(!this.samples.has(key)){
   const warm=this.clips.get(key),hz=warm?44100:c.sampleRate
   const data=warm||strikeBuffer(key,hz),sample=c.createBuffer(1,data.length,hz)
   this.clips.delete(key)
   sample.copyToChannel(data,0);this.samples.set(key,sample)
  }
  let src=c.createBufferSource(),gain=c.createGain(),pan=c.createStereoPanner()
  src.buffer=this.samples.get(key);src.playbackRate.value=(e.maul?.69:.95)+Math.random()*.1
  pan.pan.value=max(-.8,min(.8,dx/6))
  gain.gain.value=(ally?.45:key==='warn'?.65:1)/(1+d*.23)
  src.connect(gain).connect(pan).connect(this.bus)
  if(key==='stain')this.riser=gain
  this.active++;src.onended=()=>{
   this.active--
   if(this.riser===gain)this.riser=null
  }
  src.start(t)
 }
}
