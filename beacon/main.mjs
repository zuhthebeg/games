import {create,step,goalText,modules,DT,clamp,target} from './sim.mjs'
import {palette,hex} from './actors.mjs'
import {view} from './view.mjs'
import {controls} from './input.mjs'
import {Link,code} from './link.mjs'
import {mute,unlock,sound,score} from './sound.mjs'
const $=id=>document.getElementById(id)
const save=(k,v)=>{try{localStorage.setItem('lb.'+k,v)}catch{}}
const read=k=>{try{return Number(localStorage.getItem('lb.'+k))||0}catch{return 0}}
const fmt=t=>[Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':')
const display=(id,on)=>{$(id).hidden=!on}
function text(id,t){if($(id).textContent!==t)$(id).textContent=t}
function html(id,t){if($(id).dataset.key!==t){$(id).innerHTML=t;$(id).dataset.key=t}}
let muted=!!read('mute'),quality=read('quality')%3,reduce=!!read('reduce')
let room=null,solo=null,screen='title',acc=0,choice=0,finished=false,priorCount=0
const back=$('back'),action=$('action')
const state=()=>room?.state||solo,me=()=>room?Math.max(0,room.me):0
const playing=()=>screen==='play'||screen==='count'
const input=controls($,playing,()=>{if(playing())pause();else if(!back.hidden&&!$('panel').hidden)back.click()},choose)
const engine=boot()
function boot(){
 try{return view($('ocean'),$('labels'))}catch(e){
  text('load','WebGL 2를 사용할 수 없어요 · 브라우저의 그래픽 가속을 확인하세요')
  throw e
 }
}
function settings(){
 mute(muted);$('sound').setAttribute('aria-pressed',String(!muted))
 engine.settings(quality,reduce)
}
settings()
addEventListener('pointerdown',unlock,{capture:true})
addEventListener('keydown',unlock,{capture:true})
addEventListener('click',e=>{if(e.target.closest('button'))sound(10)})
function flipMute(){muted=!muted;save('mute',+muted);settings();unlock()}
$('sound').onclick=flipMute
function mode(next){
 screen=next;document.body.dataset.state=next;score(next)
 const game=!!state()
 document.body.classList.toggle('live',game)
 display('load',false);display('intro',next==='title');display('mast',next==='title')
 display('hud',playing());display('pause',playing());display('settings',next==='title')
 display('sound',playing()||next==='title')
 display('panel',!playing()&&next!=='title')
 if(!playing())input.clear()
}
function panel(next,tag,title,body,button='',onClick=null,backText='돌아가기',onBack=home){
 mode(next);text('tag',tag);text('heading',title)
 $('content').innerHTML=body
 action.textContent=button;action.onclick=onClick;action.hidden=!button;action.disabled=false
 back.textContent=backText;back.onclick=onBack;back.hidden=!backText
 display('buttons',!!(backText||button))
}
function leave(){
 room?.close();room=solo=null;text('signal','')
 if(location.hash.startsWith('#join='))history.replaceState(null,'',location.pathname+location.search)
 engine.reset()
}
function home(){
 leave();mode('title')
 text('record',read('best')?'최고 기록　'+read('best').toLocaleString()+' 점':'1–4인 협동　·　약 6분')
}
$('how').onclick=()=>panel('help','FIELD GUIDE　/　07','구조 수칙',
 '<p><b>금빛 목표</b> 안에 머무르세요. 가장 가까운 적을 자동 사격합니다.</p>'+
 '<p><b>이동</b>　왼쪽 드래그 또는 WASD · 방향키<br><b>회피</b>　Space로 붉은 예고 범위 탈출<br><b>파동</b>　Shift로 주변 적 폭파 · 잠시 무적</p>'+
 '<p><b>전류 연결</b>　동료나 드론과 8.5m 이내에서 화력 +25%. 연결선이 적을 감전시킵니다.</p>'+
 '<p><b>구조</b>　쓰러진 동료 옆에서 2.3초 대기. 전멸 시 한 번 자동 소생합니다.</p>')
