import {reliquary} from './epitaph.mjs'
import {free} from './budget.mjs'
import {belfry} from './carillon.mjs'
import {unit,depth} from './sprites.mjs'
import {paths,tombs,crossing} from './vigil.mjs'
import {blast,fuse} from './battle.mjs'
const {PI,sin,cos,min,max}=Math,tau=2*PI
function shape(c,pts,fill,edge,width=1){
 c.beginPath()
 for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function glow(c,x,y,r,ink){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,ink);g.addColorStop(1,ink.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function ring(c,x,y,r,ink,thick,end=tau){
 c.strokeStyle=ink;c.lineWidth=thick
 c.beginPath();c.ellipse(x,y,r,r*depth,0,-PI/2,end-PI/2);c.stroke()
}
function plots(c){
 let seed=98275
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // Old slate markers with a broken shoulder and recessed epitaph.
 function stone(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(rand()*.36-.18)
  shape(c,[-17,1,-12,-41,-5,-48,1,-45,4,-48,13,-44,18,2],'#141827','#12121f',3)
  shape(c,[-15,-3,-12,-41,-5,-48,1,-45,4,-48,9,-44,12,-6],'#364253','#687881')
  shape(c,[-10,-8,-8,-37,0,-41,6,-36,7,-8],'#252c3a','#505362')
  shape(c,[-2,-35,-2,-18],null,'#a9876d',2);shape(c,[-6,-30,3,-30],null,'#a9876d',2)
  for(let i=0;i<3;i++)shape(c,[-5,-16+3*i,4-rand()*4,-16+3*i],null,'#6b6774')
  shape(c,[-22,3,-20,-5,14,-8,23,0,22,5],'#222435','#131325',2)
  c.restore()
 }
 function tree(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  function limb(x,y,a,w,n){
   const X=x+sin(a)*w*3.6,Y=y-cos(a)*w*3.6
   shape(c,[x-w*.7,y,X-w*.24,Y,X+w*.34,Y,x+w*.5,y],'#0c1020','#101522',1)
   shape(c,[x-w*.57,y,X-w*.23,Y],null,'#42546588',w*.085)
   if(n){
    limb(X,Y,a+rand()*.85-.4,w*.72,n-1)
    limb(X,Y,a+(rand()<.5?1:-1)*(.56+rand()*.7),w*.53,n-1)
   }
  }
  limb(0,0,rand()*.48-.24,21,6)
  c.restore()
 }
 c.fillStyle='#0c0f20';c.fillRect(-1200,-848,2400,1696)
 glow(c,-220,-390,800,'#357c8aa3');glow(c,420,100,580,'#5d386f80')
 // Cemetery sits above a drowned city; lamps descend into the fog.
 const randCity=()=>{sky=(Math.imul(sky,1664525)+1013904223)>>>0;return sky/4294967296}
 let sky=48945
 for(let side of [-1,1]){
  c.save();c.translate(0,side*550)
  glow(c,0,0,900,'#408ba74a')
  if(side===-1){
   glow(c,65,-108,180,'#b8f1f791')
   c.fillStyle='#c0d8d8';c.beginPath();c.arc(65,-108,66,0,tau);c.fill()
   c.fillStyle='#2d4a60';c.beginPath();c.arc(42,-122,62,0,tau);c.fill()
  }
  for(let i=0;i<3;i++){
   const tone=['#273c51','#19283e','#0d1427'][i]
   for(let x=-1200;x<1200;){
    const y=(side<0?22:-90)+i*116-randCity()*106
    const w=20+randCity()*74
    c.fillStyle=tone;c.fillRect(x,y,w,660)
    if(randCity()<.72){
     const h=12+randCity()*125
     shape(c,[x-3,y,x+w/2,y-h,x+w+3,y],tone)
     shape(c,[x,y,x+w/2,y-h,x+w*.34,y],'#79a6b427')
     shape(c,[x+w/2,y-h+3,x+w/2,y-h-27],null,tone,3)
     shape(c,[x+w/2-6,y-h-17,x+w/2+6,y-h-17],null,tone,2)
    }
    for(let k=5;k<w-6;k+=9)for(let j=0;j<6;j++){
     c.fillStyle=randCity()<.77?'#060b1b66':randCity()<.8?'#ffa24f87':'#ffe39ab8'
     c.fillRect(x+k,y+10+j*23,3,7+randCity()*6)
    }
    x+=w+randCity()*7
   }
   c.save();c.scale(1,.18)
   for(let j=0;j<8;j++)glow(c,j*332-1100,(i*90-24)*5,350,'#76b3c548')
   c.restore()
  }
  c.restore()
 }
 // Buttresses and a line of chipped, gilt arches beneath the south fence.
 c.fillStyle='#0e101ee8';c.fillRect(-740,411,1480,99)
 for(let x=-720;x<=720;x+=144){
  c.save();c.translate(x,415)
  shape(c,[-29,0,-20,48,-15,150,0,174,15,150,20,48,29,0],'#1a2331','#0e1324',3)
  shape(c,[-18,17,-10,122,0,145,0,26],'#354053')
  shape(c,[-18,17,0,26,18,17],null,'#967658',3)
  for(let d of [-1,1]){
   c.scale(d,1)
   shape(c,[11,80,34,45,72,22,72,0,12,1],'#20273a','#121728',4)
   shape(c,[14,67,33,40,72,16],null,'#907456',2)
   c.scale(d,1)
  }
  glow(c,0,32,37,'#ff773991')
  shape(c,[0,17,4,31,0,39,-4,31],'#ffdfa2')
  c.restore()
 }
 for(let j=-12;j<=12;j++)for(let i=-13;i<=13;i++){
  const x=i*60+(j%2)*30,y=j*36
  if(Math.abs(x)>760||Math.abs(y)>400)continue
  const b=rand()*6
  shape(c,[x+b,y,x+58,y+2,x+57-b,y+33,x+2,y+34],['#25283b','#222537','#232a3c','#252c3d'][Math.floor(rand()*4)],'#131929')
  shape(c,[x+b,y+2,x+49,y+3],null,'#76839247')
  if(rand()>.6)shape(c,[x+21,y,x+32,y+18,x+30,y+21,x+44,y+36],null,'#131729',1.5)
 }
 for(let i=0;i<220;i++)glow(c,rand()*1500-750,rand()*840-420,45+rand()*140,i%4?'#0b0d2041':'#397d8544')
 for(const t of tombs){
  c.save();c.scale(1,depth)
  c.rotate(Math.atan2(-t.x,t.z))
  const length=Math.hypot(t.x,t.z)*unit
  for(let j=0;j<length-42;j+=37){
   for(let i=-1;i<=1;i++){
    const x=i*38-18,y=j+rand()*3
    shape(c,[x,y+3,x+35,y,x+35,y+35,x+2,y+34],'#3e4150','#212639')
    shape(c,[x,y+4,x+28,y+2],null,'#a1aba859')
   }
   for(const x of [-60,60])shape(c,[x,j,x,j+37],null,'#ab8658',2)
  }
  c.restore()
 }
 // Wrought iron fence and twisted silhouette beyond the playable boundary.
 for(const d of [-1,1]){
  for(let i=-720;i<=720;i+=18){
   const y=d*385
   shape(c,[i-2,y,i-2,y-57,i-6,y-59,i,y-75,i+6,y-59,i+2,y-57,i+2,y],'#0b0e1b','#323f50')
   if(i%144===0)stone(i,y+5,1.6)
  }
  for(const y of [-44,-13])shape(c,[-738,d*385+y,738,d*385+y],null,'#0d111f',4)
  for(let j=-368;j<390;j+=42)stone((675+rand()*46)*d,j,1+rand())
  for(let i=0;i<6;i++)tree((90+i*125)*d,-384+rand()*35,1+rand())
  for(let i=0;i<4;i++)tree((720+rand()*35)*d,i*192-240,1.4+rand())
  for(let x=120;x<620;x+=87)for(let y=-300;y<326;y+=83){
   if(Math.abs(y-.28*x)<57||rand()<.31)continue
   stone(d*x+rand()*38-15,y+rand()*40-12,.56+rand()*.44)
  }
 }
 for(let i=0;i<2200;i++){
  let x=rand()*1450-725,y=rand()*800-400
  if(Math.abs(y-.28*Math.abs(x))<46||Math.abs(x)<64&&y<0)continue
  for(let j=0;j<4;j++){
   let a=x+rand()*14-7
   shape(c,[a,y,a+rand()*13-8,y-rand()*20,a+2,y],['#1a2432','#121a28','#405357','#47635e'][j])
  }
  if(rand()>.85)shape(c,[x,y-11,x-5,y-9,x-7,y-6,x,y-7,x+4,y-10],'#b24b4a')
 }
 for(let r of [74,80,104,108])ring(c,0,0,r,'#988468',2)
 for(let i=0;i<24;i++){
  let a=tau*i/24
  shape(c,[sin(a)*82,cos(a)*82*depth,sin(a)*(i%2?90:102),cos(a)*(i%2?90:102)*depth],null,'#b59768',2)
 }
}
let garden
export function cemetery(c,cx,cz,W,H,u,time){
 if(!garden){
  garden=document.createElement('canvas');garden.width=2400;garden.height=1696
  const g=garden.getContext('2d');g.translate(1200,848);plots(g)
 }
 const k=u/unit
 c.drawImage(garden,W/2-cx*u-1200*k,H/2-cz*u*depth-848*k,2400*k,1696*k)
}
export function mist(c,u,time){
 c.save()
 for(let i=0;i<105;i++){
  let x=(31*sin(i*7)+15+time*.38)%30
  if(x<0)x+=30
  x-=15
  const y=cos(i*61)*7+.28*sin(time+i)
  if(i<13){
   c.save();c.translate(x*u,y*u);c.scale(1,.22)
   glow(c,0,0,7*u,'#65d9ef18')
   c.restore()
  }else{
   c.fillStyle=i%3?'#acf4ff93':'#ff976ca3'
   c.fillRect(x*u,y*u,2,1+sin(i)+1)
  }
 }
 c.restore()
}
function beacon(c,s,t,lit,locked){
 c.save();c.translate(s.x*unit,s.z*depth*unit)
 const ink=lit?'#7afcbe':s.ink
 const y=-72+sin(t*.043)*4
 c.globalAlpha=locked?.34:lit?.65:1
 glow(c,0,-24,108,ink+'48')
 ring(c,0,0,unit*1.58,'#0b0b1e',5);ring(c,0,0,unit*1.58,ink,1.7)
 ring(c,0,0,unit*1.43,ink+'80',1)
 for(let i=0;i<12;i++){
  const a=i*tau/12+t*.007
  shape(c,[77*sin(a),42*cos(a),85*sin(a+.046),46*cos(a+.046),96*sin(a),53*cos(a),85*sin(a-.046),46*cos(a-.046)],ink)
 }
 if(s===crossing||s===belfry){
  const stream=c.createLinearGradient(0,-160,0,0)
  stream.addColorStop(0,ink+'00');stream.addColorStop(1,ink+'8a')
  c.fillStyle=stream;c.fillRect(-53,-160,106,160)
  for(let side of [-1,1]){
   c.save();c.scale(side,1)
   shape(c,[48,0,53,-92,38,-118,0,-151,0,-158,50,-126,65,-100,70,-8,78,3],'#152537','#d8ae73',2)
   shape(c,[53,-8,58,-98,37,-122,0,-151],null,ink,2)
   for(let h of [-12,-76,-95])shape(c,[49,h,70,h,74,h-6,49,h-6],'#a57747','#ffe2a1')
   c.restore()
  }
 }else{
  for(let side of [-1,1]){
   c.save();c.scale(side,1)
   shape(c,[0,3,29,3,29,-4,19,-8,11,-37,24,-54,28,-65,0,-49],'#13162a','#be9564',2)
   shape(c,[2,-45,13,-45,8,-35,6,-12,2,-12],'#76503d','#f5c77e')
   shape(c,[0,-54,13,-56,29,-71,23,-55,0,-43],'#996b45','#fae4a9',1)
   c.restore()
  }
 }
 glow(c,0,y,44,ink+'b0')
 if(tombs.includes(s))reliquary(c,tombs.indexOf(s),y,ink,t)
 else{
 shape(c,[0,y-23,11,y,0,y+18,-11,y],ink,'#fff3c9',2)
 shape(c,[0,y-18,0,y+12,-8,y],'#365570')
 }
 for(let i=0;i<14;i++){
  const f=(i*23+t*.52)%94
  c.fillStyle=ink+'ac';c.fillRect(sin(i*43+t*.018)*37,-45-f,1.5,2+i%5)
 }
 c.restore()
}
export function shrines(c,w,u){
 c.save();c.scale(u/unit,u/unit)
 if(w.run.stage===3)tombs.forEach((s,i)=>beacon(c,s,w.tick,w.run.lights&1<<i,!!w.run.site))
 if(w.run.stage===2||w.run.lights===7)for(let s of paths(w))beacon(c,s,w.tick,false,false)
 c.restore()
}
export function route(c,w,cx,cz,u,W,H,hero){
 const labels=[]
 for(let s of paths(w)){
  let dx=(s.x-cx)*u,dy=(s.z-cz)*u*depth
  const ratio=Math.max(1,Math.abs(dx)/(W/2-46),Math.abs(dy)/(H/2-100))
  let x=W/2+dx/ratio,y=H/2+dy/ratio
  if(ratio===1)y+=min(49,u*.98)
  // Label the approach, not the keeper. Try the two sides and the
  // space above the monument before falling back to a screen edge.
  const hx=W/2+(hero.x-cx)*u,hy=H/2+(hero.z-cz)*u*depth
  let best=Infinity,pos
  const shift=min(98,36+u)
  for(const [px,py] of [[x,y],[x+shift,y-28],[x-shift,y-28],[x,y-3.5*u],[x,y+32],[x,y-32],[x,y+64],[x,y-64],[x,y+96]]){
   const X=max(46,min(W-46,px)),Y=max(105,min(H-(X>W-180?193:64),py))
   const body=Math.abs(X-hx)<35+.68*u&&Y>hy-2.2*u-12&&Y<hy+22
   const other=labels.some(p=>Math.abs(p.x-X)<73&&Math.abs(p.y-Y)<29)
   const allies=w.players.length>1&&X<116&&Y<164
   const score=3000*other+2000*body+900*allies+Math.hypot(X-x,Y-y)+Math.hypot(X-px,Y-py)
   if(score<best){best=score;pos=[X,Y]}
   if(!score)break
  }
  ;[x,y]=pos
  labels.push({x,y})
  c.save();c.translate(x,y)
  c.fillStyle='#0c1122ed';c.beginPath();c.roundRect(-34,-12,68,24,4);c.fill()
  c.font='bold 13px system-ui';c.textAlign='center';c.fillStyle=s.ink
  c.fillText(s.name,0,5)
  if(ratio>1){
   c.rotate(Math.atan2(dy,dx))
   const r=14+21*Math.abs(cos(Math.atan2(dy,dx)))
   shape(c,[r,-7,r+12,0,r,7,r+3,0],s.ink,'#171523',1.5)
  }
  c.restore()
 }
}
export function danger(c,a,u,above=false){
 if(a.phase!=='wind'||a.dead)return
 const x=a.x*u,y=a.z*u*depth,r=blast*u
 if(!above){
  c.fillStyle='#ff1d4742';c.beginPath();c.ellipse(x,y,r,r*depth,0,0,tau);c.fill()
  ring(c,x,y,r,'#991b30',5)
 }
 ring(c,x,y,r,'#ff5360',1.6)
 ring(c,x,y,r,'#ffefa9',2.7,tau*(1-a.wait/fuse))
}
export function lantern(c,a,t,u){
 const hot=a.phase==='wind',ink=hot?'#ff4937':'#b48cff'
 c.save();c.translate(a.x*u,a.z*u*depth);c.scale(u/unit,u/unit)
 if(a.dead){c.globalAlpha=max(0,1-a.time*2);c.rotate(a.time*6)}
 c.translate(0,-47+sin(t*.09+a.id)*4)
 if(hot)c.rotate(sin(t*.68)*.13)
 glow(c,0,0,hot?74:52,ink+'89')
 for(let side of [-1,1]){
  c.save();c.scale(side,1)
  const flutter=sin(t*.15+side)*6
  shape(c,[10,-10,26,-23,22,-4,36+flutter,18,30,12,39+flutter,40,20,23,12,35,15,17,0,4],'#22152e','#10091b',2)
  shape(c,[20,-4,25,8,32+flutter,26,23,19,16,7],ink)
  shape(c,[9,-13,19,-25,18,-40,25,-25,20,-10,6,0],'#aa733a','#ffe1a2')
  c.restore()
 }
 shape(c,[-17,-12,-13,-21,0,-28,13,-21,17,-12,13,12,7,16,0,34,-7,16,-13,12],'#27132f','#0b0817',4)
 shape(c,[-16,-12,-11,-22,0,-25,11,-22,16,-12,12,6,4,9,4,16,-5,16,-5,9,-13,5],t-a.struck<6?'#ffffff':'#eac794','#955445',2)
 for(let d of [-1,1]){
  shape(c,[d*2,-5,d*14,-14,d*10,1,d*3,1],'#160f24')
  shape(c,[d*5,-3,d*11,-8,d*8,-1],ink)
 }
 shape(c,[0,0,3,6,-3,6],'#180e23')
 shape(c,[0,-37,6,-22,0,-13,-6,-22],ink,'#fff3ad',2)
 shape(c,[0,17,6,23,0,38,-6,23],ink,'#ffcb79')
 if(hot)glow(c,0,3,35,'#ff4814b8')
 c.restore()
}

export function release(){
 free(garden)
 garden=null
}
