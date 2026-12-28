import {createView} from './render.js?rev=rl10'
import {Race,pulseRadius,shieldTime} from './race.js?rev=rl10'
import {AudioRig} from './sound.js?rev=rl10'
import {path,district,districts,L,laps,point} from './course.js?rev=rl10'
const $=id=>document.getElementById(id)
function saved(key,value){
  try{
    if(value!==undefined)localStorage.setItem('rainline.'+key,value)
    return localStorage.getItem('rainline.'+key)
  }catch{return null}
}
const audio=new AudioRig(saved('mute')==='1')
let pro=saved('pro')==='1'
const recordKey=()=>pro?'bestPro':'best'
let best=Number(saved(recordKey()))||0
const music=new Audio()
music.preload='none'
music.volume=.42
music.loop=true
function soundtrack(){
  if(audio.muted||!['race','ready'].includes(mode)){music.pause();return}
  if(!music.src)music.src=new URL('./rainline.mp3',import.meta.url).href
  if(music.paused)music.play().catch(()=>{})
}
function difficulty(isPro){
  if(mode!=='title')return
  pro=isPro;saved('pro',Number(pro))
  best=Number(saved(recordKey()))||0
  screen('title')
}
$('normal').onclick=()=>difficulty(false)
$('pro').onclick=()=>difficulty(true)
$('quality').onclick=()=>{
  const u=new URL(location.href)
  u.searchParams.set('lowfx',view.info().low?'0':'1')
  location.replace(u.href)
}
const pad=n=>String(n).padStart(2,'0')
const time=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))+'.'+pad(Math.floor(t*100)%100)
let nextSeed=0,race=new Race(),mode='title',previous='race',countdown=0,t=0,then=0,acc=0
const keys=new Set(),fingers=new Map(),touchKeys=new Set()
const controls=document.querySelectorAll('[data-key]')
const gasButton=document.querySelector('[data-key=gas]')
let itemAction=null,gasLock=false,lastGasTap=-Infinity
const down=key=>keys.has(key)||touchKeys.has(key)
function updateTouch(){
  touchKeys.clear()
  if(gasLock)touchKeys.add('gas')
  for(const finger of fingers.values()){
    if(finger.key)touchKeys.add(finger.key)
    if(finger.slide)touchKeys.add('brake')
  }
  for(const el of controls)el.classList.toggle('pressed',touchKeys.has(el.dataset.key))
  if(gasButton.getAttribute('aria-pressed')!==String(gasLock)){
    gasButton.setAttribute('aria-pressed',String(gasLock))
    gasButton.textContent=gasLock?'고정':'가속'
  }
}
function clear(){
  itemAction=null;gasLock=false;lastGasTap=-Infinity
  keys.clear();fingers.clear()
  updateTouch()
}
function screen(next){
  mode=next
  $('normal').setAttribute('aria-pressed',String(!pro))
  $('pro').setAttribute('aria-pressed',String(pro))
  $('quality').hidden=mode!=='title'||!view.canMirror
  $('quality').textContent=view.info().low?'경량':'고화질'
  $('quality').setAttribute('aria-label',view.info().low?'고화질로 전환':'경량으로 전환')
  soundtrack()
  $('title').hidden=mode!=='title'
  $('hud').hidden=!['race','ready'].includes(mode)
  $('overlay').hidden=!['pause','finish'].includes(mode)
  $('pause').hidden=$('hud').hidden
  $('pb').textContent=best?'개인 최고  '+time(best):''
  $('resume').hidden=mode!=='pause'
  $('retry').className=mode==='finish'?'primary':''
  $('guide').hidden=mode!=='pause'
  $('results').hidden=mode!=='finish'
  if(mode==='pause')$('heading').textContent='일시 정지'
  if(mode==='finish'){
    nextSeed=race.seed+1
    const record=!best||race.time<best
    if(record){best=race.time;saved(recordKey(),best)}
    $('heading').textContent=race.rank===1?'우승!':race.rank+'위 완주'
    $('results').textContent='기록  '+time(race.time)+'  ·  '+(record?'신기록!':'최고  '+time(best))+'\n'+
      race.lapTimes.map((lap,i)=>(i+1)+' 랩  '+time(lap)).join('　')+'\n터보 '+race.turbos+'회　충돌 '+race.hits+'회'
  }
  if(mode==='pause'||mode==='finish'||mode==='title'){clear();audio.ctx?.suspend()}
  else audio.start()
}
function start(){
  race=new Race(pro,nextSeed);if(music.src)music.currentTime=0;countdown=3;acc=0;clear();screen('ready');audio.reset();hud();audio.cue('tick')
}
function pause(){
  if(mode==='pause'){screen(previous);then=performance.now()}
  else if(mode==='race'||mode==='ready'){previous=mode;screen('pause')}
}
function volume(){
  $('sound').classList.toggle('muted',audio.muted)
  $('sound').setAttribute('aria-label',audio.muted?'소리 켜기':'소리 끄기')
}
$('sound').onclick=()=>{audio.set(!audio.muted);soundtrack();saved('mute',Number(audio.muted));volume()}
$('start').onclick=$('retry').onclick=start
$('resume').onclick=$('pause').onclick=pause
$('home').onclick=()=>{race=new Race();screen('title')}
// Queue taps until a physics tick, including press and release between frames.
function requestItem(action){
  if(mode==='race'&&race.me.item&&!$(action).hidden&&!itemAction)itemAction=action
}
for(const action of ['item','shield']){
  $(action).onpointerdown=e=>{if(e.button===0){e.preventDefault();requestItem(action)}}
  $(action).onclick=e=>{if(!e.detail)requestItem(action)}
}
const codes={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',ArrowUp:'gas',KeyW:'gas',Space:'brake',ArrowDown:'brake',KeyS:'brake'}
window.addEventListener('keydown',e=>{
  const key=codes[e.code]
  if(key){e.preventDefault();keys.add(key)}
  if(e.repeat)return
  if(e.key==='Shift')requestItem('item')
  if(e.code==='KeyE')requestItem('shield')
  if(e.code==='KeyP'||e.code==='Escape')pause()
  if(e.code==='Enter'&&['title','finish'].includes(mode)){e.preventDefault();start()}
})
window.addEventListener('keyup',e=>keys.delete(codes[e.code]))
for(const el of controls){
  el.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault();el.setPointerCapture(e.pointerId)
    const key=el.dataset.key,finger={key,y:e.clientY}
    if(key==='left'||key==='right'){
      const pad=el.parentElement.getBoundingClientRect()
      finger.mid=pad.x+pad.width/2
      finger.neutral=pad.width*.09
    }else if(key==='gas'){
      if(gasLock){gasLock=false;lastGasTap=-Infinity}
      else finger.gasStart=e.timeStamp
    }
    fingers.set(e.pointerId,finger)
    updateTouch()
  }
  el.onpointermove=e=>{
    const finger=fingers.get(e.pointerId)
    if(finger?.mid===undefined)return
    // Keep the brake down through neutral and countersteer until lift-off.
    const dx=e.clientX-finger.mid
    const key=Math.abs(dx)<finger.neutral?null:dx<0?'left':'right'
    const slide=finger.slide||finger.y-e.clientY>=30
    if(finger.key===key&&!!finger.slide===slide)return
    finger.key=key;finger.slide=slide
    updateTouch()
  }
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
    const finger=fingers.get(e.pointerId)
    if(!finger)return
    if(e.type==='pointerup'&&finger.gasStart!==undefined&&e.timeStamp-finger.gasStart<240){
      gasLock=e.timeStamp-lastGasTap<350
      lastGasTap=gasLock?-Infinity:e.timeStamp
    }
    fingers.delete(e.pointerId)
    updateTouch()
  }
}
window.addEventListener('blur',clear)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&['ready','race'].includes(mode))pause()
  then=performance.now()
})
document.addEventListener('contextmenu',e=>e.preventDefault())
const map=$('map').getContext('2d'),route=new Path2D()
const xy=({x,z})=>[26+x*.67,146+z*.67]
path.forEach((p,i)=>{if(i%4===0)route.lineTo(...xy(p))})
route.closePath()
function hud(){
  const c=race.me
  $('time').textContent=time(race.time)
  $('rank').textContent=race.rank
  $('lap').textContent='LAP '+Math.min(laps,1+Math.floor(c.s/L))+' / '+laps
  $('district').textContent=districts[district(c.s)]
  $('speed').textContent=Math.round(c.v*3.6)
  $('item').hidden=!c.item
  const pulse=c.item==='pulse',locked=!!race.target(c)
  $('item').classList.toggle('pulse',pulse)
  $('item').classList.toggle('locked',locked)
  $('item').classList.toggle('link',race.canLink)
  const label=pulse?(locked?'발사':'펄스'):race.canLink?'연계!':'부스트'
  if($('itemName').textContent!==label)$('itemName').textContent=label
  $('flash').textContent=race.flashTime>0?race.flash:''
  $('count').textContent=countdown>0?Math.ceil(countdown):race.time<.66?'GO':''
  $('fill').style.width=((race.drift?race.charge:race.laneCharge)*100)+'%'
  $('fill').style.background=race.charge>=1?'#fd2020':race.charge>=.76?'#ff8b31':'#5ee6fe'
  const perfect=race.drift&&race.charge>=.76&&race.charge<1
  const incoming=race.pulses.find(p=>!p.target)
  const clear=incoming&&Math.abs(c.d-incoming.aim)>pulseRadius
  const canShield=!!(incoming&&c.item&&!c.shield)
  const ready=canShield&&incoming.left<=shieldTime
  audio.observe(race,locked,ready&&!clear)
  $('shield').hidden=!canShield
  $('shield').classList.toggle('ready',ready&&!clear)
  $('hud').classList.toggle('release',!!perfect&&!incoming)
  const flash=$('flash')
  flash.classList.toggle('link',race.canLink&&!incoming)
  flash.classList.toggle('warning',!!incoming)
  flash.classList.toggle('clear',!!clear)
  flash.classList.toggle('counter',!!c.shield||ready&&!clear)
  if(incoming){
    const hint=canShield?(ready?'지금 실드!':'실드 준비'):'옆으로!'
    flash.textContent=c.shield?'실드 전개':clear?'펄스 회피 중':'펄스 접근  ·  '+hint
    flash.style.setProperty('--left',100*incoming.left/incoming.duration+'%')
    flash.style.setProperty('--window',100*shieldTime/incoming.duration+'%')
  }else if(perfect)flash.textContent=race.lineBonus?'라인 보너스  ·  지금 놓기!':'지금 놓기!'
  else if(race.canLink)flash.textContent='지금 연계 부스트!'
  const drafting=down('gas')&&Math.max(c.draft,c.tow)>.25
  $('action').textContent=race.drift?(race.charge>=1?'과열':race.charge>=.76?'지금 놓기':'드리프트'):c.boost?'터보':race.laneCharge?'터보 충전':down('brake')?'브레이크':drafting?(c.tow>.25?'터보 견인':'슬립스트림'):''
  if(!incoming&&race.link&&c.item==='boost')$('action').textContent=race.canLink?'지금 연계':'연계 준비'
  map.clearRect(0,0,316,316)
  map.lineWidth=14;map.strokeStyle='#051126ac';map.stroke(route)
  map.lineWidth=6;map.strokeStyle='#eff8fba8';map.stroke(route)
  for(const car of race.cars.slice().reverse()){
    map.beginPath();map.arc(...xy(point(car.s)),car.id?6:11,0,Math.PI*2)
    map.fillStyle=car.id?'#ffb265':'#ff471c';map.fill()
    if(!car.id){map.lineWidth=4;map.strokeStyle='white';map.stroke()}
  }
}
let view
function frame(now){
  const dt=then?Math.max(0,(now-then)/1000):0
  then=now
  if(mode!=='pause'&&mode!=='finish'&&!document.hidden){
    t+=Math.min(.15,dt)
    if(mode==='ready'){
      const last=Math.ceil(countdown)
      countdown=Math.max(0,countdown-Math.min(.25,dt))
      if(!countdown){screen('race');audio.cue('go')}
      else if(last!==Math.ceil(countdown))audio.cue('tick')
    }else if(mode==='race'){
      acc+=Math.min(.15,dt)
      const input={steer:Number(down('right'))-Number(down('left')),gas:down('gas'),brake:down('brake'),use:itemAction==='item',shield:itemAction==='shield'}
      while(acc>=1/120){
        race.step(input,1/120)
        input.use=input.shield=false
        itemAction=null
        acc-=1/120
      }
      for(const event of race.events.splice(0)){
        const c=race.me
        const pan=event==='bump'?Math.sign(c.contact)*.6:event==='hit'?-Math.sign(c.heading)*.4:0
        audio.cue(event==='pickup'?c.item:event,pan)
      }
      if(race.me.finish)screen('finish')
    }
    if(mode!=='title'){hud();audio.update(race.me,t,mode==='race'&&down('gas'))}
    view.draw(race,t,mode==='title',dt)
  }
  requestAnimationFrame(frame)
}
try{
  view=createView($('world'))
  window.rainlineState=()=>structuredClone({mode,pro,seed:race.seed,countdown,best,muted:audio.muted,time:race.time,
    laneCharge:race.laneCharge,lineBonus:race.lineBonus,canLink:race.canLink,length:L,lapTimes:race.lapTimes,rank:race.rank,cars:race.cars,drift:race.drift,charge:race.charge,
    pulses:race.pulses,target:race.target(race.me)?.id??null,hits:race.hits,turbos:race.turbos,itemUses:race.itemUses,routes:race.routes,keys:[...keys,...touchKeys],render:view.info()})
  window.addEventListener('resize',()=>view.draw(race,t,mode==='title',0))
  volume();screen('title')
  frame(performance.now())
  $('app').hidden=false;$('loading').hidden=true
}catch(error){
  $('loading').textContent='WebGL 2를 사용할 수 없습니다. 브라우저의 그래픽 가속을 확인하세요.'
  console.error(error)
}
