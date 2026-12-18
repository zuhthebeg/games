import { dealerAudio } from '../partymc/dealer.mjs?v=split1'
import {microphone} from '../pockettable/listen.js?v=1'
export function voice(command,caption){
 const clips=dealerAudio()
 let generation=0,playing=false
 const mic=microphone({command,caption})
 document.querySelector('#micInfo p').innerHTML='“딜러, 카드 돌려” · “딜러, 다음 판”<br>“딜러, 규칙 보여 줘” · “딜러, 닫아”<br>“딜러, 누구 차례야?” · “딜러, 마이크 꺼”'
 document.querySelector('#micInfo p+p').textContent='칩 선택과 카드 받기는 각자 폰에서만 가능해요.'
 const synth=window.speechSynthesis,local=()=>synth?.getVoices().find(v=>v.localService&&/^ko/i.test(v.lang))
 let enabled=true,fx=true,utter,timer
 const talk=document.querySelector('#talk'),effects=document.querySelector('#fx')
 const label=()=>talk.textContent='영어 콜 '+(enabled?'켬':'끔')
 label()
 synth?.addEventListener('voiceschanged',label)
 function stop(){
   clearTimeout(timer)
   generation++;clips.stop()
   if(playing){playing=false;mic.restore()}
   if(utter){utter=null;synth.cancel();mic.restore()}
 }
 function say(text){
   stop()
   if(!local()||!enabled||document.hidden)return
   const u=utter=new SpeechSynthesisUtterance(text)
   u.voice=local();u.lang='ko-KR';u.rate=1.1
   mic.suspend()
   u.onend=u.onerror=()=>{if(utter===u){clearTimeout(timer);utter=null;mic.restore()}}
   timer=setTimeout(stop,6500)
   try{synth.speak(u)}catch{stop()}
 }
 function call(lines){
   if(!lines.length||!enabled)return
   stop()
   const id=generation
   playing=true
   mic.suspend()
   const done=()=>{if(id===generation){clearTimeout(timer);playing=false;mic.restore()}}
   timer=setTimeout(stop,8500)
   clips.play(lines.map(k=>'bj:'+k),()=>generation===id,done).then(ok=>{if(!ok)done()},done)
 }
 talk.onclick=()=>{enabled=!enabled;label();if(enabled)call(['deal']);else stop()}
 effects.onclick=()=>{fx=!fx;effects.textContent='효과음 '+(fx?'켬':'끔')}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 document.addEventListener('click',()=>{
   clips.unlock()
 },true)
 function sound(kind){
   if(fx)clips.effect(kind==='deal'?'card':kind,true)
 }
 return {say,sound,stop,call}
}
