import {recentSongs,notePlaying} from '../songquiz/history.mjs'
import {t,canonical,choose,relay,lang} from './page.mjs?v=chorus1'
import {initBreak} from './break.mjs?v=4'
import {connect} from '../lib/party/link.js?v=lang2'
import {catalog,select,deck,shelves,priority,surprise,resolveTheme} from './topics.mjs?v=chorus1'
import {Room} from './game.mjs?v=up1'

const $=id=>document.getElementById(id)
import {dealerAudio} from '../partymc/dealer.mjs?v=up1'
const dj=!location.hash.startsWith('#p=')
const audio=dj?dealerAudio():null
let enabled=true,lastCue='',token=0
if(dj){
 const toggle=button('',()=>{enabled=!enabled;audio.unlock();if(!enabled){token++;audio.stop()}label()})
 function label(){toggle.textContent=choose('진행 음성','DJ voice','主持語音')+(enabled?' ON':' OFF');toggle.setAttribute('aria-pressed',String(enabled))}
 label();toggle.id='voice';document.querySelector('header').append(toggle)
 document.addEventListener('click',()=>audio.unlock(),true)
}
function cue(s){
 if(!audio)return
 const id=s.phase+':'+s.id
 if(id===lastCue)return
 lastCue=id;const n=++token;audio.stop()
 if(!enabled)return
 const which=s.phase==='count'?'start':s.phase==='result'?s.winner?(s.done%2?'yes':'nice'):'no':s.phase==='skip'?'skip':''
 if(!which)return
 const prefix='dj:'+(lang==='zh-TW'?'tw':lang)+'-'
 const sounds=[prefix+which]
 if(s.over)sounds.push(prefix+'end')
 audio.play(sounds,()=>token===n,()=>{}).catch(()=>{})
}
let finishBreak,breakId=-1,manualResume=false
const say=msg=>{$('info').textContent=msg}
const warn=msg=>{$('error').textContent=t(msg)}
let link,state,tracks,ready=false,current=null,previous=''
function node(tag,text,cls=''){
 const el=document.createElement(tag)
 el.textContent=text
 el.className=cls
 return el
}
function button(text,fn,cls=''){
 const b=node('button',text,cls)
 b.onclick=()=>{warn('');fn()}
 return b
}
function pool(){
 return tracks?select(tracks,canonical($('topic').value)):[]
}
function update(){
 if(!tracks)return
 const random=canonical($('topic').value)===surprise
 const songs=random?tracks:pool(),n=songs.length
 const featured=songs.filter(s=>priority(s)>0).length
 for(const item of $('examples').children)item.setAttribute('aria-pressed',String(item.textContent===$('topic').value.trim()))
 const count=state?.people.filter(p=>p.online).length||0
 const mix=featured===n?'':t(featured>=10?' · 대표곡 우선':' · 수록곡 포함')
 $('count').textContent=random?choose('주제 하나로 10문제','One theme · 10 questions','隨機一個主題 · 10 題')+' · '+count+'/8':n<4?t('4곡 이상 있어야 해. 다른 주제나 가수 이름을 골라 봐.'):choose(n+'곡 중 '+Math.min(10,n)+'문제'+mix+' · '+count+'/8명 참가',Math.min(10,n)+' of '+n+' songs'+mix+' · '+count+'/8 players',n+' 首選 '+Math.min(10,n)+' 題'+mix+' · '+count+'/8 人')
 $('start').disabled= !ready||n<4||!count
 if(ready)$('note').textContent=count?t('재생 중엔 이 탭을 열어 둬.'):t('폰으로 한 명 이상 입장하면 시작해.')
}
function setup(){
 $('qr').src=link.qr
 $('topic').oninput=update
 function browse(name){
  for(const tab of $('shelves').children)tab.setAttribute('aria-pressed',String(tab.textContent===t(name)))
  $('examples').replaceChildren(...(name==='추천'?[surprise,...shelves[name]]:shelves[name]).map(topic=>button(t(topic),()=>{
   $('topic').value=t(topic)
   update()
  })))
  update()
 }
 for(const name of Object.keys(shelves))$('shelves').append(button(t(name),()=>browse(name)))
 browse('추천')
 fetch('../voicematch/catalog.json').then(r=>r.json()).then(data=>{
  tracks=catalog(data)
  update()
 }).catch(()=>warn(t('곡 목록을 못 불러왔어. 새로고침해 줘.')))
 const api=document.createElement('script')
 const fail=()=>{$('note').textContent=t('YouTube 연결을 확인하고 새로고침해 줘.')}
 window.onYouTubeIframeAPIReady=()=>{ready=true;update();render(true)}
 api.src='https://www.youtube.com/iframe_api'
 api.onerror=fail
 document.head.append(api)
 setTimeout(()=>{if(!ready)fail()},12000)
 $('start').onclick=()=>{warn('');const topic=resolveTheme(tracks,canonical($('topic').value));link.send({op:'start',topic,halftime:true,countdown:true,queue:deck(select(tracks,topic),tracks,recentSongs())})}
}
function stop(){
 const old=current
 current=null
 if(!old)return
 clearTimeout(old.timer)
 try{old.player?.stopVideo()}catch{}
 try{old.player?.destroy()}catch{}
 $('media').replaceChildren()
}
function abort(){
 const id=current?.id
 if(id==null)return
 stop()
 link.send({op:'skip',id})
}
function play({id,vid}){
 if(!ready||document.hidden){link.send({op:'skip',id});return}
 const holder=document.createElement('div')
 $('media').replaceChildren(holder)
 const run=current={id}
 const valid=()=>current===run
 const cancel=()=>{if(valid())abort()}
 try{
  run.player=new YT.Player(holder,{
   width:560,height:315,videoId:vid,
   playerVars:{origin:location.origin,playsinline:1,autoplay:1,end:30},
   events:{
    onReady:e=>{if(valid())e.target.playVideo()},
    onAutoplayBlocked:()=>{if(valid())warn(t('위 플레이어의 재생 버튼을 직접 눌러 줘.'))},
    onError:cancel,
    onStateChange:e=>{
     if(!valid())return
     if(e.data===1&&!run.started){
      if(document.hidden)return cancel()
      warn('')
      run.started=true
      run.timer=setTimeout(()=>{if(valid())link.send({op:'deadline',id})},30000)
      link.send({op:'playing',id})
     }else if(e.data===0){
      if(!run.started||state.seconds>1)cancel()
      else link.send({op:'ended',id})
     }
    }
   }
  })
 }catch{cancel()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dj)abort()})
