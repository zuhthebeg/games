// All sources are synthesized locally, after a user gesture.
export class AudioRig{
  constructor(muted){this.muted=muted}
  start(){
    if(this.ctx){this.ctx.resume();return}
    if(!window.AudioContext)return
    const ctx=this.ctx=new AudioContext()
    this.master=ctx.createGain()
    const compressor=ctx.createDynamicsCompressor()
    this.master.connect(compressor).connect(ctx.destination)
    const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    const voice=(type,filter,freq,q,gain)=>{
      let src
      if(type==='noise'){
        src=ctx.createBufferSource();src.buffer=noise;src.loop=true
      }else{
        src=ctx.createOscillator();src.type=type
      }
      const eq=ctx.createBiquadFilter(),vol=ctx.createGain()
      eq.type=filter;eq.frequency.value=freq;eq.Q.value=q;vol.gain.value=gain
      src.connect(eq).connect(vol).connect(this.master);src.start()
      return {src,eq,vol}
    }
    this.eng=voice('sawtooth','lowpass',520,2,.13)
    this.body=voice('triangle','lowpass',370,1,.18)
    this.buzz=voice('square','bandpass',770,4,.051)
    this.wet=voice('noise','highpass',3500,1,.045)
    this.wind=voice('noise','bandpass',520,.56,.06)
    this.rubber=voice('noise','bandpass',1540,8,0)
    this.whine=voice('sine','bandpass',1200,2,0)
    this.jet=voice('noise','lowpass',800,1.5,0)
    this.master.gain.value=this.muted?0:.67
  }
  set(value){
    this.muted=value
    if(this.ctx)this.master.gain.setTargetAtTime(value?0:.67,this.ctx.currentTime,.02)
  }
  cue(event){
    const ctx=this.ctx
    if(!ctx||this.muted)return
    const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
    const [a,b,d,v]=({hit:[138,25,.32,.39],bump:[94,28,.19,.29],turbo:[240,1160,.49,.09],
      tick:[630,605,.134,.12],go:[1200,1250,.32,.12],pass:[770,980,.13,.066],lap:[880,1200,.26,.1]})[event]||[]
    if(!a)return
    o.type=b<100?'sawtooth':'sine'
    o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d)
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
    o.connect(g).connect(this.master);o.start(t);o.stop(t+d)
  }
  update(c,t){
    if(!this.ctx)return
    const now=this.ctx.currentTime,set=(a,b)=>a.setTargetAtTime(b,now,.044)
    const speed=c.v/28,drift=Math.abs(c.slip),rpm=50+speed*121+Math.sin(t*39)*1.6+drift*93
    set(this.eng.src.frequency,rpm);set(this.body.src.frequency,rpm*.51);set(this.buzz.src.frequency,rpm*2.035)
    set(this.eng.eq.frequency,330+speed*680);set(this.wind.vol.gain,.03+.118*speed)
    set(this.wet.vol.gain,.047+.052*speed);set(this.rubber.vol.gain,drift*1.72)
    set(this.whine.src.frequency,790+drift*1274+Math.sin(t*57)*41);set(this.whine.vol.gain,drift*.17)
    set(this.jet.vol.gain,Math.min(1,c.boost*4)*.31);set(this.jet.eq.frequency,330+Math.min(1,c.boost)*1880)
  }
}
