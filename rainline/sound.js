// All sources are synthesized locally, after a user gesture.
const tones={
  tick:[630,605,.134,.12],go:[1200,1250,.32,.12],pass:[770,980,.13,.066],lap:[880,1200,.26,.1],
  boost:[420,1280,.24,.115],pulse:[1680,710,.21,.1],lock:[1370,1410,.11,.105],
  fire:[1120,260,.24,.11],incoming:[460,1010,.36,.12],counter:[890,1580,.14,.13],
  shield:[340,660,.22,.1],block:[540,1840,.34,.12],denied:[740,370,.17,.085],
  strike:[920,1580,.2,.11],evade:[650,980,.14,.08],miss:[380,240,.12,.06],
  hit:[157,42,.32,.32],bump:[204,68,.16,.23],shock:[210,48,.24,.19],turbo:[240,1160,.46,.09]
}
const volume=.58
export class AudioRig{
  constructor(muted){this.muted=muted}
  start(){
    if(this.ctx){this.ctx.resume();return}
    if(!window.AudioContext)return
    const ctx=this.ctx=new AudioContext()
    this.master=ctx.createGain()
    const compressor=ctx.createDynamicsCompressor()
    // Leave room for the separate .42 music channel even on overlapping hits.
    const ceiling=ctx.createWaveShaper()
    ceiling.curve=Float32Array.from({length:1025},(_,i)=>{
      const x=i/512-1
      return Math.abs(x)<=.36?x:Math.sign(x)*(.36+.18*Math.tanh((Math.abs(x)-.36)/.18))
    })
    this.master.connect(compressor).connect(ceiling).connect(ctx.destination)
    const noise=this.noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    const voice=(type,filter,freq,q,gain)=>{
      let src
      if(type==='noise'){
        src=ctx.createBufferSource();src.buffer=noise;src.loop=true
      }else{
        src=ctx.createOscillator();src.type=type;src.frequency.value=48
      }
      const eq=ctx.createBiquadFilter(),vol=ctx.createGain()
      eq.type=filter;eq.frequency.value=freq;eq.Q.value=q;vol.gain.value=gain
      src.connect(eq).connect(vol).connect(this.master);src.start()
      return {src,eq,vol}
    }
    this.eng=voice('sawtooth','lowpass',340,1,.06)
    this.body=voice('triangle','lowpass',370,1,.14)
    this.buzz=voice('square','bandpass',770,4,.02)
    this.wet=voice('noise','highpass',3500,1,.045)
    this.wind=voice('noise','bandpass',520,.56,.06)
    this.rubber=voice('noise','bandpass',1540,8,0)
    this.whine=voice('sine','bandpass',1200,2,0)
    this.jet=voice('noise','lowpass',800,1.5,0)
    this.master.gain.value=this.muted?0:volume
  }
  reset(){
    // A paused context can still have scheduled hits from the previous race.
    this.effects?.disconnect()
    this.effects=null
  }
  set(value){
    this.muted=value
    if(this.ctx)this.master.gain.setTargetAtTime(value?0:volume,this.ctx.currentTime,.015)
  }
  // One-shot pitch or filtered spray sweep, with a click-free attack.
  sweep(out,a,b,d,v,type='sine',attack=.005,delay=0){
    const ctx=this.ctx,t=ctx.currentTime+delay,g=ctx.createGain()
    let src,pitch
    if(type==='noise'){
      src=ctx.createBufferSource();src.buffer=this.noise
      const eq=ctx.createBiquadFilter()
      eq.type='bandpass';eq.Q.value=1.1
      pitch=eq.frequency
      src.connect(eq).connect(g)
    }else{
      src=ctx.createOscillator();src.type=type;pitch=src.frequency
      src.connect(g)
    }
    pitch.setValueAtTime(a,t);pitch.exponentialRampToValueAtTime(b,t+d)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack)
    g.gain.exponentialRampToValueAtTime(.0001,t+d)
    g.connect(out);src.start(t);src.stop(t+d)
  }
  cue(event,pan=0,strength=1){
    if(!this.ctx||this.muted)return
    if(!this.effects){
      this.effects=this.ctx.createGain()
      this.effects.connect(this.master)
    }
    let out=this.effects
    if(pan&&this.ctx.createStereoPanner){
      out=this.ctx.createStereoPanner()
      out.pan.value=pan;out.connect(this.effects)
    }
    if(event==='whoosh'){
      this.sweep(out,2900,340,.41,.62*strength,'noise',.064)
      this.sweep(out,370,112,.38,.15*strength,'triangle',.052)
      return
    }
    if(tones[event])this.sweep(out,...tones[event])
    if(event==='hit'||event==='bump'||event==='shock'){
      const hard=event==='hit'
      this.sweep(out,event==='shock'?4100:2300,380,hard?.36:.19,hard?.46:.32,'noise')
    }else if(event==='turbo'||event==='block'){
      this.sweep(out,155,55,.26,.2,'triangle')
      this.sweep(out,640,3400,.36,.28,'noise',.04)
    }else if(event==='counter'){
      this.sweep(out,1220,2100,.12,.11,'sine',.005,.085)
    }
  }
  // Observe the same targeting and shield window as the HUD. Never replay
  // a warning on resume, or turn a split-gate "pass" into phantom traffic.
  observe(race,locked,ready){
    if(!this.ctx)return
    const c=race.me
    if(this.player!==c){
      this.player=c
      this.gaps=[];this.lastPass=[];this.nextLock=0
      this.locked=this.ready=false
    }
    if(locked&&!this.locked&&race.time>=this.nextLock){
      this.cue('lock')
      this.nextLock=race.time+.6
    }
    if(ready&&!this.ready)this.cue('counter')
    this.locked=locked;this.ready=ready
    for(const other of race.cars){
      const id=other.id
      if(!id)continue
      const gap=other.s-c.s,previous=this.gaps[id]
      this.gaps[id]=gap
      if(previous===undefined||(previous>0)===(gap>0)||other.finish||other.hit||c.hit)continue
      const side=other.d-c.d,relative=Math.abs(other.v-c.v)
      if(Math.abs(side)>5||relative<1||race.time-(this.lastPass[id]??-1)<.8)continue
      this.lastPass[id]=race.time
      const strength=(.55+Math.min(.45,relative*.05))*(1-Math.abs(side)*.085)
      this.cue('whoosh',Math.sign(side)*.82,strength)
    }
  }
  update(c,t,gas){
    if(!this.ctx)return
    const now=this.ctx.currentTime,set=(a,b)=>a.setTargetAtTime(b,now,.044)
    const speed=c.v/28,drift=Math.abs(c.slip),turbo=Math.min(1,c.boost*4)
    const recovery=Math.max(0,c.hit*4-1.6,c.shock*2)
    const load=c.braking?0:Math.max(turbo,gas?.72+.28*Math.max(0,1-c.v/35):.2)*(1-recovery)
    const rpm=45+speed*106+load*35+turbo*31+Math.sin(t*39)*1.6+drift*93
    set(this.eng.src.frequency,rpm);set(this.body.src.frequency,rpm*.51);set(this.buzz.src.frequency,rpm*2.035)
    set(this.eng.eq.frequency,250+speed*340+load*650)
    set(this.eng.vol.gain,.055+load*.088);set(this.buzz.vol.gain,.018+load*.055)
    set(this.body.vol.gain,.12+load*.056)
    set(this.wind.vol.gain,.03+.118*speed);set(this.wet.vol.gain,.047+.052*speed)
    set(this.rubber.vol.gain,drift*1.72)
    set(this.whine.src.frequency,790+drift*1274+Math.sin(t*57)*41);set(this.whine.vol.gain,drift*.17)
    set(this.jet.vol.gain,turbo*.31);set(this.jet.eq.frequency,330+Math.min(1,c.boost)*1880)
  }
}
