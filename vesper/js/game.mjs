import {Party,newCode,blend} from './party.mjs'
import {Foley} from './foley.mjs'
import {choir,foretell} from './choir.mjs'
import {loadWarden,drawWarden,depth,unit} from './sprites.mjs'
import {arena} from './court.mjs'
import {Strikes} from './burst.mjs'
import {player,spawn,world,step,dt,duration} from './battle.mjs'
const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d')
const foley=new Foley($('#sound'))
let W,H,U,D,hero,battle,fx,stick,attackID,hit=false,last=0,acc=0,wall=0,done=false,held=new Set(),press=false
function size(){
 W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio);U=Math.max(37,Math.min(W/9.6,H/7.5,74))
 canvas.width=W*D;canvas.height=H*D
}
size();addEventListener('resize',size)
let floor=arena(),[sample,drawFoe]=await Promise.all([loadWarden(),choir()])
let party,active=false,prev,next,arrival,overAt,stampTick=-1
function openField(){
 fx=new Strikes();done=false;active=true;acc=0;overAt=0;stampTick=-1
 $('#gate').hidden=$('#over').hidden=true;$('#exit').hidden=false;$('#notice').textContent=''
 held.clear();stick=attackID=null;hit=press=false
}
function reset(team=['self']){
 battle=world()
 team.forEach((id,i)=>{player(battle,id).x=(i-(team.length-1)/2)*1.25})
 hero=battle.players[0];openField()
 for(let i=0;i<14;i++){
  let a=i*2.39,d=3.6+i*.38
  spawn(battle,d*Math.cos(a),d*Math.sin(a))
 }
 $('#over').hidden=true;held.clear();stick=attackID=null;hit=press=false
}
function input(){
 let x=(held.has('KeyD')||held.has('ArrowRight'))-(held.has('KeyA')||held.has('ArrowLeft'))
 let z=(held.has('KeyS')||held.has('ArrowDown'))-(held.has('KeyW')||held.has('ArrowUp'))
 let out={x:stick?stick.dx/40:x,z:stick?stick.dy/40:z,attack:hit||attackID!=null||held.has('KeyJ'),dodge:press}
 press=hit=false;return out
}
addEventListener('keydown',e=>{if(!active||done)return;if(e.code==='Space')e.preventDefault();held.add(e.code);if(e.code==='Space'&&!e.repeat)press=true})
addEventListener('keyup',e=>held.delete(e.code))
addEventListener('blur',()=>{held.clear();attackID=stick=null;hit=press=false})
canvas.onpointerdown=e=>{if(stick)return;canvas.setPointerCapture(e.pointerId);stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}}
canvas.onpointermove=e=>{if(stick?.id!==e.pointerId)return;stick.dx=e.clientX-stick.x;stick.dy=e.clientY-stick.y}
canvas.onlostpointercapture=e=>{if(stick?.id===e.pointerId)stick=null}
$('#attack').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);hit=true;attackID=e.pointerId}
$('#attack').onlostpointercapture=e=>{if(attackID===e.pointerId)attackID=null}
$('#dodge').onpointerdown=()=>press=true
function pose(p){
 return sample({action:p.action,phase:p.action==='run'?p.step:p.action==='idle'?battle.tick%144/144:Math.min(1,p.age/duration[p.action]),heading:p.heading})
}
function ellipse(x,y,a,b,fill){
 ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()
}
// Ease off the hero near the nave walls, keeping attack targets on-screen.
function follow(pos,extent,half,limit){
 const a=Math.abs(pos),cap=Math.min(half*.32,Math.max(0,extent+half-limit+22))
 if(!cap)return pos
 const start=Math.max(0,extent-2*cap)
 return Math.sign(pos)*(a-(a>start?Math.min(cap,(a-start)**2/(4*cap)):0))
}
function paint(){
 const u=U,k=u/unit
 ctx.setTransform(D,0,0,D,0,0)
 const shake=matchMedia('(prefers-reduced-motion: reduce)').matches?0:fx.shake
 ctx.translate(Math.sin(201*wall)*shake,Math.cos(148*wall)*shake*.7)
 ctx.fillStyle='#100e1b';ctx.fillRect(0,0,W,H)
 const cx=follow(hero.x*unit,battle.bound*unit,W/(2*k),1200)/unit
 const cz=follow(hero.z*unit*depth,battle.bound*unit*depth,H/(2*k),848)/(unit*depth)
 floor(ctx,cx,cz,W,H,u)
 ctx.save();ctx.translate(W/2-cx*u,H/2-cz*u*depth)
 const units=[...fx.fallen,...battle.foes,...battle.players.filter(a=>!a.away)].sort((a,b)=>a.z-b.z)
 for(let a of units){
  let x=a.x*u,y=a.z*u*depth
  ellipse(x,y,u*.54,u*.16,'#0d0917a8')
  foretell(ctx,a,u)
 }
 fx.shadows(ctx,u)
 for(let a of units){
  let x=a.x*u,y=a.z*u*depth
  if(!a.kind){
   const mine=a.id===hero.id
   ctx.strokeStyle=!a.hp?'#ff5343':mine?'#91ffe2e0':'#ffc076b0';ctx.lineWidth=mine?2:1.4;ctx.beginPath();ctx.ellipse(x,y,u*.59,u*.59*depth,0,0,Math.PI*2);ctx.stroke()
   if(a.hp){
    drawWarden(ctx,pose(a),x,y,k)
    if(!mine){
     ctx.fillStyle='#170e17';ctx.fillRect(x-u*.37,y-u*1.94,u*.74,5)
     ctx.fillStyle='#f8b35a';ctx.fillRect(x-u*.37,y-u*1.94,u*.74*a.hp/a.maxHP,3)
    }
   }
  }else drawFoe(ctx,a,battle.tick,u,hero)
 }
 floor.motes(ctx,cx,cz,u,W,H,wall)
 fx.paint(ctx,u,wall)
 for(let f of battle.foes)foretell(ctx,f,u,true)
 ctx.restore()
 ctx.setTransform(D,0,0,D,0,0)
 let shade=ctx.createRadialGradient(W*.5,H*.5,0,W*.5,H*.5,Math.hypot(W,H)*.57)
 shade.addColorStop(.35,'#06061600');shade.addColorStop(.95,'#060616be');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H)
 if(party&&!done){
  // Keep numbered ally seals visible when a large melee obscures their feet.
  ctx.save();ctx.font='bold 11px system-ui';ctx.textAlign='center'
  let row=0
  for(const [i,a] of battle.players.entries()){
   if(a===hero)continue
   const x=Math.round(W*.05)+8,y=71+row++*20
   const ink=a.away?'#998e88':!a.hp?'#ff6759':'#ffcc84'
   ctx.fillStyle='#100d19c4';ctx.fillRect(x-8,y-8,63,16)
   ctx.fillStyle=ink;ctx.fillText(i+1,x,y+4)
   if(!a.hp||a.away)ctx.fillText(a.away?'이탈':'구출',x+30,y+4)
   else{ctx.fillStyle='#703333';ctx.fillRect(x+10,y-2,40,4);ctx.fillStyle=ink;ctx.fillRect(x+10,y-2,40*a.hp/a.maxHP,4)}
  }
  ctx.restore()
  ctx.save()
  for(const [i,a] of battle.players.entries()){
   if(a.away)continue
   let dx=(a.x-cx)*u,dy=(a.z-cz)*u*depth
   const ratio=Math.max(1,Math.abs(dx)/(W/2-26),Math.abs(dy)/(H/2-85))
   const x=W/2+dx/ratio,y=H/2+dy/ratio
   if(!a.hp||ratio>1){
    ctx.save();ctx.translate(x,y)
    ellipse(0,0,15,15,'#170f1eef')
    ctx.strokeStyle=a.hp?'#f4be75':'#ff6141';ctx.lineWidth=2
    ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.stroke()
    if(!a.hp){
     ctx.beginPath();ctx.arc(0,0,16,-Math.PI/2,Math.PI*2*(a.revive||0)/72-Math.PI/2);ctx.lineWidth=4;ctx.strokeStyle='#7fffea';ctx.stroke()
     ctx.fillStyle='#ffdf9d';ctx.fillRect(-8,-2,16,4);ctx.fillRect(-2,-8,4,16)
    }else{
     ctx.font='bold 12px system-ui';ctx.fillStyle='#ffdf9d';ctx.textAlign='center';ctx.fillText(i+1,0,4)
    }
    if(ratio>1){
     ctx.rotate(Math.atan2(dy,dx));ctx.fillStyle=a.hp?'#ffdf9d':'#ff6141'
     ctx.beginPath();ctx.moveTo(24,0);ctx.lineTo(18,-5);ctx.lineTo(18,5);ctx.fill()
    }
    ctx.restore()
   }
  }
  ctx.restore()
  $('#rescue').textContent=hero.hp?'':hero.revive?'구출 중':'동료의 구출을 기다리는 중'
 }else $('#rescue').textContent=''
 if(stick){
  let d=Math.max(1,Math.hypot(stick.dx,stick.dy)/44)
  ellipse(stick.x,stick.y,44,44,'#fff2d527');ellipse(stick.x+stick.dx/d,stick.y+stick.dy/d,17,17,'#fff2d586')
 }
 $('#hp').style.width=100*hero.hp/hero.maxHP+'%'
 $('#mana').style.width=hero.charge+'%'
 $('#label').textContent='잔당  '+battle.foes.length
 $('#dodge').style.opacity=hero.recover?.46:1
}
function menu(tab){
 for(let id of ['home','invited','room'])$('#'+id).hidden=tab!==id
 $('#rescue').textContent='';$('#gate').hidden=false;$('#exit').hidden=true;$('#over').hidden=true
}
function home(){
 party?.close();party=prev=next=null
 reset();active=false;menu('home')
 history.replaceState(null,'',location.pathname)
}
function finish(){
 done=true;acc=0;overAt=wall+.65
}
function results(){
 const guest=party&&!party.host
 $('#over').innerHTML='<div><h2>'+(battle.foes.length?'종이 멎었다':'회랑 확보')+'</h2>'+
  (guest?'<span>방장의 재도전 대기 중</span>':'<button id="again">다시 도전</button>')+
  '<button id="leave">성당 나가기</button></div>'
 $('#over').hidden=false;$('#leave').onclick=home
 if(!guest)$('#again').onclick=()=>party?party.start():reset()
}
function play(events){
 for(let a of events){fx.event(a);foley.play(a,hero)}
}
function stamp(){
 if(stampTick===battle.tick)return
 stampTick=battle.tick
 for(let a of battle.players)if(a.hp&&!a.away)fx.stamp(a,pose(a),wall)
}
function terminal(){return !battle.players.some(a=>a.hp&&!a.away)||!battle.foes.length}
function receive(b,fresh){
 if(fresh)openField()
 prev=fresh?null:next;next=b;arrival=performance.now()
 battle=b;hero=b.players.find(a=>a.id===party.uid)
 play(b.events)
 if(!done&&terminal())finish()
}
function connect(host,code){
 menu('room');$('#launch').hidden=!host;$('#launch').disabled=true
 $('#waiting').textContent='연결 중…';$('#number').value=code;$('#copy').textContent='초대 링크 복사'
 const url=new URL(location.pathname,location.origin);url.searchParams.set('room',code)
 $('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(url.href);$('#copy').textContent='복사 완료'}
  catch{$('#waiting').textContent='코드를 동료에게 알려줘';$('#copy').textContent=code}
 }
 if(!window.MultiplayerWSClient?.relayDefaultOn(true)){
  $('#waiting').textContent='현재 협동 연결을 사용할 수 없어';return
 }
 party=new Party(host,code,receive,reset)
 $('#launch').onclick=()=>party.start()
}
$('#exit').onclick=()=>{if(party?.closed||confirm('전투를 끝내고 나갈까?'))home()}
$('#solo').onclick=()=>reset()
$('#create').onclick=()=>connect(true,newCode())
$('#join').onclick=()=>{menu('invited');$('#code').focus()}
$('#enter').onclick=()=>{
 let code=$('#code').value.trim().toUpperCase()
 if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)){$('#hint').textContent='초대 코드 6자리를 확인해 줘';return}
 connect(false,code)
}
$('#code').onkeydown=e=>{if(e.key==='Enter')$('#enter').click()}
for(let b of document.querySelectorAll('.back'))b.onclick=home
function frame(now){
 let elapsed=Math.min(.075,(now-last)*.001);last=now;wall+=elapsed
 if(!active){
  if(!frame.drawn||frame.width!==W||frame.height!==H){
   floor(ctxWithScale(),0,-9,W,H,U);frame.drawn=true;frame.width=W;frame.height=H
  }
  requestAnimationFrame(frame);return
 }
 frame.drawn=false
 fx.tick(elapsed)
 if(party&&!party.host){
  if(!done&&!party.closed)party.drive(input(),now)
  battle=blend(prev,next,Math.max(0,(now-arrival)/50))
  hero=battle.players.find(a=>a.id===party.uid)
  stamp()
 }else if(!done&&(!party||party.connected)){
  acc+=elapsed*(fx.stop>0?.1:1)
  const pending=[]
  while(acc>=dt&&!done){
   acc-=dt
   const keys={[hero.id]:input()}
   for(let a of battle.players.slice(1)){
    a.away=!party.live.has(a.id)
    keys[a.id]=party.ctrl.take(a.id,now)
   }
   let events=step(battle,keys)
   play(events);pending.push(...events);stamp()
   if(terminal())finish()
  }
  party?.transmit(battle,pending,now,false)
 }else if(done&&party)party.transmit(battle,[],now,true)
 if(overAt&&wall>=overAt){overAt=0;results()}
 paint();requestAnimationFrame(frame)
}
function ctxWithScale(){ctx.setTransform(D,0,0,D,0,0);return ctx}
const invite=new URLSearchParams(location.search).get('room')
reset();active=false;menu(invite?'invited':'home')
if(invite)$('#code').value=invite.slice(0,6)
requestAnimationFrame(frame)
