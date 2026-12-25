import {sockets,radius,cooled,pulse,cycle,warnAt,blast} from './sluice.mjs'
import {free} from './budget.mjs'
import {lane,span} from './pilgrimage.mjs'
import {depth,unit} from './sprites.mjs'
const {sin,cos,PI}=Math
const tau=2*PI
// Bake once in the same coordinates as the abbey. Glass pipes cast the only
// strong side light; threats use a lighter, tighter contour than those pipes.
let plate
function build(){
 plate=document.createElement('canvas')
 plate.width=2400;plate.height=1696
 const c=plate.getContext('2d')
 c.translate(1200,848);c.scale(unit,unit*depth)
 function ring(r,color,l){
  c.strokeStyle=color;c.lineWidth=l;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function flare(x,y,r,col){
  let g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,'#ec290000')
  rect(x-r,y-r,r*2,r*2,g)
 }
 function gear(x,y,r,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r)
  for(let i=0;i<24;i++){
   c.rotate(tau/24)
   rect(-.054,.84,.108,.15,'#100e17');rect(-.048,.85,.096,.12,'#64412c')
   rect(-.048,.95,.096,.018,'#cb8553')
   if(!(i%4)){
    rect(-.055,0,.11,.79,'#100e17');rect(-.035,0,.07,.79,'#704127')
    rect(-.009,0,.018,.79,'#ff7838')
   }
  }
  for(let [radius,tint,weight] of [[.8,'#100e17',.2],[.8,'#79472c',.14],[.86,'#da945a',.012],[.76,'#342126',.04],[.72,'#d58244',.014],[.22,'#140d17',.2],[.22,'#7f4926',.12],[.18,'#f58b45',.022]])ring(radius,tint,weight)
  for(let i=0;i<24;i++){
   c.rotate(tau/24);ringStud(0,.815,.018)
  }
  c.restore()
 }
 function ringStud(x,y,r){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle='#221721';c.fill()
  rect(x-r*.6,y-r,r*1.2,r*.7,'#e79f65')
 }
 rect(-23,-31,46,62,'#39131569')
 for(let i=0;i<4;i++){
  c.rotate(PI/2)
  for(const [a,h,color] of [[-1,2,'#160e19'],[-.93,1.86,'#613935'],[-.88,1.76,'#100b16'],[-.61,1.22,'#811e0e'],[-.48,.96,'#ed4810'],[-.27,.54,'#ffba3b']])rect(-14,13+a,28,h,color)
  for(let x=-13;x<=13;x+=.55){
   rect(x,12.27,.17,1.47,'#27151a')
   rect(x,12.35,.045,1.32,'#d7763e')
   if(sin(x*8)>.7)flare(x,13,5,'#ff4e0b70')
  }
  for(let x=-12;x<12;x+=1.5){
   rect(x,11.54,1.46,.6,'#100f19')
   rect(x,11.57,1.43,.5,'#513133')
   rect(x,12,1.43,.07,'#c77843')
   ringStud(x+.17,11.81,.065);ringStud(x+1.25,11.81,.065)
  }
  gear(9.1,9.1,3.7,0);gear(4.5,10.2,1.52,.12)
  for(let x of [-6,-2,2,6]){
   rect(x-.21,3,.42,8.5,'#1c1520')
   for(let d of [-.16,.15])rect(x+d,3,.04,8.5,'#905334')
   for(let y=3;y<11.4;y+=.3)rect(x-.1,y,.2,.04,'#ff682855')
  }
 }
 gear(0,0,3.75,.27)
 gear(3.73,-2.89,1.42,-.07);gear(-3.73,2.89,1.42,-.07)
 flare(0,0,2,'#ff61167d')
}
export function foundry(c,w,u,front=false,reduced=false){
 if(!plate)build()
 const now=w.run.altar||w.tick,cold=cooled(w.run,now)
 const age=now-w.run.since
 const {axis,centers,v}=lane(age)
 const vertical=axis==='x',width=span(cold,centers)
 c.save()
 c.scale(u,u*depth)
 if(!front)c.drawImage(plate,-1200/unit,-848/unit/depth,2400/unit,1696/unit/depth)
 sluices(c,w.run,now,cold,front,reduced)
 if(!vertical)c.rotate(PI/2)
 for(let x of centers){
  c.save();c.translate(x,0)
  if(v>=warnAt&&v<blast){
   const t=(v-warnAt)/(blast-warnAt)
   if(!front){
    c.fillStyle=cold?'#16ccb055':'#af1a2560';c.fillRect(-width,-12.3,width*2,24.6)
    c.fillStyle=cold?'#2bffff47':'#ff552057';c.fillRect(-width*t,-12.3,width*t*2,24.6)
    for(let y=-12;y<=12;y+=1.5){
     c.save();c.translate(0,y)
     if(cold){
      if(!vertical)c.rotate(-PI/2)
      // Frost, not a safe-zone shield: red spells still land here.
      c.beginPath();c.arc(0,0,.25,0,tau);c.fillStyle='#07303a';c.fill()
      c.strokeStyle='#c9fff5';c.lineWidth=.032
      c.beginPath()
      for(let j=0;j<6;j++){
       c.rotate(PI/3)
       c.moveTo(0,0);c.lineTo(0,.23)
       c.moveTo(-.064,.16);c.lineTo(0,.11);c.lineTo(.064,.16)
      }
      c.stroke()
      c.restore();continue
     }
     c.rotate(PI/4)
     c.fillStyle='#681e13';c.fillRect(-.23,-.23,.46,.46)
     c.fillStyle='#ffbf76';c.fillRect(-.08,-.08,.16,.16);c.restore()
    }
   }
   c.globalAlpha=front?.66:1
   c.strokeStyle=cold?'#8bffe6':t>.78?'#ffe490':'#ff5839';c.lineWidth=.053
   if(front)c.setLineDash([.26,.12])
   c.strokeRect(-width,-12.3,width*2,24.6)
  }else if(v>=blast&&!front){
   const t=(v-blast)/(cycle-blast),b=width*(1-t)
   let g=c.createLinearGradient(-width,0,width,0)
   for(let [stop,col] of cold?[[0,'#296ba200'],[.22,'#12eaea'],[.5,'#eafffc'],[.78,'#12eaea'],[1,'#296ba200']]:[[0,'#f32b0500'],[.24,'#ff570d'],[.5,'#ffffb9'],[.76,'#ff690a'],[1,'#e91e0600']])g.addColorStop(stop,col)
   c.globalAlpha=(cold?.7:1)*(1-t);c.fillStyle=g;c.fillRect(-width,-12,width*2,24)
   c.fillStyle='#fffed7'
   if(cold)crystals(c,vertical,t,reduced,width)
   else for(let j=0;j<90;j++){
    const y=j*.27-12,dx=sin(j*315.2)*.82,h=(1+cos(j*33+t*5))*b
    c.save()
    c.translate(dx,y)
    if(!vertical)c.rotate(-PI/2)
    c.rotate(sin(t*8+j)*.19)
    c.fillStyle=j%2?'#ffef8960':'#ff893d85'
    c.beginPath();c.moveTo(-.16,0);c.bezierCurveTo(-.36,-h*.6,.15,-h*.4,0,-h*1.6)
    c.bezierCurveTo(.05,-h,.36,-h*.7,.15,0);c.fill()
    c.fillStyle='#fff9be'
    c.fillRect(.06,-h-3*t*(1+sin(j*17)),.04,.04+.14*h)
    c.restore()
   }
  }
  c.restore()
 }
 c.restore()
}

