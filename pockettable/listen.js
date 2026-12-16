import {intent} from './dealer.mjs?v=1'
export function microphone({command,caption}){
 const API=window.SpeechRecognition||window.webkitSpeechRecognition
 const mic=document.querySelector('#mic')
 let running=false,paused=false,rec=null,timer,errors=0,local=false,serial=0
 const panel=document.createElement('dialog')
 panel.id='micInfo'
 panel.innerHTML='<h2>딜러 부르기</h2><p>“딜러, 카드 돌려” · “딜러, 다음 판”<br>“딜러, 족보 보여 줘” · “딜러, 닫아”<br>“딜러, 누구 차례야?” · “딜러, 마이크 꺼”</p><p>베팅은 각자 폰에서만 할 수 있어요.</p><p id="privacy"></p><button id="allow" class="gold" disabled>마이크 사용</button><button id="cancelMic">닫기</button>'
 document.body.append(panel)
 const privacy=panel.querySelector('#privacy'),allow=panel.querySelector('#allow')
 function label(){
  mic.textContent=!running?'마이크 켜기':paused?'멘트 중 · 끄기':rec?'듣는 중 · 끄기':'연결 중 · 끄기'
  mic.setAttribute('aria-pressed',String(running))
 }
 function release(){
  clearTimeout(timer)
  const old=rec
  rec=null
  if(old)try{old.abort()}catch{}
 }
 function off(message){
  running=false
  serial++
  release()
  label()
  if(message)caption(message)
 }
 function begin(){
  if(!running||paused||document.hidden||rec)return
  let r
  try{
   r=rec=new API()
   r.lang='ko-KR'
   r.continuous=true
   r.interimResults=false
   r.maxAlternatives=1
   if(local)r.processLocally=true
   const start=Date.now()
   r.onstart=()=>{if(r===rec)label()}
   r.onresult=e=>{
    if(r!==rec||!running||paused||document.hidden)return
    errors=0
    for(let i=e.resultIndex;i<e.results.length;i++){
     if(!e.results[i].isFinal)continue
     const op=intent(e.results[i][0].transcript)
     if(!op)continue
     if(op==='off')off('마이크를 껐어요.')
     else command(op)
     break
    }
   }
   r.onerror=e=>{
    if(r!==rec)return
    if(e.error==='no-speech')return
    off(({'not-allowed':'마이크 권한을 확인해 주세요.','audio-capture':'마이크를 찾지 못했어요.',network:'음성 인식 서비스에 연결할 수 없어요.','language-not-supported':'한국어 인식을 지원하지 않아요.'})[e.error]||'음성 인식이 중단됐어요. 버튼으로 진행해 주세요.')
   }
   r.onend=()=>{
    if(r!==rec)return
    rec=null
    errors=Date.now()-start<1500?errors+1:0
    if(errors>=3)return off('음성 인식을 시작하지 못했어요. 버튼으로 진행해 주세요.')
    label()
    timer=setTimeout(begin,400)
   }
   r.start()
  }catch{off('이 브라우저에서는 마이크를 사용할 수 없어요.')}
 }
 label()
 mic.onclick=async()=>{
  if(running)return off('마이크를 껐어요.')
  const request=++serial
  local=false
  allow.disabled=true
  privacy.textContent='한국어 인식 지원을 확인하고 있어요.'
  panel.showModal()
  if(!API){privacy.textContent='음성 인식을 지원하지 않는 브라우저예요. 버튼으로 진행해 주세요.';return}
  if(API.available&&'processLocally' in API.prototype){
   try{
    const state=await Promise.race([API.available({langs:['ko-KR'],processLocally:true}),new Promise(resolve=>setTimeout(resolve,1500))])
    if(request!==serial)return
    local=state==='available'
   }catch{}
  }
  if(request!==serial)return
  privacy.textContent=(local?'이 기기에서 한국어 음성을 처리해요.':'브라우저가 음성 인식을 위해 주변 대화를 포함한 마이크 소리를 외부 서비스에 보낼 수 있어요. 함께 있는 분들의 동의를 먼저 받아 주세요.')+' 켜 둔 동안 듣고, 탭을 벗어나면 꺼져요.'
  allow.textContent=local?'기기에서 듣기':'동의하고 마이크 켜기'
  allow.disabled=false
 }
 panel.querySelector('#cancelMic').onclick=()=>panel.close()
 allow.onclick=()=>{
  panel.close()
  running=true
  errors=0
  label()
  begin()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)off()})
 window.addEventListener('pagehide',()=>off())
 return {suspend(){paused=true;release();label()},restore(){
  paused=false
  label()
  if(running)timer=setTimeout(begin,380)
 }}
}
