import {compass,reach} from './compass.mjs'
import {aidMask,channel,reach as aidReach} from './aid.mjs'
import {afterglass} from './afterglass.mjs'
import {instinct} from './instinct.mjs'
import {slot,ingress,shrine,wings,halo,beacon} from './lanterns.mjs'
import {epitaph,omen} from './epitaph.mjs'
import {density,Governor} from './budget.mjs'
import {Prism} from './prism.mjs'
import {honor,medals} from './honors.mjs'
import {moonlight,moonSign} from './moonlight.mjs'
import {dawn} from './daybreak.mjs'
import {release as drop4,scrape,backlash,seraph,sentence,tower,lastBell,sunrise} from './seraph.mjs'
import {mark,recall,retryCheckpoint} from './cairn.mjs'
import {roaming,lit} from './vigil.mjs'
import {release as drop3,cemetery,shrines,route,mist,lantern,danger} from './necropolis.mjs'
import {isIdol} from './martyr.mjs'
import {release as drop2,effigy,warning,tethers,life,rosette,title,doom,chapel,absolution} from './iconostasis.mjs'
import {progress,start,roomName} from './pilgrimage.mjs'
import {articulated,clearCels} from './cels.mjs'
import {hazard} from './smith.mjs'
import {release as drop1,foundry} from './foundry.mjs'
import {restCard,altar,waiting,icons,Offering,colors} from './votive.mjs'
import {sigil,bell,apparition,fracture} from './reliquary.mjs'
import {badge} from './seals.mjs'
import {Echo} from './echo.mjs'
import {Party,newCode,blend} from './party.mjs'
import {Foley} from './foley.mjs'
import {foretell,Shoulders} from './choir.mjs'
import {loadWarden,drawWarden,emerge,depth,unit} from './sprites.mjs'
import {entrance} from './portico.mjs'
import {strokes} from './tempera.mjs'
import {Strikes,aimQuake} from './burst.mjs'
import {player,world,dt,timing,cooldown} from './battle.mjs'
const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:false})
const foley=new Foley($('#sound'))
let paused=false,W,H,U,D,hero,battle,fx,stick,attackID,hit=false,last=0,acc=0,wall=0,done=false,held=new Set(),press=false,ring=false,dash=false
const governor=new Governor()
function size(){
 W=innerWidth;H=innerHeight;D=density(W,H,Math.min(devicePixelRatio,governor.cap));U=Math.max(37,Math.min(W/9.6,H/7.5,74))
 if(canvas.width!==Math.floor(W*D))canvas.width=W*D
 if(canvas.height!==Math.floor(H*D))canvas.height=H*D
}
// Keep the last frame behind the rest sheet on rotation. Changing a
// canvas dimension immediately discards its pixels, even while frozen.
size();addEventListener('resize',()=>{if(!paused)size()})
// Optional relay script must not prevent solo boot. A failed download
// can be retried without invalidating already decoded characters.
let client,arming
function relay(){
 if(window.MultiplayerWSClient)return Promise.resolve()
 if(!client)client=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='../lib/multiplayer.js'
  script.onload=()=>window.MultiplayerWSClient?resolve():reject()
  script.onerror=reject
  document.head.append(script)
 }).catch(err=>{client=null;throw err})
 return client
}
relay().catch(()=>{})
let [floor,blade,drawFoe]=await entrance
let wounded=-1,party,active=false,prev,next,arrival,overAt,stampTick=-1
let echo,prism,offering,choice=0,praying=false
let moon=false,maul=false,hammer,loading
const bladeIcon=$('#attack').innerHTML
function checkpoint(){
 medals()
 const save=recall(maul,moon)
 $('#resume').hidden=!save
 $('#resume').textContent=save?.run.stage===4?'종탑 계속':save?'묘지 계속 · '+lit(save.run)+'/3':''
 $('#solo').textContent=save?'처음부터':'홀로 출정'
 $('#solo').classList.toggle('primary',!save)
 delete $('#solo').dataset.label
 delete $('#resume').dataset.label
}
function mode(hard){
 moon=hard
 $('#moon').setAttribute('aria-pressed',String(hard))
 $('#pilgrim').setAttribute('aria-pressed',String(!hard))
 $('#gate').classList.toggle('moon',hard)
 checkpoint()
}
$('#moon').onclick=()=>mode(true)
$('#pilgrim').onclick=()=>mode(false)
function arm(value){
 maul=value;checkpoint()
 $('#sword').setAttribute('aria-pressed',String(!value))
 $('#maul').setAttribute('aria-pressed',String(value))
 $('#portrait img').src='assets/'+(value?'maul':'warden')+'-portrait.webp'
 try{localStorage.setItem('vesper.maul',+value)}catch{}
}
$('#sword').onclick=()=>arm(false)
$('#maul').onclick=()=>arm(true)
try{if(localStorage.getItem('vesper.maul')==='1')arm(true)}catch{}
// All co-op clients must be able to render both weapons, even on rejoin.
// Sword solo never fetches the additional sprite sheets.
async function prepare(button,go,coop=true){
 if(loading)return
 const label=button.dataset.label??=button.textContent
 if((hammer||!coop&&!maul)&&(!coop||window.MultiplayerWSClient)){
  button.textContent=label
  return go()
 }
 button.textContent='준비 중…'
 const controls=[...document.querySelectorAll('#gate button:not(:disabled),#gate input')]
 controls.forEach(b=>b.disabled=true)
 loading=true
 let timer
 try{
  const arms=arming??=loadWarden('maul').then(h=>hammer=h).catch(e=>{arming=null;throw e})
  await Promise.race([
   Promise.all([arms,coop&&relay()]),
   new Promise((_,reject)=>timer=setTimeout(reject,20000))
  ])
 }catch{
  button.textContent=label+' · 재시도'
  return
 }finally{
  clearTimeout(timer)
  controls.forEach(b=>b.disabled=false)
  loading=false
 }
 button.textContent=label;go()
}
let sunriseAt=null,guide=true
try{guide=!localStorage.getItem('vesper.drag')}catch{}
function learned(){
 if(!guide)return
 guide=false
 try{localStorage.setItem('vesper.drag','1')}catch{}
}
let shoulders
function openField(walking=false){
 if(paused)size()
 paused=false
 const exit=$('#exit')
 exit.classList.toggle('solo',!party)
 exit.textContent=party?'×':''
 exit.setAttribute('aria-label',party?'성당 나가기':'일시 정지')
 if(party)exit.removeAttribute('aria-keyshortcuts')
 else exit.setAttribute('aria-keyshortcuts','Escape')
 shoulders=new Shoulders()
 sunriseAt=null
 document.body.classList.remove('sunrise')
 clearCels()
 // Also runs on a remote checkpoint, retry or an early exit to title.
 ;[drop1,drop2,drop3,drop4].forEach((drop,i)=>{if(battle.run?.stage!==i+1)drop()})
 $('#brand').textContent=battle.moon?'혈월':'만 종'
 $('#brand').style.color=battle.moon?'#ff8b8a':''
 $('#attack').innerHTML=hero.maul?$('#maul svg').outerHTML:bladeIcon
 $('#attack').setAttribute('aria-label',hero.maul?'강타 J':'참격 J')
 choice=0;praying=false
 echo=new Echo()
 prism=new Prism()
 offering=new Offering()
 icons(hero)
 wounded=-1;fx=new Strikes(hero.id,!!party);done=false;active=true;acc=0;overAt=0;stampTick=-1
 $('#over').replaceChildren()
 $('#gate').hidden=$('#over').hidden=true;$('#exit').hidden=false;$('#notice').textContent=''
 // Only uninterrupted crossings carry continuous controls. A checkpoint
 // can enter those same rooms but must not inherit a dead player's input.
 if(!walking){held.clear();stick=attackID=null}
 hit=dash=ring=press=false
 if(battle.run?.stage&&battle.tick-battle.run.since<16){
  play([{key:'perfect',id:hero.id,x:hero.x,z:hero.z}])
 }
}
function reset(team=['self']){
 if(party?.host&&done&&!battle.players.some(a=>a.hp&&!a.away)){
  const checkpoint=retryCheckpoint(battle)
  if(checkpoint)return resume(checkpoint)
 }
 battle=world();battle.moon=party?party.moon:moon
 team.forEach((id,i)=>{
  const p=player(battle,id)
  p.x=(i-(team.length-1)/2)*1.25
  p.maul=party?party.mauls.has(id):maul
 })
 hero=battle.players[0];openField()
 start(battle)
 $('#over').hidden=true;held.clear();stick=attackID=null;hit=dash=ring=press=false
}
function input(){
 if(battle.run?.altar)return {stage:battle.run.stage,pick:choice}
 let x=(held.has('KeyD')||held.has('ArrowRight'))-(held.has('KeyA')||held.has('ArrowLeft'))
 let z=(held.has('KeyS')||held.has('ArrowDown'))-(held.has('KeyW')||held.has('ArrowUp'))
 // Limit the vector before per-axis input sanitization on both peers.
 // Otherwise an overshot stick snaps toward 45° while the knob does not.
 if(stick){
  const norm=Math.max(reach,Math.hypot(stick.dx,stick.dy))
  x=stick.dx/norm;z=stick.dy/norm
 }
 let out={x,z,attack:hit||attackID!=null||held.has('KeyJ'),dodge:press,toll:ring,rush:dash}
 press=dash=ring=hit=false;return out
}
addEventListener('keydown',e=>{
 if(!active||done||party?.closed||!praying||overAt||choice||hero.pick||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 const digit=/^(?:Digit|Numpad)([1-6])$/.exec(e.code)?.[1]
 if(digit)$('#altar [aria-keyshortcuts="'+digit+'"]')?.click()
})
addEventListener('keydown',e=>{
 if(!active||done||battle.run?.altar||party?.closed)return
 if(!party&&e.code==='Escape'){
  if(!e.repeat)paused?unpause():pause()
  return
 }
 if(paused)return
 if(e.code==='Space')e.preventDefault()
 // A key still down from a previous round must not latch on auto-repeat.
 if(e.repeat)return
 held.add(e.code)
 if(e.code==='KeyJ')hit=true
 if(e.code==='KeyL')dash=true
 if(e.code==='KeyK')ring=true
 if(e.code==='Space')press=true
})
addEventListener('keyup',e=>held.delete(e.code))
function releaseControls(){
 held.clear();attackID=stick=null;hit=dash=ring=press=false
}
// Never stop a shared clock or cover an altar, defeat or ending.
function pause(){
 if(party||paused||!active||done||praying||battle.run?.altar)return
 releaseControls()
 paused=true
 $('#over').innerHTML=restCard(battle,hero)
 $('#over').hidden=false
 $('#retire').onclick=home
 $('#continue').onclick=unpause
 $('#continue').focus({preventScroll:true})
}
function unpause(){
 if(!paused)return
 releaseControls()
 $('#over').hidden=true
 $('#over').replaceChildren()
 size()
 paused=false
}
function away(){releaseControls();pause()}
addEventListener('blur',away)
document.addEventListener('visibilitychange',()=>{if(document.hidden)away()})
canvas.onpointerdown=e=>{if(stick)return;canvas.setPointerCapture(e.pointerId);stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}}
canvas.onpointermove=e=>{if(stick?.id!==e.pointerId)return;stick.dx=e.clientX-stick.x;stick.dy=e.clientY-stick.y
 if(Math.hypot(stick.dx,stick.dy)>10)learned()
}
canvas.onlostpointercapture=e=>{if(stick?.id===e.pointerId)stick=null}
$('#attack').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);hit=true;attackID=e.pointerId}
$('#attack').onlostpointercapture=e=>{if(attackID===e.pointerId)attackID=null}
$('#dodge').onpointerdown=()=>press=true
$('#toll').onpointerdown=()=>ring=true
$('#rush').onpointerdown=()=>dash=true
function pose(p){
 const sample=p.maul?hammer:blade,duration=timing(p)
 if(p.action==='rush')return sample({action:'backhand',phase:p.age/duration.rush,heading:p.heading})
 if(p.action==='toll')return sample({action:'cleave',phase:p.age<26?p.age/100:.26+(p.age-26)*.74/22,heading:p.heading})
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
let resizePending=false
function paint(elapsed){
 if(resizePending){size();resizePending=false}
 const before=performance.now()
 const finale=battle.run?.stage===4
 const boss=battle.foes.find(f=>f.kind==='verena'||f.kind==='azrael')
 const altarView=battle.run?.stage===2,grave=battle.run?.stage===3
 const top=W>740?52:130
 // Hold the boss framing through the shattering, then ease back to exploration.
 const slide=altarView&&!boss?Math.max(0,Math.min(1,(battle.tick-battle.run.passage-38)/38)):0
 const framing=finale?1:altarView?1-slide*slide*(3-2*slide):0
 const u=U+(Math.min(W/10.2,(H-top)/(finale?9.65:8.9),65)-U)*framing,k=u/unit
 ctx.setTransform(D,0,0,D,0,0)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,shake=reduced?0:fx.shake
 ctx.translate(Math.sin(201*wall)*shake,Math.cos(148*wall)*shake*.7)
 ctx.fillStyle='#100e1b';ctx.fillRect(0,0,W,H)
 // Keep the saint's head below the health bar on a low screen.
 const shift=(top+(finale?6.4:5.53)*u-H/2)/(u*depth)+hero.z
 // Short landscape phones: leave one medallion between the party HUD
 // and our helmet. Keep the saint camera and portrait composition unchanged.
 const headroom=Math.max(0,81+2.06*u+21-H/2)*(1-framing)
 const cameraZ=hero.z-headroom/(u*depth)-framing*Math.max(0,Math.min(shift,(H*.5-2*u)/(u*depth)))
 const cameraX=hero.x-framing*Math.max(-.76,Math.min(.76,hero.x*.36))
 const cx=follow(cameraX*unit,battle.bound*unit,W/(2*k),1200)/unit
 const cz=follow(cameraZ*unit*depth,battle.bound*unit*depth,H/(2*k),848)/(unit*depth)
 if(grave)cemetery(ctx,cx,cz,W,H,u,wall)
 else floor(ctx,cx,cz,W,H,u)
 ctx.save();ctx.translate(W/2-cx*u,H/2-cz*u*depth)
 if(finale)tower(ctx,battle,u)
 if(altarView)chapel(ctx,battle,u)
 if(battle.run?.stage===1)foundry(ctx,battle,u,false,reduced)
 ingress(ctx,battle,u,reduced)
 if(grave||altarView&&!boss)shrines(ctx,battle,u)
 if(hero.hp&&hero.maul&&hero.action==='cleave')aimQuake(ctx,hero,u)
 if(grave)epitaph(ctx,battle,u,false,reduced)
 if(finale)backlash(ctx,battle,u,false,reduced)
 moonlight(ctx,battle,u,false,reduced)
 const helping=a=>party?.host?aidMask(battle,a):a.aid
 if(party&&!done&&!praying)for(const a of battle.players){
  // Offscreen bodies keep their compass and raid bar, not the floor art.
  if(a.away||a.hp||Math.abs(a.x-cx)*u>W/2+aidReach*u+6||
   Math.abs(a.z-cz)*u*depth>H/2+aidReach*u*depth+6)continue
  shrine(ctx,battle,a,u,helping(a),reduced)
 }
 const units=[...fx.fallen,...battle.foes,...battle.players.filter(a=>!a.away||battle.pause&&a.hp)].sort((a,b)=>a.z-b.z)
 for(let a of units){
  let x=a.x*u,y=a.z*u*depth
  ellipse(x,y,u*.54,u*.16,'#0d0917a8')
  if(!a.kind&&a.action==='toll')bell(ctx,a,u,a===hero)
  if(a.kind==='wisp')danger(ctx,a,u)
  else if(a.kind==='cantor')sigil(ctx,a,u)
  else if(a.kind==='smith')hazard(ctx,a,u)
  else if(a.kind==='azrael')sentence(ctx,a,u,false,battle.moon,reduced)
  else if(isIdol(a))warning(ctx,a,u,false,battle.moon)
  else foretell(ctx,a,u)
 }
 for(const w of fx.waves)if(w.key==='peal')fracture(ctx,w,u)
 if(fx.glory)absolution(ctx,fx.glory,u,reduced)
 if(finale)scrape(ctx,battle,u,reduced)
 fx.shadows(ctx,u)
 if(fx.glint){
  const sample=(hero.maul?hammer:blade)({action:'idle',phase:0,heading:fx.glint.a})
  afterglass(ctx,fx.glint,sample,u,reduced)
 }
 for(let a of units){
  let x=a.x*u,y=a.z*u*depth
  if(!a.kind){
   const mine=a.id===hero.id
   if(!a.hp)continue
   if(a.grace)wings(ctx,a,u,reduced)
   ctx.strokeStyle=mine?'#91ffe2e0':colors[battle.players.indexOf(a)];ctx.lineWidth=mine?2:1.4;ctx.beginPath();ctx.ellipse(x,y,u*.59,u*.59*depth,0,0,Math.PI*2);ctx.stroke()
   if(!mine&&a.z>=hero.z&&a.z-hero.z<2.6&&Math.abs(a.x-hero.x)<.85)ctx.globalAlpha=.5
   if(a.away)ctx.globalAlpha=.64
   drawWarden(ctx,pose(fx.pose(a)),x,y,k)
   ctx.globalAlpha=1
   if(a.grace)halo(ctx,a,u)
  }else{
   // Cull only body art. A cantor outside the camera can still lay a
   // lethal circle at the hero's feet, so both warning passes stay live.
   const margin=a.kind==='smith'?4.5:3.5
   if(!isIdol(a)&&(Math.abs(x-cx*u)>W/2+margin*u+14||
      Math.abs(y-cz*u*depth)>H/2+(margin+(a.lift||0))*u+14))continue
   ctx.save()
   if(a.lift){
    const h=a.lift*u
    ctx.translate(x,y-h)
    // The feet separate from their shadow, leaving a pair of tapering sparks.
    ctx.save()
    ctx.globalAlpha=Math.min(1,a.lift)*.74
    for(const side of [-1,1]){
     const offset=(.32+.064*Math.sin(a.id))*u*side
     const stream=ctx.createLinearGradient(0,0,0,h)
     stream.addColorStop(0,'#ffeda6');stream.addColorStop(1,'#ff620700')
     ctx.fillStyle=stream;ctx.beginPath()
     ctx.moveTo(offset,-u*.2);ctx.lineTo(offset+.06*u*side,0);ctx.lineTo(offset*1.2,h);ctx.fill()
    }
    ctx.restore()
    ctx.translate(0,-.67*u)
    ctx.rotate((a.id%2?1:-1)*a.lift*.46)
    ctx.translate(-x,-y+.67*u)
   }
   // Only the articulated armor reacts. Never nudge the authority's
   // footprint, collision radius, shadow, prediction target or cast decal.
   const impact=a===boss&&battle.run.unison?.hit
   const age=impact?battle.tick-impact:24
   const snap=!reduced&&age<24&&a.phase==='rest'?Math.sin(age*.24)*Math.max(0,1-age/24)**2*1.6:0
   const model=snap?{...a,snap}:a
   ;(a.kind==='azrael'?seraph:isIdol(a)?effigy:a.kind==='wisp'?lantern:a.kind==='cantor'||a.kind==='smith'?articulated:drawFoe)(ctx,model,battle.tick,u,hero,battle.moon,reduced,battle.run?.wings,a.kind==='thrall'?shoulders.lean(a,hero,battle.tick,reduced):0)
   ctx.restore()
   if(!finale&&a===boss&&!boss.open)tethers(ctx,battle,u)
  }
 }
 if(grave)mist(ctx,u,wall)
 else floor.motes(ctx,cx,cz,u,W,H,wall)
 for(const a of battle.players)if(a.action==='toll'&&!a.away)apparition(ctx,a,u,a===hero)
 fx.paint(ctx,u,wall)
 prism.paint(ctx,battle,hero,u,elapsed,reduced)
 if(boss){
  // Keep a ghost of allies behind the giant, even through stacked armor.
  for(const a of battle.players){
   if(a===hero||!a.hp||a.away||a.z>=boss.z||boss.z-a.z>7.2||Math.abs(a.x-boss.x)>3.76)continue
   ctx.save();ctx.globalAlpha=.73
   drawWarden(ctx,pose(a),a.x*u,a.z*u*depth,k)
   ctx.restore()
  }
  rosette(ctx,battle,boss,u,reduced)
 }
 // Re-establish the local silhouette after stacked body art and flashes,
 // but below every warning edge, countdown and health marker.
 if(hero.hp&&(battle.run?.site||battle.run?.eclipse||units.some(a=>a!==hero&&a.z>=hero.z-.45&&a.z-hero.z<2.84&&Math.abs(a.x-hero.x)<1.08))){
  emerge(ctx,pose(fx.pose(hero)),hero.x*u,hero.z*u*depth,k)
 }
 strokes(ctx,fx.marks,u,reduced)
 if(battle.run?.stage===1)foundry(ctx,battle,u,true,reduced)
 if(grave)epitaph(ctx,battle,u,true,reduced)
 moonlight(ctx,battle,u,true,reduced)
 for(let f of battle.foes)(f.kind==='azrael'?sentence:isIdol(f)?warning:f.kind==='wisp'?danger:f.kind==='cantor'?sigil:f.kind==='smith'?hazard:foretell)(ctx,f,u,true,battle.moon,reduced)
 if(finale)backlash(ctx,battle,u,true,reduced)
 const beat=!done&&(!party||party.host||party.online&&before-arrival<300)&&instinct(battle,hero,party&&!party.host?echo.lead:0)
 const cue=beat?.cue||''
 if(paint.cue!==cue){
  paint.cue=cue
  if(cue)$('#dodge').dataset.beat=cue
  else delete $('#dodge').dataset.beat
 }
 if(boss)life(ctx,battle,u)
 doom(ctx,hero,u,beat)
 // Keep personal marks over party bars even during a shoulder stack.
 const signal=grave||battle.run?.eclipse?ctx.getTransform():null
 ctx.restore()
 ctx.setTransform(D,0,0,D,0,0)
 let shade=ctx.createRadialGradient(W*.5,H*.5,0,W*.5,H*.5,Math.hypot(W,H)*.57)
 shade.addColorStop(.35,'#06061600');shade.addColorStop(.95,wall-wounded<.23?'rgba(185,12,30,'+(.6*(1-(wall-wounded)/.23))+')':hero.hp<hero.maxHP*.23?'#80122180':'#060616be');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H)
 // Point to distant holdouts without filling the edges during a swarm.
 if(!done&&(battle.foes.length<=4||grave)){
  let targets=battle.foes
  if(targets.length>4){
   // Peers may have triggered a distant tomb. Only mark the nearest threat
   // when nothing from that wave can be seen on this player's viewport.
   const range=f=>Math.max(Math.abs(f.x-cx)*u/(W/2-22),Math.abs((f.z-cz)*depth-.81)*u/(H/2-65))
   targets=targets.some(f=>range(f)<=1)?[]:[targets.reduce((a,b)=>range(a)<range(b)?a:b)]
  }
  for(const f of targets){
   const dx=(f.x-cx)*u,dy=((f.z-cz)*depth-.81)*u
   const k=Math.max(Math.abs(dx)/(W/2-22),Math.abs(dy)/(H/2-65))
   if(k<=1)continue
   ctx.save()
   ctx.translate(W/2+dx/k,H/2+dy/k)
   ctx.rotate(Math.atan2(dy,dx))
   ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-6,-8);ctx.lineTo(-2,0);ctx.lineTo(-6,8);ctx.closePath()
   ctx.strokeStyle='#290c18';ctx.lineWidth=4;ctx.stroke()
   ctx.fillStyle='#ff6645';ctx.fill()
   ctx.restore()
  }
 }
 if(!done)route(ctx,battle,cx,cz,u,W,H,hero)
 if(party&&!done&&!praying){
  // Keep numbered ally seals visible when a large melee obscures their feet.
  ctx.save();ctx.font='bold 11px system-ui';ctx.textAlign='center'
  let row=0
  for(const [i,a] of battle.players.entries()){
   if(a===hero)continue
   const x=Math.round(W*.05)+8,y=(boss&&W<=740?137:a.relics?.length?103:71)+row++*20
   const ink=a.away?'#998e88':!a.hp?'#ff6759':colors[i]
   ctx.fillStyle='#100d19c4';ctx.fillRect(x-8,y-8,63,16)
   ctx.fillStyle=ink;ctx.fillText(i+1,x,y+4)
   if(!a.hp||a.away){
    if(!a.away){
     ctx.fillStyle=helping(a)?'#77ffdf':'#ffd381'
     ctx.fillRect(x+10,y+6,40*(a.revive||0)/channel,2)
    }
    ctx.fillText(a.away?(battle.pause&&a.hp?'대기':'이탈'):helping(a)?'구출 중':'구출',x+30,y+4)
   }
   else{ctx.fillStyle='#703333';ctx.fillRect(x+10,y-2,40,4);ctx.fillStyle=ink;ctx.fillRect(x+10,y-2,40*a.hp/a.maxHP,4)}
  }
  ctx.restore()
  ctx.save()
  const spots=hero.hp?[{x:W/2+(hero.x-cx)*u,y:H/2+(hero.z-cz)*u*depth}]:[]
  const occupied=hero.hp?[{x:W/2+(hero.x-cx)*u,y:Math.max(17,H/2+(hero.z-cz)*u*depth-u*1.98),r:10}]:[]
  const topInset=boss&&W<=740?143:85,listEnd=(boss&&W<=740?137:hero.relics?.length?103:71)+row*20+11
  if(hero.hp){
   const {x,y}=spots[0]
   // Reserve the local head and the moon/tomb medallion above it.
   for(let j=1;j<1.92;j+=.22)occupied.push({x,y:y-u*j,r:.36*u})
   if(signal)for(let j=-15;j<=15;j+=15)occupied.push({x,y:y-u*2.06-21+j,r:17})
   if(beat)for(let j=-.58;j<=.6;j+=.29)occupied.push({x,y:y+j*u,r:.85*u})
  }
  if(boss){
   const x=W/2+(boss.x-cx)*u,y=H/2+((boss.z-cz)*depth-1.9)*u
   // Reserve the face as well as the lock. If only the jewel is
   // reserved, the collision solver slides the bar onto the eyes.
   for(let dy=-1.91*u;dy<=.72*u;dy+=15)occupied.push({x,y:y+dy,r:u*.68})
  }
  for(const [i,a] of battle.players.entries()){
   if(a.away||!a.hp)continue
   const dx=(a.x-cx)*u,dy=(a.z-cz)*u*depth
   // Classify by the actual sprite, not the padded arrow inset. On a
   // landscape boss camera the keeper's feet sit inside that inset.
   const visible=Math.abs(dx)<W/2-16&&dy>16-H/2&&dy<H/2-5
   if(visible){
    const x=W/2+dx,y=H/2+dy
    const near=a!==hero&&Math.abs(a.x-hero.x)*u<40&&Math.abs(a.z-hero.z)*u*depth<20
    // Put the ally number on the outside of the pair when shoulder
    // to shoulder. Leave the local chevron and warning badge clear.
    const side=near&&(Math.abs(a.x-hero.x)*u<5?i%2===0:a.x>hero.x)?1:-1
    const top=Math.max(17,y-u*1.98)
    const bar=a===hero?{x,y:top}:badge(occupied,x+(near?side*13:0),top,side,W,H)
    ctx.save()
    if(Math.abs(bar.x-x)>17||bar.y<top-6){
     ctx.strokeStyle=colors[i];ctx.globalAlpha=.72;ctx.lineWidth=1
     ctx.beginPath();ctx.moveTo(bar.x,bar.y-2);ctx.lineTo(x+side*7,top+6);ctx.stroke()
     ctx.globalAlpha=1
    }
    ctx.translate(bar.x,bar.y)
    if(a===hero){
     ctx.fillStyle='#96fff1';ctx.strokeStyle='#112633';ctx.lineWidth=2
     ctx.beginPath();ctx.moveTo(-7,-9);ctx.lineTo(7,-9);ctx.lineTo(0,0);ctx.closePath();ctx.stroke();ctx.fill()
    }else{
     ctx.fillStyle='#170e17';ctx.fillRect(-20,-6,40,7)
     ctx.fillStyle=colors[i];ctx.fillRect(-18,-4,36*a.hp/a.maxHP,3)
     if(a.ward){ctx.fillStyle='#ffe398';ctx.fillRect(-18,-6,36*a.ward/a.maxHP,2)}
     ellipse(side*19,-3,8,8,'#100e1b')
     ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillStyle=colors[i];ctx.fillText(i+1,side*19,1)
    }
    ctx.restore()
   }else{
    const pin=slot(spots,dx,dy,W,H,topInset,listEnd)
    ctx.save();ctx.translate(pin.x,pin.y)
    ellipse(0,0,15,15,'#170f1eef')
    ctx.strokeStyle=colors[i];ctx.lineWidth=2
    ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.stroke()
    ctx.font='bold 12px system-ui';ctx.fillStyle='#ffdf9d';ctx.textAlign='center';ctx.fillText(i+1,0,4)
    ctx.rotate(pin.angle);ctx.fillStyle=colors[i]
    ctx.beginPath();ctx.moveTo(25,0);ctx.lineTo(18,-5);ctx.lineTo(18,5);ctx.closePath();ctx.strokeStyle='#160e23';ctx.lineWidth=3;ctx.stroke();ctx.fill()
    ctx.restore()
   }
  }
  for(const [i,a] of battle.players.entries())if(!a.away&&!a.hp){
   beacon(ctx,W,H,spots,(a.x-cx)*u,(a.z-cz)*u*depth,topInset,listEnd,a,i,helping(a))
  }
  ctx.restore()
  const hint=battle.pause?'전투 정지 · 재접속 대기 '+battle.pause+'초':hero.hp?'':helping(hero)?'구출 중':hero.revive?'구출 중단':'동료의 구출을 기다리는 중'
  if($('#rescue').textContent!==hint)$('#rescue').textContent=hint
 }else $('#rescue').textContent=''
 if(paint.paused!==!!battle.pause){
  paint.paused=!!battle.pause;$('#rescue').classList.toggle('paused',paint.paused)
 }
 if(signal){
  ctx.save();ctx.setTransform(signal)
  if(grave)omen(ctx,battle,hero,u)
  moonSign(ctx,battle,hero,u)
  ctx.restore()
 }
 if(stick)compass(ctx,stick.x,stick.y,stick.dx,stick.dy)
 else if(guide&&battle.tick<168&&!battle.run?.stage&&!done&&!praying&&!beat&&hero.hp&&
   matchMedia('(pointer:coarse)').matches&&!held.size){
  const t=battle.tick/168
  const r=reduced?24:8+24*Math.sin(t*2*Math.PI)**2
  compass(ctx,Math.min(100,W*.22),H-Math.min(96,H*.25),r*.6,-r*.8,Math.min(.8,(1-t)*5))
 }
 if(sunriseAt){
  const x=W/2+(sunriseAt.x-cx)*u,y=H/2+((sunriseAt.z-cz)*depth-2)*u
  lastBell(ctx,W,H,x,y,Math.min(sunrise,wall-sunriseAt.start),battle.moon,reduced)
 }
 if(boss)title(ctx,boss,W,H,battle,hero)
 // Show the current stroke even during prediction; only the authority
 // knows how much of the between-strokes link remains after a release.
 const sync=battle.sync?.[battle.players.indexOf(hero)]
 const link=sync?sync[3]:hero.link,chain=sync?sync[4]:hero.chain
 const bar=(!hero.hp||done||praying||hero.action==='toll')?0:
  hero.action==='cleave'?3:hero.action==='backhand'||hero.action==='rush'?2:
  hero.action==='slash'?1:link&&chain<2?chain+1:0
 if(paint.bar!==bar){
  paint.bar=bar
  $('#attack').dataset.stroke=bar
 }
 const ward=hero.ward?String(hero.ward):''
 if($('#ward').textContent!==ward)$('#ward').textContent=ward
 $('#hp').style.width=100*hero.hp/hero.maxHP+'%'
 $('#rush').disabled=!!hero.cool||!hero.hp
 $('#rush').style.setProperty('--fill',(1-hero.cool/cooldown(hero))*360+'deg')
 $('#toll').disabled=hero.charge<100||!hero.hp
 $('#toll').style.setProperty('--fill',hero.charge*3.6+'deg')
 $('#mana').style.width=hero.charge+'%'
 const label=grave?'묘지 '+lit(battle.run)+'/3'+(battle.foes.length?' · 잔당 '+battle.foes.length:''):finale?'종탑 심부':altarView?'순교자의 제단':roomName(battle)+' · 잔당 '+battle.foes.length
 if($('#label').textContent!==label)$('#label').textContent=label
 const glass=battle.run?.glass?'◆ '+battle.run.glass:''
 if($('#glass').textContent!==glass)$('#glass').textContent=glass
 offering.draw(ctx,elapsed,W,H,u,cx,cz,depth,reduced)
 $('#dodge').style.opacity=hero.recover?.46:1
 if(paint.down!==!hero.hp){paint.down=!hero.hp;$('#keys').classList.toggle('down',paint.down)}
 if(!done&&!praying&&governor.sample(performance.now()-before,D))resizePending=true
}
function menu(tab){
 $('#gate').classList.remove('editing')
 $('#gate').scrollTop=0
 if(tab==='home')checkpoint()
 $('#arms').hidden=tab==='room'
 for(let id of ['home','invited','room'])$('#'+id).hidden=tab!==id
 $('#rescue').textContent='';$('#gate').hidden=false;$('#exit').hidden=true;$('#over').hidden=true
}
function home(){
 party?.close();party=prev=next=null
 reset();active=false;menu('home')
 history.replaceState(null,'',location.pathname)
}
function finish(){
 done=true;acc=0
 if(battle.run?.stage===4&&!battle.foes.length&&battle.players.some(p=>p.hp&&!p.away)){
  const origin=fx.glory||hero
  // Commit the seal on confirmed victory, before a fast rematch can interrupt the reveal.
  sunriseAt={x:origin.x,z:origin.z,start:wall,first:honor(hero.maul,battle.moon)}
  document.body.classList.add('sunrise')
  stick=attackID=null
  overAt=wall+sunrise
 }else overAt=wall+(battle.run?.stage===2&&!battle.foes.length?1.14:.65)
}
const brokenBell=`<svg aria-hidden="true" viewBox="-90 -47 180 102" fill="#311828" stroke="#ffb064" stroke-width="1.6" stroke-linejoin="round">
 <path d="M-86 10H-43M86 10H43M-76 15H-54M76 15H54M0 -43V-29M-6 -37H6" fill="none"/>
 <path d="M-4 -29C-31 -24 -14 0 -36 13L-37 22L-9 18L-3 5L-14 7L-5 -6L-10 -8Z"/>
 <path d="M2 -29C32 -23 13 0 35 18L34 25L-3 20L7 -1L-5 2L5 -11L-2 -12Z"/>
 <path d="M-25 14L-12 12M6 14L28 18M-16 -19L-6 -21M5 -21L15 -18" stroke-width="3"/>
 <path d="M-8 25L1 28L3 36L-5 42L-12 37Z" fill="#ab2930"/>
 <path d="M-31 -12L-40 -28L-34 -10ZM33 -9L41 -18L34 -5ZM-19 29L-26 39L-23 29ZM13 29L21 35L19 30Z" fill="#fc6336" stroke="none"/>
</svg>`
function results(){
 if(battle.run?.altar){
  altar(battle,hero,i=>{
   if(choice)return
   choice=i;foley.play({key:'chant',x:hero.x,z:hero.z},hero)
  })
  $('#leave').onclick=home
  return
 }
 const guest=party&&!party.host
 const lost=!battle.players.some(a=>a.hp&&!a.away)
 const retry=lost&&battle.run?.stage>=3&&(party||retryCheckpoint(battle))
 const again=retry?(battle.run.stage===4?'종탑에서 재도전':'묘지에서 재도전'):'다시 도전'
 if(!lost&&battle.run?.stage===4){
  const first=sunriseAt.first
  dawn($('#over'),guest,battle.moon,first,battle.players)
  foley.play({key:'vespers',x:hero.x,z:hero.z},hero)
 }else $('#over').innerHTML='<div id="requiem">'+(lost?brokenBell:'')+'<h2>'+(lost?'종이 멎었다':roomName(battle)+' 확보')+'</h2>'+
  (guest?'<span>방장의 재도전 대기 중</span>':'<button id="again">'+again+'</button>')+
  '<button id="leave">성당 나가기</button></div>'
 $('#over').hidden=false;$('#leave').onclick=home
 if(!guest)$('#again').onclick=()=>party?party.start():retry?resume(retry):reset()
}
function play(events){
 for(let a of events){
  if(a.key==='hurt'&&a.id===hero.id)wounded=wall
  prism.event(a);offering.event(a);fx.event(a,hero)
  if(a.id!==hero.id||!echo.confirmed(a,performance.now()))foley.play(a,hero)
 }
}
function stampPose(a){
 const actor=fx.pose(a)
 fx.stamp(actor,pose(actor),wall)
}
function stamp(){
 if(stampTick===battle.tick)return
 stampTick=battle.tick
 for(let a of battle.players)if(a.hp&&!a.away)stampPose(a)
}
function checkRoom(){
 if(battle.pause)return
 if(battle.run?.altar){
  if(!praying){praying=true;overAt=wall+.78}
 }else if(!done&&(!battle.players.some(a=>a.hp&&!a.away)||!battle.foes.length&&!roaming(battle)))finish()
}
function receive(b,fresh){
 const crossing=!fresh&&next?.run?.stage>=2&&b.run?.stage===next.run.stage+1
 fresh=fresh||next?.run?.stage!==b.run?.stage
 prev=fresh?null:next;next=b;arrival=performance.now()
 battle=b;hero=b.players.find(a=>a.id===party.uid)
 if(fresh)openField(crossing)
 play(b.events)
 checkRoom()
}
// Same order, colour and weapon as the host's next start(). Do not
// rebuild badges on every heartbeat or render identifiers from the wire.
function company(weapons=[],seat=-1){
 const row=$('#company'),key=weapons.join('')+':'+seat
 if(row.dataset.order===key)return
 row.dataset.order=key
 row.hidden=!weapons.length
 $('#copy').disabled=row.hidden
 row.replaceChildren()
 if(row.hidden)return
 for(let i=0;i<4;i++){
  const banner=document.createElement('div')
  banner.setAttribute('role','listitem')
  if(i<weapons.length){
   const arm=weapons[i]?'maul':'sword'
   banner.style.setProperty('--thread',colors[i])
   banner.setAttribute('aria-label',(i===seat?'나 · ':'')+(i?'동료 '+(i+1):'방장')+' · '+(weapons[i]?'향로추':'성흔검'))
   banner.append($('#'+arm+' svg').cloneNode(true))
   banner.dataset.seat=i+1
   if(i===seat)banner.setAttribute('aria-current','true')
  }else banner.setAttribute('aria-label','빈자리')
  row.append(banner)
 }
}
function connect(host,code){
 company()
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
 party=new Party(host,code,receive,reset,maul,moon,company)
 $('#launch').onclick=()=>party.start()
}
$('#exit').onclick=()=>{if(!party)return pause();if(party.closed||confirm('전투를 끝내고 나갈까?'))home()}
function resume(save){
 if(!save)return checkpoint()
 battle=save;hero=save.players[0]
 held.clear();stick=attackID=null;openField()
}
$('#resume').onclick=e=>prepare(e.currentTarget,()=>resume(recall(maul,moon)),false)
$('#solo').onclick=e=>prepare(e.currentTarget,()=>reset(),false)
$('#create').onclick=e=>prepare(e.currentTarget,()=>connect(true,newCode()))
const field=$('#code'),hint=$('#hint').textContent
function feedback(invalid=false){
 field.setAttribute('aria-invalid',String(invalid))
 $('#hint').textContent=invalid?'초대 코드 6자리를 확인해 줘':hint
}
function roomCode(input){
 const code=input.trim().replace(/[ -]/g,'').toUpperCase()
 return /^[A-HJ-NP-Z2-9]{6}$/.test(code)?code:''
}
$('#join').onclick=()=>{menu('invited');feedback();field.focus();field.select()}
field.onfocus=()=>$('#gate').classList.add('editing')
field.oninput=()=>feedback()
field.onpaste=e=>{
 if(!e.clipboardData)return
 e.preventDefault()
 let input=e.clipboardData.getData('text/plain').trim()
 if(/^https?:/i.test(input)){
  try{
   const link=new URL(input)
   input=link.origin===location.origin&&link.pathname===location.pathname?link.searchParams.get('room')||'':''
  }catch{input=''}
 }
 field.value=roomCode(input)
 feedback(!field.value)
}
$('#enter').onclick=()=>{
 const code=roomCode(field.value)
 if(!code){feedback(true);return}
 field.value=code;field.blur()
 prepare($('#enter'),()=>connect(false,code))
}
field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#enter').click()}
for(let b of document.querySelectorAll('.back'))b.onclick=home
// A terminal relay notice is not a reconnect. Do not leave a frozen
// touchscreen, a votable altar or a promise of another round behind it.
// A confirmed win still plays all the way to the illustrated ending.
function disband(){
 const over=$('#over')
 if(over.querySelector('#dismissed'))return
 if(done&&!over.hidden){
  const target=over.querySelector('span,#again')
  if(target){
   const message=document.createElement('span')
   message.id='dismissed'
   message.textContent=$('#notice').textContent
   target.replaceWith(message)
   return
  }
 }
 praying=false;overAt=0
 over.innerHTML='<div id="dismissed"><h2>일행 해산</h2><button id="leave">성당 나가기</button></div>'
 $('#leave').onclick=home
 over.hidden=false
}
function frame(now){
 let elapsed=Math.min(.075,(now-last)*.001);last=now
 if(active&&!party&&!paused&&document.hidden)pause()
 if(paused){requestAnimationFrame(frame);return}
 wall+=elapsed
 if(!active){
  if(!frame.drawn||frame.width!==W||frame.height!==H){
   floor(ctxWithScale(),0,-9,W,H,U);frame.drawn=true;frame.width=W;frame.height=H
  }
  requestAnimationFrame(frame);return
 }
 frame.drawn=false
 if(party?.closed&&(!done||!overAt)){
  disband()
  requestAnimationFrame(frame);return
 }
 // The opaque final illustration has its own animation. Retain the live
 // relay heartbeat and rematch listener, not a second hidden render loop.
 if(done&&sunriseAt&&!overAt){
  if(party?.host)party.transmit(battle,[],now,true)
  requestAnimationFrame(frame);return
 }
 fx.tick(elapsed)
 if(party&&!party.host){
  const keys=input(),driving=!done&&party.online
  const n=driving?party.drive(keys,now):undefined
  battle=blend(prev,next,Math.max(0,(now-arrival)/50))
  hero=battle.players.find(a=>a.id===party.uid)
  if(driving){
   hero=echo.draw(next,party.uid,keys,n,now,arrival,e=>foley.play(e,e))
   battle={...battle,players:battle.players.map(a=>a.id===party.uid?hero:a)}
  }
  for(const p of battle.players)if(p.hp&&!p.away)stampPose(p)
 }else if(!done&&(!party||party.online)){
  acc+=elapsed*(fx.stop>0?.1:1)
  const pending=[]
  while(acc>=dt&&!done){
   acc-=dt
   if(party?.line.check(battle,party.live,now,party.ctrl.keys)){
    acc=0;checkRoom();break
   }
   const keys={[hero.id]:input()}
   for(let a of battle.players.slice(1)){
    keys[a.id]=party.ctrl.take(a.id,now,battle.tick+1)
   }
   const stage=battle.run?.stage,lights=battle.run?.lights
   let events=progress(battle,keys)
   if(!party&&battle.run?.lights!==lights)mark(battle)
   if(battle.run?.stage!==stage){
    hero=battle.players[0];openField(stage>=2)
   }
   play(events);pending.push(...events);stamp()
   if(party&&!battle.players.some(p=>p.hp&&!p.away))party.line.check(battle,party.live,now,party.ctrl.keys)
   checkRoom()
  }
  party?.transmit(battle,pending,now,false)
 }else if(done&&party)party.transmit(battle,[],now,true)
 if(overAt&&wall>=overAt){overAt=0;results()}
 if(praying&&!overAt)waiting(battle,hero,choice)
 // Let the obscured field idle behind a choice/result sheet. Network,
 // readiness, keyboard and replay polling above retain their cadence.
 if((done||praying)&&!overAt&&now-frame.shaded<80&&frame.w===W&&frame.h===H){
  requestAnimationFrame(frame);return
 }
 frame.shaded=(done||praying)&&!overAt?now:-100
 frame.w=W;frame.h=H
 paint(elapsed);requestAnimationFrame(frame)
}
function ctxWithScale(){ctx.setTransform(D,0,0,D,0,0);return ctx}
const invite=new URLSearchParams(location.search).get('room')
reset();active=false;menu(invite?'invited':'home')
if(invite){field.value=roomCode(invite);feedback(!field.value)}
requestAnimationFrame(frame)
