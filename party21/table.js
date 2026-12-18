import {pair} from './pair.mjs?v=split1'
import {calls} from './calls.mjs?v=split1'
import {connect} from '../lib/party/link.js'
import {Party21,total,natural,rounds,options,five21,active,wager,canDouble,canSplit} from './round.mjs?v=split1'
import {voice} from './voice.js?v=split1'
const tv=!location.hash.startsWith('#p='),$=id=>document.getElementById(id),app=$('app'),guide=$('guide')
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const rabbit='<img class="rabbit" src="moon.svg" alt="달토끼 딜러">'
const btn=(op,label,cls='',off=false)=>'<button data-op="'+op+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>'
let link,s,prev='',timer,until=0
function notify(msg){
 $('message').textContent=msg
 clearTimeout(timer)
 timer=setTimeout(()=>$('message').textContent='',3200)
}
$('rules').onclick=()=>guide.showModal()
$('audio').hidden=!tv
const audio=tv?voice(op=>{
 if(!s||$('micInfo').open)return
 if(op==='status')audio.say(line())
 if(op==='flow'&&!guide.open)guide.showModal()
 if(op==='close')guide.close()
 if(op==='start'&&s.phase==='lobby'||op==='next'&&s.phase==='result'&&!s.over){guide.close();send(op)}
},notify):null
const signed=n=>n>0?'+'+n:String(n)
const final=()=>s.over
function line(){
 switch(s.phase){
 case 'lobby':return '어서 오세요! 폰으로 자리에 앉아 주세요.'
 case 'bet':return s.round+'판, 칩을 골라 주세요.'
 case 'deal':return '베팅 마감! 폰에서 뒷장을 확인하세요.'
 case 'play':return (s.turn+1)+'번, '+s.people[s.turn].name+'님, 더 받으실래요?'
 case 'dealer':return '딜러 차례입니다. 곧 뒷장을 공개할게요.'
 case 'result':{
  const top=Math.max(...s.people.map(p=>p.chips)),w=s.people.filter(p=>p.chips===top)
  if(final())return '🏆 '+(w.length===1?w[0].name+'님 우승!':w.length+'명 공동 우승!')+' '+top+'칩'
  const count=s.people.filter(p=>p.change>0).length
  return count?count+'명이 저를 이겼어요!':'이번 판은 제가 지지 않았네요!'
 }
 }
}
function hand(h,id){
 return '<div class="hand" id="'+id+'">'+h.map(c=>c==null?'<i class="back">☾</i>':'<i class="'+(c>=13&&c<39?'red':'')+'">'+'A23456789TJQK'[c%13].replace('T','10')+'<br>'+'♠♥♦♣'[Math.floor(c/13)]+'︎</i>').join('')+'</div>'
}
function lobby(){
 const ps=s.people
 if(!tv){
  const p=ps[s.me]
  if(!p)return '<form id="join">'+rabbit+'<h2>어떤 이름으로 부를까요?</h2><input id="nick" aria-label="이름" required maxlength="8" autocomplete="nickname" placeholder="닉네임"><button class="gold">참가하기</button></form>'
  return rabbit+'<h2>'+(s.me+1)+'번 · '+esc(p.name)+'</h2><p>'+ps.length+'명 착석 · 300칩</p>'+btn('ready',p.ready?'준비 취소':'준비 완료',p.ready?'':'gold')+'<p>'+(p.ready?'딜러가 시작할 때까지 기다려 주세요.':'준비를 눌러 주세요.')+'</p>'
 }
 return '<section class="lobby"><div><small>JOIN THE TABLE</small><h2>폰으로 QR을 찍어 주세요</h2><img id="qr" alt="참가 QR" src="'+link.qr+'"><button id="share">참가 링크 복사</button></div><div>'+rabbit+'<h2>파티 블랙잭　'+ps.length+'/8</h2><div class="list">'+ps.map((p,i)=>'<button data-kick="'+i+'" title="자리 비우기">'+(i+1)+' · '+esc(p.name)+' <b>'+(!p.online?'연결 중':p.ready?'준비 ✓':'대기')+'</b></button>').join('')+'</div>'+
 btn('start','카드 돌리기　→','gold',!ps.length||ps.some(p=>!p.ready||!p.online))+'<p>1~8인 · 5판 · 가상 칩 전용<br>방장도 폰으로 들어오세요.</p></div></section>'
}
function seat(p,i){
 const mine=s.me===i,now=s.turn===i,result=s.phase==='result',bet=s.phase==='bet',
 winner=final()&&p.chips===Math.max(...s.people.map(x=>x.chips))
 if(p.other)return '<article class="'+(now||winner?'active':'')+'"><div class="row"><strong>'+esc(p.name)+'</strong><b>'+p.chips+'칩</b></div>'+pair(p,now,result,(h,j)=>hand(h,'seat'+i+(j?'b':'')))+'<b>'+(result?'합계 '+signed(p.change)+'칩':'총 베팅 '+wager(p)+'칩')+'</b></article>'
 const status=!p.hand.length?'관전':result&&five21(p.hand)?'5장+ 21 승리 '+signed(p.change):bet?(p.locked?'선택 완료':'칩 선택 중'):result?(p.change>0?'승리 ':p.change<0?'패배 ':'무승부 ')+signed(p.change):now?'선택 중':p.note
 return '<article class="'+(now||winner?'active':'')+'"><div class="row"><strong>'+(winner?'🏆 ':'')+(i+1)+' · '+esc(p.name)+(mine?' (나)':'')+'</strong><b>'+p.chips+'칩</b></div>'+hand(p.hand,'seat'+i)+'<div class="row"><span>'+(p.hand.length&&!p.hand.includes(null)?total(p.hand)+'점 · ':'')+(!bet&&p.bet?p.bet+'칩':'')+'</span><b>'+(!p.online&&!result?'연결 중':status)+'</b></div></article>'
}
function game(){
 const p=s.people[s.me],bet=s.phase==='bet',result=s.phase==='result',h=s.dealer
 const face=h.includes(null)?'공개 '+total(h.filter(c=>c!==null)):total(h)+'점'
 let head='<div class="row"><small>ROUND　'+s.round+' / 5</small><b id="clock"></b>'+(tv?btn('reset',final()?'대기실':'나가기'):'')+'</div>'
 head+='<section class="house">'+rabbit+(h.length?hand(h,'dealer')+'<b>'+face+'</b>':'')+'</section><h2 id="caption" aria-live="polite">'+esc(line())+'</h2>'
 if(tv)return head+'<section class="grid">'+s.people.map(seat).join('')+'</section>'+(result?(final()?btn('reset','다시 모이기','gold'):btn('next','다음 판　→','gold')):'')
 if(!p)return head+'<p>진행 중인 게임이에요. 다음 경기부터 참가해 주세요.</p>'
 let actions=''
 if(bet)actions=!p.chips?'<p>관전 중</p>':p.bet?'<p>'+p.bet+'칩 선택 완료</p>':'<div class="bets choice">'+options(p.chips).map(b=>btn('bet'+b.amount,b.label+(b.label.endsWith('칩')?'':'칩'),b.all?'risk':'gold')).join('')+'</div><p>시간이 끝나면 최대 10칩 자동 베팅</p>'
 if(s.turn===s.me)actions='<div class="bets choice">'+btn('hit','히트<br><small>한 장 더</small>','gold')+btn('stand','스탠드<br><small>멈추기</small>')+(canDouble(p)?btn('double','더블<br><small>'+active(p).bet*2+'칩 · 딱 한 장</small>'):'')+(canSplit(p)?btn('split','스플릿 · +'+p.bet+'칩','gold'):'')+'</div><p>시간이 지나면 자동으로 멈춰요.</p>'
 if(result&&p.hand.length)actions='<h3>'+(p.other?'두 패 합계 ':five21(p.hand)?'5장 이상 21! ':natural(p.hand)?'블랙잭! ':total(p.hand)>21?'버스트! ':'')+(p.change===0?'무승부':signed(p.change)+'칩')+' · '+(1+s.people.filter(q=>q.chips>p.chips).length)+'위</h3>'
 return head+seat(p,s.me)+actions
}
function send(op,extra={}){
 if(link&&!link.busy)link.send({op,rev:s.rev,round:s.round,...extra})
}
function clock(){
 if($('clock'))$('clock').textContent=['bet','play'].includes(s.phase)?Math.max(0,Math.ceil((until-performance.now())/1000))+'초':''
}
setInterval(clock,200)
function receive(next){
 if(next.Error)return notify(next.Error)
 const old=s
 s=next
 until=performance.now()+s.left
 const sig=[s.rev,s.me,...s.people.map(p=>p.online)].join(':')
 if(sig===prev)return
 prev=sig
 if(!tv&&$('nick')&&s.me<0&&s.phase==='lobby')return
 app.className=tv?'tv':'phone'
 app.innerHTML=s.phase==='lobby'?lobby():game()
 if($('qr'))$('qr').dataset.invite=link.invite
 clock()
 if(!old||!tv)return
 if(s.phase==='lobby')audio.stop();else audio.call(calls(old,s))
 if(s.phase==='result'&&old.phase!=='result'&&s.people.some(p=>p.change>0))audio.sound('win')
 if(old.phase==='bet'&&s.people.some((p,i)=>p.locked&&!old.people[i]?.locked))audio.sound('chip')
 if(s.phase==='lobby'||old.rev===s.rev)return
 let played=false
 const origin=app.querySelector('.rabbit').getBoundingClientRect()
 for(const [id,h,before] of [['dealer',s.dealer,old.dealer],...s.people.flatMap((p,i)=>[['seat'+i,p.hand,old.people[i]?.hand||[]],...(p.other?[['seat'+i+'b',p.other.hand,old.people[i]?.other?.hand||[]]]:[])])]){
   const flip=before.includes(null)&&!h.includes(null)
   if(!h.length||(!flip&&h.length<=before.length&&s.round===old.round))continue
   if(!played)audio.sound('deal');played=true
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)continue
   const el=flip?$(id).children[1]:$(id).lastElementChild,r=el.getBoundingClientRect()
   const from=flip?'rotateY(90deg)':'translate('+(origin.left+origin.width/2-r.left)+'px,'+(origin.bottom-r.top)+'px) rotate(-40deg)'
   el.animate([{transform:from},{transform:'none'}],{duration:260,easing:'ease-out'})
 }
}
app.onsubmit=e=>{e.preventDefault();send('join',{name:$('nick').value.trim()})}
app.onclick=e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 if(b.dataset.kick!=null){
   const i=+b.dataset.kick,rev=s.rev
   if(confirm(s.people[i].name+'님의 자리를 비울까요?'))send('remove',{i,rev})
   return
 }
 const op=b.dataset.op
 if(!op)return
 if(op==='reset'&&!final()&&!confirm('점수를 초기화하고 대기실로 갈까요?'))return
 if(op==='ready')send(op,{ready:!s.people[s.me].ready})
 else if(op.startsWith('bet')){
   const amount=+op.slice(3)
   if(amount===s.people[s.me]?.chips&&!confirm(amount+'칩 전부 걸까요?'))return
   send('bet',{amount})
 }
 else send(op)
}
try{
 link=await connect('party21',Party21,receive,msg=>$('connection').textContent=msg)
 $('connection').textContent=''
}catch{$('connection').textContent='연결할 수 없어요. 최신 브라우저에서 방을 다시 열어 주세요.'}