function options(){
 panel('settings','SYSTEM　/　07','환경 설정',
  '<button class="option" id="audio">게임 소리<b>'+(muted?'끔':'켬')+'</b></button>'+
  '<button class="option" id="quality">그래픽<b>'+['자동','절전','고화질'][quality]+'</b></button>'+
  '<button class="option" id="reduce">섬광 · 흔들림 줄이기<b>'+(reduce?'켬':'끔')+'</b></button>')
 $('audio').onclick=()=>{flipMute();options()}
 $('quality').onclick=()=>{quality=(quality+1)%3;save('quality',quality);settings();options()}
 $('reduce').onclick=()=>{reduce=!reduce;save('reduce',+reduce);settings();options()}
}
$('settings').onclick=options
function start(){
 until=acc=choice=priorCount=0;finished=false
 input.clear();engine.reset();mode('count')
}
function startSolo(){solo=create(1,crypto.getRandomValues(new Uint32Array(1))[0]);start()}
$('solo').onclick=startSolo
function resume(){mode(state().time<0?'count':'play')}
function pause(){
 if(!playing())return
 panel('pause','LAST BEACON',room?'작전 메뉴':'일시 정지',
  '<p>'+(room?'온라인 작전은 계속 진행됩니다.':'금빛 목표로 이동 · 자동 사격')+'</p><p>회피 Space　·　파동 Shift<br>동료 곁에 머무르면 구조할 수 있어요.</p>',
  '계속하기',resume,room?'방 나가기':'처음으로',home)
}
$('pause').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden){input.clear();if(solo)pause()}})
function friends(message=''){
 panel('friends','CO-OP　/　2 – 4','친구와 출동',
 '<div class="row"><input id="pin" aria-label="방 코드" placeholder="방 코드 6자리" maxlength="6" autocomplete="off" spellcheck="false"><button id="join">입장</button></div><output id="note"></output>',
 '방 만들기',()=>connect(code(),true))
 text('note',message)
 $('join').onclick=()=>{
  const pin=$('pin').value.trim().toUpperCase()
  if(!/^[0-9A-F]{6}$/.test(pin))return text('note','영문 A–F와 숫자 6자리를 확인하세요')
  connect(pin,false)
 }
 $('pin').onkeydown=e=>{if(e.key==='Enter')$('join').click()}
}
$('friends').onclick=()=>friends()
function connect(id,host){
 const fail=msg=>{leave();friends(msg)}
 try{
  room=new Link(id,host,{begin:start,paint,events,fail})
  panel('lobby','RESCUE　/　07','출동 대기실',
   '<button id="copy">초대 링크 복사<b>'+id+'</b></button><div id="grid"></div><output id="note"></output>',
   host?'함께 출동':'준비',()=>room.action(),'방 나가기')
  $('copy').onclick=async e=>{
   const u=new URL(location.href);u.hash='join='+id
   const b=e.currentTarget
   try{await navigator.clipboard.writeText(u.href);b.firstChild.textContent='복사 완료'}
   catch{prompt('초대 링크 복사',u.href)}
  }
  paint(room)
 }catch{fail('중계 연결 실패 · 다시 시도하세요')}
}
function results(s){
 if(finished)return
 finished=true;input.clear()
 const win=s.over===1,score=s.score
 document.body.dataset.ending=win?'light':'lost'
 sound(win?7:8)
 const high=score>read('best')
 if(high)save('best',score)
 panel('result',win?'SIGNAL RESTORED　/　07':'SIGNAL LOST　/　07',win?'구조 성공':'구조 실패',
  '<div id="summary"><strong>'+score.toLocaleString()+' 점</strong>'+fmt(s.time)+'　'+(high?'최고 기록!':'작전 '+(s.stage+1)+'/5')+'</div>'+
  '<div id="grid"></div><output id="note"></output>',
  room?'재출동 준비':'다시 출동',room?()=>room.action():startSolo,room?'방 나가기':'처음으로')
 if(room)paint(room)
 else{
  html('grid',row(0,s.players[0],''))
  text('note',win?'등대가 다시 켜졌습니다. 전원 귀환!':s.age>55&&s.stage===4?'구조 헬기가 떠났습니다':'구조대 전멸 · 다음엔 붉은 원을 피하세요')
 }
}
function row(i,p,info){
 const stats=p?'<span>'+p.kills+' 처치　'+p.best+' 연속　'+p.saves+' 구조</span>':''
 return '<div><b style="color:'+hex(palette[i])+'">P'+(i+1)+(i===me()?' 나':'')+'</b>'+stats+'<span>'+info+'</span></div>'
}
function paint(r){
 if(r!==room)return
 text('signal',r.bad?'연결 복구 중…':'')
 if(r.state?.over&&!finished){results(r.state);return}
 if(screen!=='lobby'&&screen!=='result')return
 const end=screen==='result'
 html('grid',r.team.map((id,i)=>row(i,end?r.state.players[i]:null,
  r.out.has(id)?'퇴장':!r.live.has(id)?'끊김':!i?'방장':r.ready.has(id)?'준비 완료':'대기')).join(''))
 const n=r.team.filter(id=>r.live.has(id)&&!r.out.has(id)).length
 text('note',r.bad?'연결 중…':n<2?'친구를 기다리는 중':r.host?r.canStart?'전원 준비 완료':'친구가 준비 중입니다':r.wants?'방장의 출동 대기 중':'준비를 눌러 주세요')
 action.disabled=r.bad||r.me<0||r.host&&!r.canStart
 text('action',r.host?end?'함께 재출동':'함께 출동':r.wants?'준비 취소':end?'재출동 준비':'준비')
}
function choose(i){if(screen==='draft'&&!choice)choice=i}
function draft(s){
 if(screen!=='draft'){
  choice=0
  panel('draft','POWER UP　/　0'+s.stage,'장비 개조',
   '<div id="choices">'+modules.map(([name,plus,cost],i)=>'<button><b>'+(i+1)+'　'+name+'</b><span>'+plus+'<small>'+cost+'</small></span></button>').join('')+'</div><output id="note"></output>',
   '',null,'')
  ;[...$('choices').children].forEach((b,i)=>b.onclick=()=>choose(i+1))
 }
 const locked=s.players[me()].pick||choice
 if(locked)for(const [i,b] of [...$('choices').children].entries()){b.disabled=true;b.classList.toggle('chosen',i+1===locked)}
 text('note',(locked?'동료 선택 대기':'미선택 시 잠수 장갑')+'　·　'+Math.ceil(s.draft)+'초')
}
const safeClock=()=>state()?.time??0
let notice='',until=0
function events(list){
 for(const e of list){
  const local=e.i===me()
  engine.event(e,me());sound(e.k,local)
  const message=e.k===11?'비상 소생 · 마지막 기회':e.k===10&&local?'정밀 회피　파동 −3초':
   e.k===3&&(e.a===4||e.a===5)?'집게 파괴!':e.k===6&&e.a?'P'+(e.i+1)+' 구조 완료':''
  if(message){notice=message;until=safeClock()+(e.k===10?.68:1.2)}
 }
}
function cooldown(id,v,max,label){
 const el=$(id)
 el.classList.toggle('cool',v>0);el.style.setProperty('--f',clamp(1-v/max,0,1)*100+'%')
 el.querySelector('span').textContent=v>0?v.toFixed(1):label
}
function hud(s){
 if(s.over)return results(s)
 if(s.draft)return draft(s)
 if(screen==='pause')return
 if(screen==='draft'){choice=0;resume()}
 if(screen==='count'&&s.time>=0)mode('play')
 const p=s.players[me()],[label,instruction]=goalText(s,me())
 const pct=Math.round(s.charge*100)
 text('hp','P'+(p.id+1)+'　'+Math.ceil(p.hp)+' / '+p.max)
 $('life').style.width=p.hp/p.max*100+'%'
 const dodgeNotice=until>s.time&&notice.startsWith('정밀')
 text('wire',dodgeNotice?'정밀 회피 · 파동 −3초':(p.link?'전류 +25%':'연결 대기')+' · 소생 '+s.reserve)
 html('allies',s.players.filter(q=>q.id!==me()).map(q=>'<span style="color:'+hex(palette[q.id])+'">P'+(q.id+1)+' '+(q.off?'×':q.hp?Math.ceil(q.hp):'+')+'</span>').join(''))
 text('goal',label+'　'+(s.stage===4?Math.ceil(55-s.age)+'초':pct+'%'))
 text('instruction',s.stage===3&&s.age<3?'집게부터 파괴':instruction);$('progress').style.width=pct+'%'
 $('progress').style.background=s.stage===3?'#ff6545':s.tasks?'var(--teal)':''
 text('clock',fmt(Math.max(0,s.time)));text('score',s.score.toLocaleString())
 text('combo',p.combo>2?p.combo+' 연속!':'')
 cooldown('dash',p.cd,2.85*.81**p.armor,'회피');cooldown('ult',p.ult,14*.73**p.amp,'파동')
 let cue=''
 if(s.time<0){
  const count=Math.ceil(-s.time)
  if(count!==priorCount){priorCount=count;sound(10)}
  cue='<b>'+count+'　</b>금빛 원으로 이동<small>중계기 안에서 충전 · 자동 사격</small>'
 }else if(!p.hp)cue='<b>관전 중</b>　구조 '+Math.round(p.revive*100)+'%<small>동료가 곁에 머무르면 소생</small>'
 else if(s.stage===0&&!s.part&&s.charge<.04&&s.time<8)cue='<b>←</b> 왼쪽 금빛 원으로'
 else if(s.players.some(q=>!q.hp&&!q.off))cue='초록 원 안에서 동료 구조'
 else if(until>s.time&&!dodgeNotice)cue='<b>'+notice+'</b>'
 else if(s.stage===0&&s.time>11&&s.time<16)cue='빨간 예고가 차면 <b>회피</b>!'
 else if(s.stage===0&&s.time>20&&s.time<24)cue='<b>파동</b>으로 주변 적을 한 번에 처치!'
 else if(s.stage===0&&s.time>36&&s.time<40)cue='피격 직전 회피 · <b>파동 충전 −3초</b>'
 else if(s.age<4&&s.stage&&s.stage!==3)cue=['','전지를 주워 중앙으로!','수송기 곁을 지키세요','<b>심해왕 출현</b>　집게부터 파괴','<b>남쪽 구조 지점</b>으로!'][s.stage]
 else if(s.boss?.stun>0)cue=s.part===1?'장갑 파괴 · <b>핵 피해 +45%</b>':'<b>폭주</b>　파동 재충전 완료'
 $('cue').classList.toggle('hint',s.time>=0&&p.hp>0)
 display('cue',!!cue);html('cue',cue)
}
let last=performance.now()
function frame(stamp){
 const dt=clamp((stamp-last)/1000,0,.25);last=stamp
 let s=state()
 if(s&&!s.over&&!(solo&&screen==='pause')){
  if(room&&!room.host){
   const u=playing()?input.read():{x:0,z:0}
   u.pick=choice;room.control(u,dt)
  }else{
   acc+=dt
   while(acc>=DT&&!s.over){
    const u=playing()?input.read():{}
    u.pick=choice
    const commands=room?.inputs||[]
    commands[0]=u
    step(s,commands)
    for(const cmd of commands)cmd.dash=cmd.ult=false
    acc-=DT
   }
   room?.snapshot(s.events);events(s.events);s.events.length=0
  }
  hud(s)
 }
 engine.render(s,me(),dt)
 requestAnimationFrame(frame)
}
// A copy only. Replay drivers and test inputs live outside the game.
window.beaconState=()=>{
 const s=state()
 return structuredClone({screen,room:room?.room||'',round:room?.round||0,host:room?.host??null,
  connected:!!room&&!room.bad,me:me(),game:s,goal:s&&target(s),render:engine.stats()})
}
const invite=location.hash.match(/^#join=([a-fA-F0-9]{6})$/)
if(!invite)home()
else connect(invite[1].toUpperCase(),false)
requestAnimationFrame(frame)
