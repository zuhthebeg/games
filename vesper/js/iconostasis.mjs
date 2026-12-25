import {fuse,threatened} from './reverb.mjs'
import {partner,bonus,afterglow,windowTicks} from './unison.mjs'
import {free} from './budget.mjs'
import {moves,contains} from './martyr.mjs'
import {depth} from './sprites.mjs'
const {sin,cos,PI,min,max}=Math, tau=PI*2
const ink='#140e1c',gold='#fdd486',copper='#995034',blue='#7affee'
const paths=new Map()
function path(c,d,fill,edge=ink,line=2){
 let p=paths.get(d)
 if(!p){
  p=new Path2D(d)
  if(paths.size<192&&d.length>11&&!d.includes('.'))paths.set(d,p)
 }
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke(p)}
}
function circle(c,x,y,r,fill,edge,line=1){
 c.beginPath();c.arc(x,y,r,0,tau)
 if(fill){c.fillStyle=fill;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
}
function light(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 c.save();c.globalCompositeOperation='lighter';circle(c,x,y,r,g);c.restore()
}
function alloy(c,x,w){
 const g=c.createLinearGradient(x,0,x+w,0)
 ;['#481e25','#ba6338','#ffdf93','#a35535','#703228','#2c1c27','#a96337','#fdb85d'].forEach((s,i)=>g.addColorStop(i/7,s))
 return g
}
function pair(c,draw){
 for(let s of [1,-1]){c.save();c.scale(s,1);draw(s);c.restore()}
}
function halo(c,t,open){
 c.save();c.translate(0,-148)
 light(c,0,0,124,open?'#ff552e99':'#27c7b169')
 c.rotate(t*.0025)
 for(let r of [52,56,64,68]){
  circle(c,0,0,r,null,ink,4);circle(c,0,0,r,null,r===56?blue:gold,1.5)
 }
 for(let i=0;i<36;i++){
  c.rotate(tau/36)
  const h=i%3?76:i%2?93:102
  path(c,'M0 -48L-4 -60L0 -'+h+'L4 -60Z',i%3?'#d68a46':gold,ink,1.5)
  if(i%3===0)path(c,'M0 -64L0 -90',null,'#fff7c7',1)
  circle(c,0,-60,2.3,i%3?ink:blue)
 }
 c.restore()
}
function saint(c,t,f){
 const snap=f.snap||0
 const open=!!f.open||f.dead,wind=f.phase==='wind'
 const q=wind?1-f.wait/moves[f.pattern].wind:0
 halo(c,t,open)
 const brass=alloy(c,-56,112),ivory=alloy(c,-22,44)
 // Russet shroud, patinated folds and repoussé gilt hem.
 pair(c,s=>{
  path(c,'M1 -125Q-51 -129 -54 -92L-79 -45L-56 -59Q-65 -18 -99 -8L-62 -12L-78 3L-20 -6L1 4Z','#401328',ink,5)
  path(c,'M-38 -94Q-55 -24 -74 -17L-54 -22L-67 -5L-20 -15Z','#902331')
  path(c,'M-28 -89L-49 -11L-12 -8L1 -21L1 -91Z','#16313a')
  path(c,'M-27 -68L-24 -17L-44 -14L-28 -42L-35 -16M-60 -15Q-47 -24 -46 -54',null,'#33716c',2)
  path(c,'M-53 -69L-64 -57L-48 -85M-39 -65L-47 -11L-16 -6L0 -15',null,gold,1.5)
  for(let i=0;i<4;i++)circle(c,-19-6*i,-11-i,1.5,gold)
 })
 c.translate(0,sin(t*.055)*3-q*8+snap*7)
 // The articulated reliquary splits into wings when both tethers snap.
 pair(c,s=>{
  c.save()
  c.translate(-45,-119);c.rotate(-.36+(open?.66:0)-q*.52+snap*.38+sin(t*.041)*.05)
  for(let i=0;i<5;i++){
   c.rotate(-.22)
   const h=85-i*7
   path(c,'M2 11Q-23 -8 -9 -'+h+'L6 -34L8 -3Z',i%2?'#285053':'#703431',ink,3)
   path(c,'M0 -3L-8 -'+(h-6)+'L0 -32L2 -20Z',gold,ink,1)
   circle(c,-2,-17,3,open?'#ff5934':blue,ink)
  }
  c.restore()
  c.save();c.translate(-53,-111);c.rotate(.15+q*.8+snap*.61+sin(t*.06)*.1)
  path(c,'M-20 0L-24 46L-9 61L3 55L13 14Z',alloy(c,-23,34))
  for(let i=0;i<4;i++){
   c.translate(0,10);path(c,'M-23 1L-26 12L-11 17L8 10L8 2L-11 9Z','#543235',gold,1)
  }
  path(c,'M-23 16L-21 29L-12 42L-15 27L-4 41L-5 29L4 37L0 22L1 16Z',alloy(c,-22,23))
  c.restore()
  path(c,'M-13 -131L-73 -155L-68 -137Q-93 -129 -88 -89L-67 -103L-65 -94L-26 -99Z',alloy(c,-90,62),ink,4)
  path(c,'M-77 -110L-61 -139L-35 -124L-55 -108L-60 -122Z','#143338',gold,1.5)
  circle(c,-60,-126,6,ink,gold);circle(c,-60,-126,3,'#ff5c32')
 })
 for(let i=3;i>=0;i--){
  c.save();c.translate(0,i*14);c.scale(1-i*.09,1)
  path(c,'M-47 -114L-40 -82L0 -56L40 -82L47 -114L0 -89Z',brass,ink,4)
  path(c,'M-40 -87L0 -62L40 -87',null,gold,2)
  c.restore()
 }
 circle(c,0,-83,29,ink,copper,4);circle(c,0,-83,24,'#350f20',gold,1.6)
 if(!open){
  path(c,'M-24 -97L0 -110L24 -97L20 -73L0 -51L-20 -73Z',ivory)
  path(c,'M-9 -86V-93A9 9 0 0 1 9 -93V-86M-12 -86H12V-69H-12Z',ink,blue,2)
  circle(c,0,-79,3,blue)
 }else{
  c.save();c.translate(0,-83);const k=1+.11*sin(t*.19);c.scale(k,k)
  path(c,'M0 -22L14 -4L0 24L-14 -4Z','#e8312d',gold,2)
  path(c,'M0 -22L0 8L-13 -4Z','#ffab52',null)
  light(c,0,0,48,wind?'#ff531e':'#5ffff3')
  c.restore()
 }
 // Face, split mitre, engraved tear lines.
 c.translate(4*cos(f.heading),-144+cos(t*.05)*2+snap*8);c.rotate(snap*.135)
 path(c,'M-36 -21L-38 18L-27 36L0 43L27 36L38 18L36 -21Z','#161924',ink,5)
 path(c,'M-26 -11L-21 15L0 36L21 15L26 -11Z','#ebbc78',ink,3)
 path(c,'M0 -9L19 -10L16 15L0 34L7 15L0 13Z','#95503a',null)
 pair(c,()=>{
  path(c,'M-23 -2L-4 4L-9 9L-17 7L-14 18L-24 7Z',ink)
  path(c,'M-20 1L-8 5',null,open?'#ff4d36':blue,2.3)
  path(c,'M-24 -5L-34 -52L-15 -28L-12 -48L0 -26V0Z',ivory,ink,2)
  path(c,'M-27 -26L-20 -11L-10 -8L-20 -21Z',ink,gold,1)
  path(c,'M-29 0L-32 29L-27 26L-23 43L-19 23Z',brass)
 })
 path(c,'M0 -70L-12 -23L0 0L12 -23Z',ivory)
 path(c,'M0 -39L-5 -22L0 -14L5 -22Z',open?'#ff442b':blue,ink)
 path(c,'M-6 21L0 19L6 21',null,ink,2)
 if(wind)light(c,0,4,q*46+1,'#ff562cba')
}
function censer(c,t,f){
 const casting=f.phase==='wind',v=casting?1-f.wait/65:0
 c.translate(0,-7-3*sin(t*.08+f.x)-v*22)
 const g=alloy(c,-40,80)
 light(c,0,-33,70,casting?'#ff2b25bd':'#ffac3244')
 path(c,'M-34 -10L-30 -74L0 -106L30 -74L34 -10Z',g,ink,4)
 path(c,'M-29 -58L-2 -82L29 -58L28 -18L-28 -18Z','#330f20')
 for(let i=-2;i<=2;i++){
  c.save();c.translate(11*i,0)
  path(c,'M0 -'+(74-8*Math.abs(i))+'L-4 -46L0 -24L4 -46Z',casting?'#ff5323':'#ffb345',gold,1)
  c.restore()
 }
 for(let i of [-71,-21,-10]){
  c.save();c.translate(0,i)
  path(c,'M-42 -10Q0 0 42 -10L45 1Q0 15 -45 1Z',g,ink,3)
  path(c,'M-42 -8Q0 3 42 -8',null,gold,1)
  c.restore()
 }
 pair(c,()=>{
  path(c,'M-30 -19L-38 -42L-49 -99L-29 -79L-24 -47Z',g)
  path(c,'M-42 -80L-33 -47',null,gold,2)
 })
 circle(c,0,-93,12,ink,gold,3)
 circle(c,0,-93,5,casting?'#ff473a':blue)
 light(c,0,-40,30+v*45,'#ff5e2299')
}
// Alpha on individual paths still leaves an opaque stack over the keeper.
// Flatten only the overlapping idol, then composite it once.
let layer
export function effigy(c,f,t,u,hero){
 const body=f.kind==='verena'
 if(f.dead||hero.z<=f.z&&f.z-hero.z<(body?9:4.7)&&Math.abs(hero.x-f.x)<(body?2.35:1.42)){
  if(!layer){
   layer=document.createElement('canvas')
   layer.width=layer.height=768
  }
  const g=layer.getContext('2d')
  g.clearRect(0,0,768,768)
  g.save();g.translate(384,620)
  relief(g,{...f,x:0,z:0},t,100);g.restore()
  if(!f.dead){
   const x=384+(hero.x-f.x)*100,y=620+(hero.z-f.z)*depth*100-82
   const fade=g.createRadialGradient(x,y,41,x,y,144)
   fade.addColorStop(0,'#000e');fade.addColorStop(.5,'#000a');fade.addColorStop(1,'#0000')
   g.save();g.globalCompositeOperation='destination-out';g.fillStyle=fade;g.fillRect(0,0,768,768);g.restore()
  }
  c.save()
  c.globalAlpha=f.dead?max(0,1-(f.time/.56)**2):1
  c.drawImage(layer,(f.x-3.84)*u,(f.z*depth-6.2)*u,7.68*u,7.68*u)
  c.restore()
 }else relief(c,f,t,u)
}
function relief(c,f,t,u){
 c.save();c.translate(f.x*u,f.z*depth*u)
 c.scale(u/50,u/50);c.lineJoin='round'
 const body=f.kind==='verena'
 if(f.dead){
  const q=min(1,f.time/.56)
  c.scale(1+.3*q,1-q*q);c.rotate(q*.32)
 }
 if(t-f.struck<5&&f.struck>0)c.translate(3*sin(t*2),0)
 if(body)saint(c,t,f)
 else censer(c,t,f)
 if(t-f.struck<5&&f.struck>0)light(c,0,body?-83:-43,62,'#fff7c699')
 c.restore()
}
export function tethers(c,w,u){
 c.save();c.scale(u/50,u/50)
 const t=w.tick
 for(const f of w.foes)if(f.kind==='censer'){
  const end=f.z*50*depth-100-3*sin(t*.08+f.x)-(f.phase==='wind'?22*(1-f.wait/65):0)
  for(let i=0;i<=19;i++){
   c.save()
   let q=i/19
   c.translate(q*f.x*50,-106+(end+106)*q+sin(PI*q)*(40+3*sin(t*.064)))
   c.rotate(Math.atan2(end+106+125*cos(q*PI),f.x*50))
   c.beginPath();c.ellipse(0,0,6,i%2?1:4,0,0,tau)
   c.strokeStyle=ink;c.lineWidth=5;c.stroke()
   c.strokeStyle=i%2?gold:'#73dbc6';c.lineWidth=2;c.stroke();c.restore()
  }
 }
 c.restore()
}
// Keep a fine lethal edge over the party's own ribbons. Never re-target a cast.
export function warning(c,f,u,over=false,moon=false){
 const m=moves[f.pattern]
 if(!m||f.dead)return
 const wind=f.phase==='wind',q=wind?1-f.wait/m.wind:((moon?Math.ceil(.78*m.rest):m.rest)-f.wait)/22
 if(!wind&&q>=1)return
 c.save()
 c.translate(f.tx*u,f.tz*u*depth);c.scale(u,u*depth)
 c.rotate(m.line?f.heading:0)
 const alpha=wind?.42+.58*q:1-q
 c.globalAlpha=alpha
 const border=!wind?'#fff7ba':q>.82?'#ffeeb3':'#ff6550'
 const region=pad=>{
  c.beginPath()
  if(m.line){
   const a=m.line*pad
   for(let i=0;i<4;i++){
    c.lineTo(a,a);c.lineTo(a,32);c.lineTo(-a,32);c.rotate(PI/2)
   }
   c.closePath()
  }else if(m.r)c.arc(0,0,m.r*pad,0,tau)
  else{
   c.rect(-32,-32,64,64);c.moveTo(m.hole/pad,0);c.arc(0,0,m.hole/pad,0,tau)
  }
 }
 region(1)
 if(!over){
  c.fillStyle=wind?'#d61535a8':'#ff7015af';c.fill('evenodd')
  c.strokeStyle=ink;c.lineWidth=.14;c.stroke()
  c.save();c.clip('evenodd')
  if(wind)for(let i=-35;i<36;i++){
   c.beginPath();c.moveTo(i*.72-15,15);c.lineTo(i*.72+15,-15)
   c.strokeStyle='#ef805d77';c.lineWidth=.043;c.stroke()
  }
  c.restore()
 }else{
  c.strokeStyle=border;c.lineWidth=.072;c.stroke()
  if(wind){
   region(max(.08,q));c.strokeStyle='#ffe3ad';c.lineWidth=.044;c.stroke()
   if(!m.line)for(let i=0;i<12;i++){
    c.rotate(tau/12)
    const d=m.r||m.hole
    path(c,'M-.16 '+(d+.36)+'L0 '+d+'L.16 '+(d+.36)+'Z',border,ink,.03)
   }
  }else{
   c.globalCompositeOperation='lighter'
   for(let i=0;i<48;i++){
    c.save()
    const a=i*tau/48,d=m.line?i%12*.76:m.r||m.hole
    const b=m.line?Math.floor(i/12)*PI/2:a
    const side=m.line?m.line*sin(i*2.4)*.73:0
    const x=cos(b)*d-sin(b)*side,y=sin(b)*d+cos(b)*side
    c.translate(x,y);if(m.line)c.rotate(-f.heading)
    c.globalAlpha=alpha*(.4+.48*cos(i*4)**2)
    light(c,0,0,.68,'#ff710db0')
    c.scale(.35+.48*sin(i*3.6)**2,1)
    const h=(.37+.85*sin(2.4*i)**2)*(1-q)*2.7
    const flame=c.createLinearGradient(0,0,0,-h)
    flame.addColorStop(0,'#ffda74');flame.addColorStop(.4,'#ff4c13ad');flame.addColorStop(1,'#c2194600')
    const sway=.34*sin(i*1.8+q*6)
    c.beginPath();c.moveTo(-.3,0)
    c.bezierCurveTo(-.53,-.25*h,sway,-.5*h,sway*1.5,-h)
    c.bezierCurveTo(sway*.6,-.56*h,.5,-.4*h,.25,0)
    c.quadraticCurveTo(0,.23,-.3,0)
    c.fillStyle=flame;c.fill()
    circle(c,sway,-h*(.81+q),.05,'#ffe98b')
    c.restore()
   }
  }
 }
 c.restore()
}
export function life(c,w,u){
 for(const f of w.foes)if(f.kind==='censer'){
  c.save();c.translate(f.x*u,(f.z*depth+.39)*u)
  c.fillStyle=ink;c.fillRect(-.89*u,-5,1.78*u,10)
  c.fillStyle='#ffc86a';c.fillRect(-.84*u,-2,.84*u*2*f.hp/f.maxHP,4)
  c.restore()
 }
}
export function title(c,f,W,H,w,p){
 const x=W>740?W/2+52:W/2,y=W>740?33:114,a=W>740?min(208,W*.45-227):min(208,W*.32)
 c.save();c.translate(x,y)
 const angel=f.kind==='azrael'
 const link=f.phase==='rest'&&w?.run?.unison
 const source=link?partner(w,p):-1
 const badge=link&&(link.hit?(link.from===link.by?'반격':'협공')+' +'+bonus(link.from,link.by):source<0?'동료 차례':source===w.players.indexOf(p)?'반격 기회':'협공 기회')
 const scar=w?.run?.scar
 const warning=scar&&!scar.broken&&scar.at>w.tick
 const s=warning?(link?(source<0?'동료 차례':'협공으로 차단'):'피의 잔향'):badge||(f.phase==='wind'?moves[f.pattern].name:angel?(f.pattern?'종심 노출':'강림'):f.open?'심장 노출':'향로 파괴')
 c.fillStyle='#0c0919e6';c.fillRect(-a-6,-22,a*2+12,32)
 c.textAlign='center';c.font='bold 13px serif';c.fillStyle=badge?link.hit?'#ffd676':blue:'#ffe2ac'
 c.fillText((angel?'아즈라엘　·　':'순교자 베레나　·　')+s,0,-6)
 c.fillStyle='#562132';c.fillRect(-a,0,a*2,5)
 c.fillStyle=angel?(f.phase==='wind'?'#c08a59':'#ff553b'):f.open?'#ff5646':'#79d2ce';c.fillRect(-a,0,a*2*f.hp/f.maxHP,5)
 if(link&&!link.hit){
  const half=a*max(0,min(1,f.wait/(w.tick-link.at+f.wait),1-(w.tick-link.at)/(warning?fuse:windowTicks)))
  c.fillStyle=blue;c.fillRect(-half,7,half*2,2)
 }
 c.fillStyle='#130f23b0'
 for(let i=-4;i<=4;i++)c.fillRect(i*a/4-1,0,1,5)
 for(let side of [-1,1]){
  c.save();c.translate(side*a,2.5)
  path(c,'M-6 0L0 -7L6 0L0 7Z',gold,ink,1)
  c.restore()
 }
 c.restore()
}
// A small countdown at the sole is still legible on the far side of a hazard,
// or when the censer and the saint cast on the same player.
export function doom(c,w,p,u){
 if(!p.hp)return
 const scar=w.run?.scar
 const f=scar&&!scar.broken&&scar.at>w.tick&&threatened(scar,p)?{wait:scar.at-w.tick}:
  w.foes.filter(a=>a.phase==='wind'&&contains(a,p)).sort((a,b)=>a.wait-b.wait)[0]
 if(!f)return
 c.save();c.translate(p.x*u,p.z*u*depth);c.scale(u,u*depth)
 // A pair of gold brackets closes with the incoming beat. The teal
 // center only appears when the local roll can meet the perfect window.
 if(f.wait<=25&&!p.recover&&p.action!=='toll'){
  const ready=f.wait<=9
  for(const s of [-1,1]){
   c.save();c.scale(s,1);c.translate(.86+max(0,f.wait-9)*.039,0)
   path(c,'M0 0L.34 -.39L.25 0L.34 .39Z',ready?blue:gold,ink,.06)
   c.restore()
  }
 }
 circle(c,0,0,.78,null,'#250414',.16)
 circle(c,0,0,.78,null,'#e72731',.085)
 c.beginPath();c.arc(0,0,.78,-PI/2,tau*f.wait/(f.pattern?moves[f.pattern].wind:fuse)-PI/2)
 c.lineWidth=.105;c.strokeStyle=f.wait<16?'#fff8b8':'#ffac64';c.stroke()
 path(c,'M-.15 1.22L0 .92L.15 1.22Z','#fff0ab',ink,.04)
 c.restore()
}

let dial
function mint(){
 const plate=document.createElement('canvas')
 plate.width=plate.height=1024
 const c=plate.getContext('2d')
 c.translate(512,512)
 circle(c,0,0,506,'#090d18b0',ink,6)
 for(let r of [180,184,226,338,410,420,450,492,500]){
  circle(c,0,0,r,null,r===410?'#53d0b5':gold,r===420?5:2)
 }
 for(let i=0;i<24;i++){
  c.rotate(tau/24)
  path(c,'M0 115L-28 270L0 404L28 270Z',i%2?'#1b626577':'#8331429a','#c28a4e',2)
  path(c,'M0 164L-10 252L0 335L10 252Z','#182532ad','#a4965b',1)
  path(c,'M0 398L-16 430L0 466L16 430Z',ink,copper,4)
  path(c,'M0 415L-6 430L0 445L6 430Z',i%3?gold:blue,ink,2)
  path(c,'M-59 449Q0 515 59 449Q0 498 -59 449Z',gold,null)
  for(let j=0;j<6;j++){
   c.save();c.rotate(j*PI/72);circle(c,0,-485,2,gold);c.restore()
  }
 }
 return plate
}
export function chapel(c,w,u){
 if(!dial)dial=mint()
 c.save();c.scale(u,u*depth)
 c.globalAlpha=.53;c.imageSmoothingQuality='medium'
 c.drawImage(dial,-5.4,-5.8,10.8,10.8)
 c.globalAlpha=1
 // Scorched sockets mark the broken chains after the reliquaries fall.
 for(const s of [-1,1]){
  const broken=!w.foes.some(f=>f.kind==='censer'&&f.x*s>0)
  c.save();c.translate(s*3.2,.6)
  circle(c,0,0,1.18,'#120f19c9',broken?copper:gold,.046)
  circle(c,0,0,1.02,null,broken?'#ee5522':blue,.035)
  if(broken){
   for(let i=0;i<18;i++){
    c.rotate(2.4)
    c.save();c.translate(.43+i%5*.14,0)
    path(c,'M0 -.1L.15 .03L-.04 .17L-.09 -.05Z',i%3?copper:'#48252d',ink,.04)
    path(c,'M0 -.1L.15 .03',null,gold,.025)
    c.restore()
   }
   light(c,0,0,1.3,'#d5340b80')
  }
  c.restore()
 }
 c.restore()
}

// The shattered aureole: a brief column of light, then individual gilt leaves
// tumble down. Draw behind the party, even after the last enemy has vanished.
export function absolution(c,b,u,reduced){
 const q=min(1,b.t/1.08)
 c.save()
 c.translate(b.x*u,b.z*u*depth)
 c.scale(u/50,u/50)
 c.globalAlpha=(1-q*q)*(reduced?.36:1)
 const h=sin(q*PI),a=(10+77*h)*(1-q)
 const beam=c.createLinearGradient(-a,0,a,0)
 for(const [p,ink] of [[0,'#66ccb900'],[.38,'#bcfedecc'],[.5,'#fffbd7'],[.62,'#bcfedecc'],[1,'#66ccb900']])beam.addColorStop(p,ink)
 c.fillStyle=beam;c.fillRect(-a,-900,2*a,900)
 if(!reduced){
  light(c,0,-95,150*h,'#ffd581ac')
  for(let i=0;i<48;i++){
   const d=2.4*i+q*(i%3-.65)
   const r=42+q*(i%7*36+78)
   const y=-132+sin(d)*r*.65+q*q*190
   c.save();c.translate(cos(d)*r,y);c.rotate(d+q*6)
   c.scale(.4+.6*sin(3*q+i)**2,.5+i%4*.21)
   path(c,'M0 -19L-4 -3L0 6L4 -3Z',i%3?gold:blue,ink,1)
   path(c,'M0 -16L-3 -3L0 4Z','#fff8c7',null)
   c.restore()
  }
 }
 c.restore()
}

export function release(){
 free(layer,dial)
 layer=dial=null
}

// The two halves of the rose window close on a perfect evasion. A weapon
// answer shears them apart. Geometry stays subordinate to all danger lines.
export function rosette(c,w,f,u,reduced){
 const seal=w.run.unison
 if(!seal||f.phase==='wind')return
 const age=w.tick-seal.at,hit=seal.hit!==undefined
 const k=hit?(w.tick-seal.hit)/afterglow:0
 const h=f.kind==='azrael'?1.86:1.96
 const x=f.x*u,y=(f.z*depth-h)*u
 c.save();c.translate(x,y);c.scale(u/50,u/50)
 c.globalAlpha=hit?min(1,1.52-k*1.64):1
 const snap=reduced?1:min(1,age/12)
 const spread=hit?(reduced?.27:Math.sqrt(k)):0
 // Trace only the two participating hands, never every party member.
 for(let i=0;i<w.players.length;i++){
  const p=w.players[i]
  if(p.away||!p.hp||!(hit?(i===seal.from||i===seal.by):seal.mask&1<<i))continue
  const dx=50*(p.x-f.x),dy=50*((p.z-f.z)*depth+h-.87),d=Math.hypot(dx,dy)
  if(d<43)continue
  c.save();c.rotate(Math.atan2(dy,dx))
  const tone=hit&&i===seal.by?gold:blue
  c.beginPath();c.moveTo(18,0);c.quadraticCurveTo(.56*d,hit?19:-15,d,0)
  c.strokeStyle=ink;c.lineWidth=4;c.stroke()
  c.strokeStyle=tone;c.lineWidth=1.7;c.stroke()
  if(!reduced){
   const v=hit?1-min(1,k*1.8):1-age%18/18
   c.translate(18+(d-18)*v,(hit?38:-30)*v*(1-v))
   path(c,'M-10 0L0 -3L7 0L0 3Z',tone,null)
  }
  c.restore()
 }
 light(c,0,0,hit?76:49,hit?'#ffd574b0':'#23faed6c')
 for(const s of [-1,1]){
  const tone=s===-1?blue:gold
  c.save();c.scale(s,1)
  c.translate(5+26*(1-snap)**2+spread*41,-spread*9)
  c.rotate(.47*spread)
  path(c,'M4 -29A29 29 0 0 1 4 29L10 20A22 22 0 0 0 10 -20Z',ink,tone,2)
  for(let j=-1;j<=1;j++){
   c.save();c.rotate(j*.56)
   path(c,'M24 0L34 -5L44 0L34 5Z',tone,ink,1.6)
   path(c,'M30 0L34 -2L39 0L34 2Z',ink,null)
   c.restore()
  }
  c.restore()
 }
 if(hit){
  for(let s of [-1,1]){
   c.save();c.rotate(s*.88)
   const length=reduced?66:87+64*spread
   c.scale(max(.18,1-k),length/100)
   path(c,'M0 -100L8 -6L0 100L-8 6Z',s>0?blue:gold,ink,1)
   path(c,'M0 -100L3 0L0 100L-3 0Z','#fffdeb',null)
   c.restore()
  }
  if(!reduced)for(let i=0;i<14;i++){
   c.save();c.rotate(i*2.4);c.translate(0,-(18+(43+23*cos(i*9))*spread));c.rotate(i+2*k)
   path(c,'M0 -10L4 0L-2 7L-3 0Z',i%2?gold:blue,ink,1)
   c.restore()
  }
 }
 c.restore()
}
