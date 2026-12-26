import {t} from './lang.mjs?v=chorus1'
let files=[], active='', audio, url, timer, cue, from=0, cutAt=0
const byId=id=>document.getElementById(id)
const button=(id,label)=>'<button type="button" data-chorus="'+id+'">'+t(label)+'</button>'
export const roundCount=()=>files.length||5
function summary(){
  return files.length ? files.length+' / 10 '+t('곡') : t('별도 스피커 · 5문제')
}
export function setupChorus(){
  return '<label for="localSongs">'+t('내 기기 음원 · 최대 10곡')+'</label><input id="localSongs" type="file" multiple accept="audio/*">'+
    '<small id="localCount">'+summary()+'</small>'
}
export function setSongs(input){
  files=Array.from(input.files).slice(0,10)
  byId('localCount').textContent=summary()
}
function release(){
  clearInterval(timer)
  if(audio){
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    URL.revokeObjectURL(url)
  }
  active=''
  audio=null
  cue=null
}
function marker(f){
  // File identity is device-local. Do not put names or files in the room.
  let x=0
  for(const ch of f.name)x=Math.imul(x,31)+ch.codePointAt(0)|0
  return 'party.cut.1:'+x+':'+f.size+':'+f.lastModified
}
function readCue(f){
  try{
    const p=JSON.parse(localStorage.getItem(marker(f)))
    if(Number.isFinite(p?.start)&&Number.isFinite(p?.stop)&&p.start>=0&&p.stop>p.start+.5)return p
  }catch{}
  return null
}
function loadAudio(f,send,warn,s){
  const a=audio=new Audio()
  url=URL.createObjectURL(f)
  a.src=url
  a.controls=true
  a.preload='metadata'
  cue=readCue(f)
  from=cutAt=0
  a.onplay=()=>{if(audio===a)from=a.currentTime}
  a.onseeked=()=>{if(audio===a)from=a.currentTime}
  a.onerror=()=>{if(audio===a)warn(t('재생 불가 · 별도 스피커로 진행해 줘.'))}
  timer=setInterval(()=>{
    if(audio!==a||!cue||a.paused||a.currentTime<cue.stop)return
    handleChorus('cut',s,send,warn)
  },40)
}
export function syncChorus(s,send,warn){
  if(s.stage!=='live'||s.kind!=='chorus'){
    if(active)release()
    return
  }
  const g=s.game, key=s.match+':'+g.round
  if(active!==key){
    release()
    active=key
    const f=files[g.round-1]
    if(f)loadAudio(f,send,warn,s)
  }
  if(g.phase!=='listen')clearInterval(timer)
  if(audio && (g.phase==='listen'||g.phase==='judge')){
    byId('chorusPlayer')?.append(audio)
    const saved=byId('savedCue')
    if(saved)saved.hidden=!cue
  }else audio?.pause()
}
export function handleChorus(op,s,send,warn){
  const g=s.game, cmd={op,match:s.match,round:g.round,rev:g.rev}
  if(op==='auto'&&audio&&cue){
    audio.currentTime=cue.start
    audio.play().catch(()=>warn(t('재생 불가 · 별도 스피커로 진행해 줘.')))
    return
  }
  if(op==='clear'){
    cue=null
    try{localStorage.removeItem(marker(files[g.round-1]))}catch{}
    byId('savedCue').hidden=true
    return
  }
  if(op==='cut'&&audio){
    audio.pause()
    cutAt=audio.currentTime
    if(cutAt>from+.5&&!audio.ended){
      try{localStorage.setItem(marker(files[g.round-1]),JSON.stringify({start:from,stop:cutAt}))}catch{}
    }
  }
  if(op==='replay'&&audio){
    audio.currentTime=cutAt
    audio.play().catch(()=>warn(t('재생 불가 · 별도 스피커로 진행해 줘.')))
    return
  }
  if(op==='yes'||op==='no'){cmd.op='grade';cmd.correct=op==='yes'}
  if(op==='finish'){cmd.op='advance';cmd.finish=true}
  send(cmd)
}
export function chorusScreen(s,host,esc){
  const g=s.game, singer=g.people[g.seat]?.name
  const messages={listen:'후렴을 잘 들어!',buzz:'버저를 눌러!',sing:'다음 한 소절!',judge:'정답 확인',scored:g.correct?'정답 +1':'정답자 없음',result:'종료'}
  let controls=''
  if(host){
    const local=!!files[g.round-1]
    if(g.phase==='listen'){
      controls=local?'<div id="chorusPlayer"></div><div id="savedCue" hidden>'+button('auto','저장 구간 재생')+button('clear','구간 지우기')+'</div>':'<small>'+t('스피커로 틀고 멈춰 줘.')+'</small>'
      controls+=button('cut','멈추고 버저 열기')
    }else if(['buzz','sing'].includes(g.phase))controls=button('check','정답 확인')
    else if(g.phase==='judge'){
      controls=(local?'<div id="chorusPlayer"></div>'+button('replay','멈춘 곳부터 듣기'):'')+
        '<div class="row">'+(singer?button('yes','정답 +1'):'')+button('no',singer?'오답':'정답자 없음')+'</div>'
    }else if(g.phase==='scored') controls=(g.round<g.total?button('advance','다음 곡'):'')+button('finish','점수 정산')
  }else if(s.me && g.phase==='buzz') controls=button('buzz','버저!')
  return '<section class="chorusBoard" data-key="'+s.match+'/'+g.rev+'"><b>♫ '+g.round+' / '+g.total+'</b>'+
    '<h2 role="status">'+(singer?esc(singer)+'<br>':'')+t(messages[g.phase])+'</h2>'+
    '<div id="chorusSecs">'+(g.seconds?g.seconds+t('초'):'')+'</div>'+controls+
    '<div class="verseNames">'+g.people.map(p=>'<span>'+esc(p.name)+' <b>'+p.score+'</b></span>').join('')+'</div></section>'
}