window.addEventListener('pagehide',stop)
$('join').onsubmit=e=>{
 e.preventDefault();warn('')
 if(!link.busy)link.send({op:'join',name:$('name').value.trim()})
}
function receive(s){
 if(s.Error){warn(s.Error);return}
 state=s
 if(dj)notePlaying(s)
 render()
}
function render(force=false){
 if(!link||!state)return
 const s=state,phase=s.phase,active=phase==='play',waiting=phase==='loading'
 if(dj&&!(active||waiting))stop()
 const stamp=[s.rev,s.id,s.phase,s.pick,...s.people.map(p=>p.online)].join(':')
 $('time').textContent=active?s.seconds+'s':''
 if(!force&&previous===stamp)return
 previous=stamp
 cue(s)
 $('lang').hidden=phase!=='lobby'
 $('lobby').hidden=!(dj&&phase==='lobby')
 $('join').hidden=dj||!!s.me||phase!=='lobby'
 $('stage').hidden=phase==='lobby'&&(dj||!s.me)
 const canAssign=dj&&phase==='lobby'
 const remote=s.people.find(p=>p.remote&&p.online)
 $('role').textContent=dj?t('DJ　/　음악 재생'):s.remote?t('DJ　/　참가 중'):'PLAYER'
 $('remoteHint').hidden=!canAssign||!s.people.length
 $('remoteHint').textContent=remote?choose('DJ 폰: '+remote.name+' · 첫 곡은 3초 뒤 재생, 다음 곡부터 폰으로 진행','DJ: '+remote.name+' · First song after 3s, then advance by phone.','DJ：'+remote.name+' · 第一首倒數 3 秒，之後用手機切歌。'):t('DJ 폰 지정 · 이름을 누르면 그 폰으로 다음 곡도 넘길 수 있어.')
 $('people').replaceChildren()
 const ranking=[...s.people].sort((a,b)=>b.score-a.score)
 for(const p of ranking){
  const label=(p.remote?'DJ · ':'')+(p.name===s.me?'● ':'')+p.name+' '
  const item=canAssign?button(label,()=>link.send({op:'assign',name:p.remote?null:p.name})):node('span',label,p.online?'':'away')
  if(canAssign){
   item.disabled=!p.online
   item.setAttribute('aria-pressed',String(p.remote))
  }else item.append(node('b',p.score+choose('점',' pt',' 分')))
  $('people').append(item)
 }
 if(phase==='lobby'&&dj){update();return}
 const box=$('action')
 box.replaceChildren()
 const title=(txt,cls)=>box.append(node('h2',txt,cls))
 const tip=txt=>box.append(node('p',txt))
 $('track').textContent=phase==='lobby'?t('참가 완료'):t(s.topic)+'　'+(s.done+(phase==='result'||s.over?0:1))+' / '+s.goal
 if(!dj&&!s.me){title(t('이미 시작한 게임이야'));tip(t('다음 게임에서 참가해 줘.'));return}
 if(phase==='break'){
  $('track').textContent=t(s.topic)+'　5 / '+s.goal
  title(t('잠시 후 다음 곡이 시작돼요.'))
  if(dj&&breakId!==s.id){
   breakId=s.id
   const resume=()=>{if(state.phase==='break'&&state.id===s.id)link.send({op:'resume',id:s.id})}
   // A reload cannot restore an ongoing ad. Do not request it twice.
   if(!ready)manualResume=true
   else finishBreak(resume)
  }
  if(dj&&manualResume&&ready)box.append(button(t('다음 곡 재생　▶'),()=>{manualResume=false;link.send({op:'resume',id:s.id})},'cta'))
  return
 }
 if(phase==='count'){
  title(t('잠시 후 첫 곡이 시작돼!'))
  tip(t('곡명이 나올 수 있으니 이제 각자 폰을 봐 줘.'))
  return
 }
 if(phase==='lobby'&&s.remote){title(t('DJ도 같이 플레이!'));tip(t('첫 곡은 재생 기기에서 시작해. 정답이 공개되면 이 폰으로 다음 곡을 틀 수 있어.'));return}
 if(phase==='lobby'){title(choose(s.me+'님, 준비 완료!',s.me+', ready!',s.me+'，準備好了！'));tip(t('음악이 들리면 제목을 골라. 한 곡에 한 번, 첫 정답만 1점이야.'));return}
 if(active||waiting){
  if(dj){
   if(waiting)tip(t('음악이 시작되지 않으면 플레이어에서 ▶를 눌러 줘.'))
   else tip(t('참가자들이 제목을 고르고 있어.'))
   box.append(button(t('이 곡 제외'),abort))
   if(!current){
    // A refreshed DJ tab cannot resume a partially heard question.
    if(active||!ready){link.send({op:'skip',id:s.id});return}
    play(s)
   }
  }else if(waiting){
   title(t('귀 기울여 봐…'))
   if(s.remote)tip(t('소리가 안 나면 재생 기기의 ▶ 버튼을 확인해 줘.'))
  }
  else{
   title(s.pick==null?t('지금 나오는 노래는?'):t('아쉽다! 다른 친구의 차례야.'))
   s.choices.forEach((label,i)=>{
    const b=button('',()=>{
     if(link.busy)return
     link.send({op:'guess',id:s.id,pick:i})
    },'answer'+(s.pick===i?' chosen':''))
    b.append(node('b','0'+(i+1)),node('span',label))
    b.disabled=s.pick!=null
    box.append(b)
   })
  }
  return
 }
 if(phase==='result'){
  box.append(node('div',s.winner?s.winner+choose(' 정답! +1점',' got it! +1',' 答對了！+1 分'):t('정답자 없음'),'tag'))
  title(s.choices[s.answer])
  tip(s.artist)
 }else{
  title(t('이 곡은 제외했어.'))
  tip(t('재생 불가 또는 중단 · 점수 변동 없음'))
 }
 if(s.over){
  if(!s.done)title(t('출제할 곡이 남지 않았어.'))
  else if(!ranking[0]?.score)title(t('게임 종료 · 득점자 없음'))
  else title('🏆 '+ranking.filter(p=>p.score===ranking[0].score).map(p=>p.name).join(' · '),'hit')
 }
 if(!dj&&s.remote&&!s.over){
  const next=button(phase==='skip'?t('다른 곡 재생　▶'):t('다음 곡 재생　▶'),()=>{
   if(!link.busy&&link.send({op:'next',id:s.id}))next.disabled=true
  },'cta')
  next.id='advance'
  box.append(next)
 }
 if(dj){
  if(!s.over){
   const next=button(phase==='skip'?t('다른 곡 재생　▶'):t('다음 곡 재생　▶'),()=>link.send({op:'next'}),'cta')
   next.disabled=!ready
   box.append(next)
  }
  box.append(button(s.over?t('주제 다시 고르기'):t('대기실로 돌아가기'),()=>link.send({op:'reset'}),s.over?'cta':''))
 }
}
$('role').textContent=dj?t('DJ　/　진행 전용'):'PLAYER'
try{
 link=await connect('songquiz',Room,receive,say,relay)
 if(dj){finishBreak=initBreak();setup()}
 render(true)
}catch{warn(t('연결할 수 없어. DJ의 새 QR로 다시 들어와 줘.'))}
