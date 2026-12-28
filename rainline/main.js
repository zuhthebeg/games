import {createView} from './render.js'
import {Race} from './race.js'
import {AudioRig} from './sound.js'
import {path,district,districts,L,laps,point} from './course.js'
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
let race=new Race(),mode='title',previous='race',countdown=0,t=0,then=0,acc=0
const keys=new Set(),fingers=new Map()
const down=key=>keys.has(key)||[...fingers.values()].includes(key)
function clear(){
  keys.clear();fingers.clear()
  for(const el of document.querySelectorAll('.pressed'))el.classList.remove('pressed')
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
  if(mode==='pause'){
    $('heading').textContent='일시 정지';$('results').textContent='주황색 구간에서 브레이크를 놓으면 퍼펙트 터보'
  }
  if(mode==='finish'){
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
  race=new Race(pro);if(music.src)music.currentTime=0;countdown=3;acc=0;clear();screen('ready');audio.cue('tick')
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
const codes={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',ArrowUp:'gas',KeyW:'gas',Space:'brake',ArrowDown:'brake',KeyS:'brake'}
window.addEventListener('keydown',e=>{
  const key=codes[e.code]
  if(key){e.preventDefault();keys.add(key)}
  if(e.repeat)return
  if(e.code==='KeyP'||e.code==='Escape')pause()
  if(e.code==='Enter'&&['title','finish'].includes(mode)){e.preventDefault();start()}
})
window.addEventListener('keyup',e=>keys.delete(codes[e.code]))
for(const el of document.querySelectorAll('[data-key]')){
  el.onpointerdown=e=>{
    e.preventDefault();el.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,el.dataset.key);el.classList.add('pressed')
  }
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
    fingers.delete(e.pointerId)
    if(!down(el.dataset.key))el.classList.remove('pressed')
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
  $('flash').textContent=race.flashTime>0?race.flash:''
  $('count').textContent=countdown>0?Math.ceil(countdown):race.time<.66?'GO':''
  $('fill').style.width=(Math.max(race.charge,race.laneCharge)*100)+'%'
  $('fill').style.background=race.charge>=1?'#fd2020':race.charge>=.76?'#ff8b31':'#5ee6fe'
  const perfect=race.drift&&race.charge>=.76&&race.charge<1
  $('hud').classList.toggle('release',!!perfect)
  if(perfect)$('flash').textContent='지금 놓기!'
  $('action').textContent=race.drift?(race.charge>=1?'과열':race.charge>=.76?'지금 놓기':'드리프트'):c.boost?'터보':race.laneCharge?'터보 충전':down('brake')?'브레이크':''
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
      const input={steer:Number(down('right'))-Number(down('left')),gas:down('gas'),brake:down('brake')}
      while(acc>=1/120){race.step(input,1/120);acc-=1/120}
      for(const event of race.events.splice(0))audio.cue(event)
      if(race.me.finish)screen('finish')
    }
    if(mode!=='title'){hud();audio.update(race.me,t)}
    view.draw(race,t,mode==='title',dt)
  }
  requestAnimationFrame(frame)
}
try{
  view=createView($('world'))
  window.rainlineState=()=>structuredClone({mode,pro,countdown,best,muted:audio.muted,time:race.time,
    laneCharge:race.laneCharge,length:L,lapTimes:race.lapTimes,rank:race.rank,cars:race.cars,drift:race.drift,charge:race.charge,
    hits:race.hits,turbos:race.turbos,routes:race.routes,keys:[...keys,...fingers.values()],render:view.info()})
  window.addEventListener('resize',()=>view.draw(race,t,mode==='title',0))
  volume();screen('title')
  frame(performance.now())
  $('app').hidden=false;$('loading').hidden=true
}catch(error){
  $('loading').textContent='WebGL 2를 사용할 수 없습니다. 브라우저의 그래픽 가속을 확인하세요.'
  console.error(error)
}