export function release(){
 free(plate)
 plate=null
}

// Recessed brass iris with an enamel droplet. Keep the ring under bodies;
// the small signal above it remains legible through a shield wall.
function sluices(c,r,now,cold,front,reduced){
 const v=(now-r.since)%cycle
 for(const [i,[x,z]] of sockets.entries()){
  const spent=r.valves&(1<<i),open=!spent&&!cold&&v<blast&&!r.altar
  const age=r.socket===i?now-r.vent:Infinity
  c.save();c.translate(x,z)
  if(!front){
   const ring=(rad,col,l)=>{
    c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.arc(0,0,rad,0,tau);c.stroke()
   }
   ring(.55,'#130f19',1.08)
   ring(.86,'#795037',.32);ring(.94,'#e59e57',.036)
   ring(.77,'#25131a',.07);ring(.71,'#ffc477',.026)
   c.save()
   for(let j=0;j<12;j++){
    c.rotate(tau/12)
    c.fillStyle='#291824';c.fillRect(-.07,.8,.14,.17)
    c.fillStyle='#e8a15b';c.fillRect(-.04,.84,.08,.08)
    c.beginPath();c.moveTo(0,0);c.lineTo(.21,.65);c.lineTo(.43,.53);c.closePath()
    c.fillStyle=open?'#16848a':'#49312c';c.fill()
   }
   c.restore()
   if(open){
    ring(radius,'#a6ffe5',.052)
    const halo=c.createRadialGradient(0,0,.23,0,0,1.55)
    halo.addColorStop(0,'#34f7e4aa');halo.addColorStop(1,'#25ffed00')
    c.fillStyle=halo;c.fillRect(-1.55,-1.55,3.1,3.1)
    c.rotate(reduced?0:now*.017)
    for(let j=0;j<4;j++){
     c.rotate(PI/2)
     c.fillStyle='#fff6b7';c.beginPath();c.moveTo(-.18,1.36);c.lineTo(0,1.08);c.lineTo(.18,1.36);c.fill()
    }
   }
   if(age<30){
    const t=age/30
    c.globalAlpha=1-t;ring(reduced?1.15:1+(pulse-1)*t,'#bafff0',.15*(1-t))
    ring(reduced?1:1+1.65*t,'#18f3ed',.09*(1-t))
   }
  }else if(age<22){
   c.scale(1,1/depth)
   const t=age/22
   c.globalAlpha=1-t
   for(let j=0;j<22;j++){
    const angle=tau*j/22,d=reduced?pulse:1+(pulse-1)*(1-(1-t)**3)
    c.save();c.translate(cos(angle)*d,sin(angle)*d*depth)
    c.rotate(angle);c.fillStyle=j%2?'#76eaff':'#eeffeb'
    c.beginPath();c.moveTo(0,0);c.lineTo(-.46,-.05);c.lineTo(-.27,.045);c.fill()
    c.restore()
   }
  }else if(open){
   c.scale(1,1/depth)
   c.translate(0,reduced?-.46:-.46+sin(now*.084)*.08)
   c.scale(.81,.81)
   c.beginPath();c.moveTo(0,-.58);c.bezierCurveTo(-.12,-.25,-.68,.31,0,.39)
   c.bezierCurveTo(.68,.31,.12,-.25,0,-.58);c.closePath()
   c.fillStyle='#149daf';c.fill()
   c.lineWidth=.14;c.strokeStyle='#062331';c.stroke()
   c.lineWidth=.058;c.strokeStyle='#baffed';c.stroke()
   c.fillStyle='#fffbcb';c.beginPath();c.ellipse(-.115,.09,.057,.094,0,0,tau);c.fill()
  }
  c.restore()
 }
}

function crystals(c,vertical,t,reduced,width){
 const b=reduced?.6:1-t
 for(let i=0;i<53;i++){
  c.save()
  c.translate(sin(i*17.81)*.84*width,i*.46-12)
  if(!vertical)c.rotate(-PI/2)
  c.rotate(sin(i*2.46)*.49)
  const h=(.41+.34*cos(i*7.1))*b
  c.fillStyle='#49edffbb'
  c.beginPath();c.moveTo(0,0);c.lineTo(-.21,-h*.7);c.lineTo(0,-h*2.7);c.lineTo(.18,-h*.71);c.fill()
  c.fillStyle='#e5fff9'
  c.beginPath();c.moveTo(0,0);c.lineTo(-.12,-h*.8);c.lineTo(0,-h*2.7);c.fill()
  c.fillRect(.06,-h-(reduced?.26:t*2)*(1+sin(i*17)),.065,.12)
  c.restore()
 }
}
