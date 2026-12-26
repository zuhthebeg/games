import { t,speechLang } from './lang.mjs?v=zoom1'
import { twoLetters, race, normalizeGuess } from './rapid.mjs?v=zoom1'

let capture
const $=id=>document.getElementById(id)
const recognition=()=>window.SpeechRecognition||window.webkitSpeechRecognition
const button=(op,label)=>'<button type="button" data-fast="'+op+'">'+t(label)+'</button>'
function pad(mode){
  const timed=race(mode), prompt=timed?'정답 입력':'뒤 두 글자'
  return '<div class="fastPad">'+button('mic','🎙 말하기')+button('type','타이핑')+
    '<div id="micNote" role="status">'+t(timed?'말하면 바로 제출돼.':'브라우저 음성 인식 · 한국어')+'</div>'+
    '<form id="tailForm" hidden><input id="tailInput" aria-label="'+t(prompt)+'" placeholder="'+t(prompt)+'" maxlength="48" autocomplete="off" required><button id="tailSend">'+t('제출')+'</button></form></div>'
}
export function halt(){
  const r=capture
  capture=null
  if(r)try{r.abort()}catch{}
}
function typing(note,focus=true){
  halt()
  if(!$('tailForm'))return
  $('tailForm').hidden=false
  $('micNote').textContent=note
  if(focus)$('tailInput').focus()
}
export function mountPad(){
  if(!$('tailForm'))return
  if(!recognition()) {
    document.querySelector('[data-fast="mic"]').disabled=true
    typing(t('음성 인식 대신 입력해 줘.'),false)
  }
}
export function mic(op,g){
  if(!$('tailForm'))return
  if(op==='type')return typing(t(race(g.mode)?'정답 입력':'뒤 두 글자'))
  halt()
  const fallback=()=>typing(t('음성 인식 대신 입력해 줘.'))
  try{
    const R=recognition()
    const r=capture=new R()
    r.lang=race(g.mode)?speechLang:'ko-KR'
    r.interimResults=false
    r.continuous=false
    r.onresult=e=>{
      if(r!==capture)return
      if(race(g.mode)){
        const text=e.results[0][0].transcript.trim()
        if(!normalizeGuess(text))return fallback()
        halt()
        $('tailInput').value=text
        $('tailForm').hidden=false
        $('tailForm').requestSubmit()
        return
      }
      const text=twoLetters(e.results[0][0].transcript,g.prefix)
      if(!text)return fallback()
      $('tailInput').value=text
      typing(t('확인하고 제출해 줘.'),false)
    }
    r.onerror=r.onend=()=>{if(r===capture)fallback()}
    $('micNote').textContent=t('듣고 있어…')
    r.start()
  }catch{fallback()}
}
export function submitTail(s,send){
  if(race(s.game.mode)){
    const input=$('tailInput'), text=input.value.trim()
    if(!normalizeGuess(text))return typing(t('정답 입력'))
    halt()
    $('micNote').textContent=text
    send({op:'guess',match:s.match,round:s.game.round,text})
    if(document.activeElement===input)input.select()
    return
  }
  const text=twoLetters($('tailInput').value,s.game.prefix)
  if(!text)return typing(t('한글 두 글자를 적어 줘.'))
  halt()
  send({op:'tail',match:s.match,round:s.game.round,text})
}
export function rapidScreen(s,host,esc){
  const g=s.game, word=g.mode==='word', show=g.answer!=null
  const seat=g.people[g.seat], mine=g.me>=0 && g.seat===g.me
  let label=seat?(mine?t('내 차례'):esc(seat.name)):t('누구일까?'), actions='', credits=''
  if(word){
    if(!show&&mine)actions=pad()
    if(show){
      const ok=seat.right
      label=esc(seat.name)+' · '+(ok?'✓ +1':esc(g.reply||t('시간 종료')))
      if(host&&!ok&&g.phase==='reveal')actions=button('accept','다른 정답 인정 +1')
    }
  }else{
    if(show){
      const [source,license,url,author]=g.credit
      const link=(u,l)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(l)+'</a>'
      credits='<small class="fastCredit">'+link(source,author)+' · '+(url?link(url,license):esc(license))+'</small>'
      label=esc(g.answer)
    }
    if(g.phase==='buzz'&&s.me)actions=button('buzz','버저!')
    if(g.phase==='speak'&&host)actions=button('check','정답 확인')
    if(g.mode==='buzz'&&show){
      actions=seat?'<strong>'+esc(seat.name)+(g.phase==='judge'?'':seat.right?' ✓ +1':' ✕')+'</strong>':t('정답자 없음')
      if(host&&g.phase==='judge')actions+='<div class="fastJudge">'+button('yes','정답 +1')+button('no','오답')+'</div>'
    }
    if(g.mode==='pick'){
      actions='<div class="verseChoices">'+g.options.map((x,i)=>
        '<button data-fast="pick" data-i="'+i+'" class="verseChoice'+(g.index===i?' right':'')+(g.mine===i?' selected':'')+'" '+
        (s.me&&!show&&g.mine===null?'':'disabled')+'><b>'+(g.index===i?'✓':g.mine===i?'●':'ABCD'[i])+'</b><span>'+esc(x)+'</span></button>').join('')+'</div>'
      if(!show&&g.mine!=null)label=t('제출 완료')
    }
  }
  const zoom=g.mode==='zoom'
  if(race(g.mode)){
    if(show){
      actions='<strong class="fastWinner">'+(seat?esc(seat.name)+' ✓ +'+g.value:t('정답자 없음'))+'</strong>'
    }else{
      if(s.me)actions=pad(g.mode)
      label=zoom?'<span id="zoomValue">'+zoomLabel(g)+'</span>':t('이름을 말해 줘!')
      if(g.preload)actions+='<img hidden alt="" src="./'+(zoom?'zoom':'faces')+'/'+esc(g.preload)+'.jpg">'
    }
  }
  const body=word?'<div class="wordTiles">'+[...g.prefix,...(show?(seat.right&&g.reply?g.reply:g.answer):'??')].map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':
    zoom?'<div class="zoomFrame"><img class="zoomSubject" style="'+zoomStyle(g)+'" src="./zoom/'+esc(g.photo)+'.jpg" alt="'+t('확대 사진 퀴즈')+'"></div>':
    '<img class="fastPhoto" src="./faces/'+esc(g.photo)+'.jpg" alt="'+t('인물 사진')+'">'
  return '<section class="fastBoard" data-retry="'+(g.retry||0)+'" data-key="'+[s.match,g.round,g.phase,g.me,g.mine].join('/')+'">'+
   '<div class="fastTop"><b>'+g.round+' / '+g.total+'</b><strong role="status">'+label+'</strong><b id="fastClock">'+(g.seconds?g.seconds+t('초'):'')+'</b></div>'+
   body+actions+'<div class="verseNames">'+g.people.map(p=>'<span>'+esc(p.name)+' <b>'+p.score+(p.right?' ✓':'')+'</b></span>').join('')+'</div>'+credits+'</section>'
}

const zoomLabel=g=>(2**(g.value-1))+'× · '+g.value+t('점')
function zoomStyle(g){
  const factor=g.answer?1:2**(g.value-1)
  const [x,y]=g.focus.map(v=>Math.max(50/factor,Math.min(100-50/factor,v)))
  return 'transform-origin:'+x+'% '+y+'%;transform:translate('+(50-x)+'%,'+(50-y)+'%) scale('+factor+')'
}
export function updateRace(g){
  if($('zoomValue')){
    $('zoomValue').textContent=zoomLabel(g)
    document.querySelector('.zoomSubject').style.cssText=zoomStyle(g)
  }
  const board=document.querySelector('.fastBoard')
  if(g.retry&&board.dataset.retry!==String(g.retry)&&$('micNote')){
    board.dataset.retry=g.retry
    const note=$('micNote')
    note.textContent=$('tailInput').value+' · '+t('오답! 1.5초 뒤 다시 도전')
    const retry=g.retry
    setTimeout(()=>{
      if(!note.isConnected||board.dataset.retry!==String(retry)||capture)return
      note.textContent=t('다시 도전!')
    },1500)
  }
}
