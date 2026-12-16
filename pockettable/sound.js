import {cues} from './dealer.mjs?v=1'

export function sound({caption,suspend,restore}) {
 let ctx,noise,last,voice,watch,fx=true,talk=true
 const synth=window.speechSynthesis
 const korean=()=>synth?.getVoices().find(v=>/^ko\b/i.test(v.lang)&&v.localService)
 function unlock(){
  if(!fx||!window.AudioContext)return
  try{
   if(!ctx){
    ctx=new AudioContext()
    noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.16),ctx.sampleRate)
    const a=noise.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{}
 }
 function tone(f,end,hz,vol,duration,offset=0,filter=0){
  if(!fx||ctx?.state!=='running'||document.hidden)return
  const at=ctx.currentTime+offset,g=ctx.createGain()
  const src=filter?ctx.createBufferSource():ctx.createOscillator()
  if(filter){
   const band=ctx.createBiquadFilter()
   band.type='bandpass'
   band.frequency.setValueAtTime(f,at)
   band.frequency.exponentialRampToValueAtTime(end,at+duration)
   band.Q.value=hz
   src.buffer=noise
   src.connect(band).connect(g)
  }else{
   src.frequency.setValueAtTime(f,at)
   src.frequency.exponentialRampToValueAtTime(end,at+duration)
   src.connect(g)
  }
  g.gain.setValueAtTime(.0001,at)
  g.gain.exponentialRampToValueAtTime(vol,at+.006)
  g.gain.exponentialRampToValueAtTime(.0001,at+duration)
  g.connect(ctx.destination)
  src.start(at)
  src.stop(at+duration)
 }
 function flick(offset){
  tone(6200,1200,.85,.29,.135,offset,1)
  tone(1750,570,1.4,.25,.07,offset+.067,1)
  tone(280,100,0,.055,.065,offset+.066)
 }
 function stop(){
  clearTimeout(watch)
  if(voice){voice=null;synth.cancel();restore()}
 }
 function say(text){
  if(!text||document.hidden)return
  caption(text)
  if(!talk)return
  const v=korean()
  if(!v)return
  stop()
  suspend()
  const u=voice=new SpeechSynthesisUtterance(text)
  u.lang='ko-KR'
  u.voice=v
  u.rate=1.07
  u.volume=.85
  u.onend=u.onerror=()=>{if(voice===u){voice=null;clearTimeout(watch);restore()}}
  watch=setTimeout(stop,6000)
  try{synth.speak(u)}catch{stop()}
 }
 const fxBtn=document.querySelector('#fx'),talkBtn=document.querySelector('#talk')
 function labels(){
  fxBtn.textContent='효과음 '+(fx?'켬':'끔')
  fxBtn.setAttribute('aria-pressed',String(fx))
  talkBtn.textContent=!korean()?'딜러 자막':'멘트 '+(talk?'켬':'끔')
  talkBtn.setAttribute('aria-pressed',String(talk&&!!korean()))
 }
 labels()
 synth?.addEventListener('voiceschanged',labels)
 document.addEventListener('click',unlock,true)
 fxBtn.onclick=()=>{fx=!fx;labels();if(fx){unlock();flick(0)}}
 talkBtn.onclick=()=>{
  if(!korean()){caption('기기에 한국어 음성이 없어서 자막으로 안내해요.');return}
  talk=!talk
  labels()
  if(talk)say('반가워요. 즐겁게 한 판 해요!')
  else stop()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 return {say,update(s){
  const event=cues(last,s)
  last={...s,Board:s.Board.slice()} // Holdem appends to the same public board during a hand.
  if(document.hidden)return
  for(let n=0;n<Math.min(3,event.dealt||event.board||0);n++)flick(n*.075)
  if(event.chip){
   tone(2150,1850,0,.041,.075)
   tone(3240,3170,0,.029,.095,.04)
  }
  if(event.win)[523,659,784,1047].forEach((f,i)=>tone(f,f,0,.058,.34,i*.105))
  if(event.say)say(event.say)
 }}
}
