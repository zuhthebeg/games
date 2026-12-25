import {reach,fuse,linger,skid,force} from './reverb.mjs'
import {free} from './budget.mjs'
// Repoussé bronze, enamel and cut glass. Painted as articulated pieces, with
// a single composited cutout for a keeper who slips behind the bell.
import {depth} from './sprites.mjs'
import {launch,recovery} from './carillon.mjs'
import {moves} from './martyr.mjs'
const {PI,sin,cos,max,min}=Math,tau=PI*2
const ink='#0d0a19',gold='#f9c56e',pale='#fff3c3',brass='#a66138',ox='#276566',red='#be2335'
const cache=new Map()
function path(c,d,fill,stroke=ink,width=2){
 let p=cache.get(d)
 if(!p){p=new Path2D(d);cache.set(d,p)}
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
}
function oval(c,x,y,r,h,fill,edge,width=1){
 c.beginPath();c.ellipse(x,y,r,h,0,0,tau)
 if(fill){c.fillStyle=fill;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function metal(c,w){
 const g=c.createLinearGradient(-w,0,w,0)
 for(const [stop,tone] of [[0,'#f19b41'],[.06,'#814528'],[.18,'#b67638'],[.25,'#fff8bf'],[.29,'#e2a246'],[.39,'#8e4225'],[.57,'#532136'],[.79,'#231828'],[.94,'#386566'],[1,'#b0ffdb']])g.addColorStop(stop,tone)
 return g
}
const plates=[]
function wing(heat){
 const img=document.createElement('canvas')
 img.width=420;img.height=360
 const c=img.getContext('2d')
 c.scale(2,2);c.translate(15,135)
 const jewel=heat?'#ff7241':'#74ffe0',shade=heat?'#952032':ox
 // Each pinion is a lancet window with a lead rib and blade at the tip.
 for(let i=5;i>=0;i--){
  c.save();c.rotate(-.61+i*.151)
  c.scale(1-i*.093,1)
  path(c,'M-5 0Q44 -38 118 -21L183 -34L140 -5L72 9L54 18Z',metal(c,167),ink,4)
  path(c,'M12 -1L70 -20L129 -16L171 -29L127 -9L56 6Z',shade,ink,2)
  path(c,'M35 -2L70 -20L114 -13L66 0Z',jewel,ink,2)
  path(c,'M68 -17L88 -12L73 -6L79 -11Z',pale,null)
  path(c,'M80 -2L131 -12L168 -27L130 -6Z',gold,null)
  path(c,'M28 -11Q76 -35 122 -20L169 -30',null,pale,2)
  for(let j=0;j<3;j++)oval(c,23+11*j,-4-j*3,2,2,gold,ink)
  c.restore()
 }
 path(c,'M0 8L5 -35L27 -14L79 -47L51 -8L89 -12L39 14L30 25Z',metal(c,96))
 path(c,'M6 3L14 -18L27 -9L63 -34L33 6Z',ink,gold)
 oval(c,20,0,13,13,shade,gold,2)
 path(c,'M8 -2Q19 -13 32 -2Q20 9 8 -2Z',jewel)
 oval(c,20,-2,3,6,ink)
 return img
}
function chasuble(){
 const img=document.createElement('canvas')
 img.width=360;img.height=480
 const c=img.getContext('2d')
 c.scale(2,2);c.translate(90,230);c.lineJoin='round'
 const bronze=metal(c,70)
 // Flared bell with weathered chasing and engraved skirt.
 path(c,'M-69 -20Q-47 -39 -45 -86Q-41 -128 0 -129Q41 -128 45 -86Q47 -39 69 -20Q0 10 -69 -20Z',bronze,ink,4)
 for(let s of [-1,1]){
  c.save();c.scale(s,1)
  path(c,'M29 -86L37 -68L40 -48L54 -33L25 -28L24 -57Z','#112232b5',ink)
  path(c,'M31 -73L36 -47L45 -36L31 -34L36 -40Z',ox,gold,1)
  path(c,'M44 -83Q47 -43 57 -37L51 -58L49 -78Z',gold,null)
  path(c,'M18 -64L16 -43L23 -36L18 -24L20 -37L13 -42Z',ink,null)
  c.restore()
 }
 for(let i=0;i<80;i++){
  const a=i*441.3
  c.fillStyle=i%3?'#220d2254':'#ffe8a343';c.fillRect(44*sin(a),-40-43*cos(a)*cos(a),1+i%5,1)
 }
 path(c,'M-55 -39Q0 -16 55 -39L61 -31Q0 -9 -61 -31Z',bronze)
 path(c,'M-68 -26Q0 -4 68 -26L76 -15Q0 13 -76 -15Z',bronze)
 path(c,'M-68 -26Q0 -4 68 -26',null,pale,2)
 oval(c,0,-15,75,14,ink,brass,3)
 oval(c,0,-14,63,10,'#59102b','#ff882b',2)
 for(let i=-6;i<=6;i++)oval(c,i*8,-25-i*i*.29,1.5,2,pale)
 // Garnet mantle, double pauldrons, closed iron mask and mitre.
 path(c,'M-57 -123L0 -143L57 -123L34 -77L11 -49L0 -18L-11 -49L-34 -77Z','#421128',ink,4)
 for(let s of [-1,1]){
  c.save();c.scale(s,1)
  path(c,'M0 -122L50 -126L37 -94L5 -55L23 -98Z',red,null)
  path(c,'M50 -120L21 -68L0 -35L23 -87Z',brass,gold,1)
  path(c,'M15 -144L46 -156L64 -125L47 -116L26 -98Z',bronze)
  path(c,'M27 -139L43 -148L57 -126L41 -121L49 -128L42 -140Z',ink,gold,1.6)
  path(c,'M27 -145L32 -176L46 -156L64 -164L58 -133L45 -151Z',bronze,ink,2)
  path(c,'M24 -135L22 -117L6 -94L16 -130Z',gold)
  c.restore()
 }
 path(c,'M-24 -152L-26 -174L0 -195L26 -174L24 -152L0 -112Z',ink,brass,4)
 path(c,'M-22 -171L0 -219L22 -171L0 -140Z',metal(c,22))
 path(c,'M-13 -172L0 -209L13 -172L0 -154Z',ink,gold,2)
 path(c,'M0 -192L6 -174L0 -164L-6 -174Z','#80ffe6',null)
 path(c,'M-24 -159L-14 -135L0 -119L14 -135L24 -159L5 -147L0 -126L-5 -147Z',metal(c,23))
 path(c,'M-18 -155L-4 -150L-8 -146ZM18 -155L4 -150L8 -146Z',pale,null)
 return img
}
let body,layer
// Airborne pose and wake use the host's cast clock. The bronze shell
// compresses before launch and the clapper stays close to the shadow.
function flight(f,reduced){
 if(f.phase!=='wind'||!moves[f.pattern]?.leap)return 0
 const t=f.stroke??f.wait
 if(t>=launch)return 0
 const h=t>10?1-((t-10)/(launch-10))**2:1-((10-t)/10)**2
 return h*(reduced?.24:1)
}
function wake(c,f,u,h){
 const t=f.stroke??f.wait
 const a=f.heading,dx=cos(a),dz=sin(a)*depth
 c.save();c.translate(f.x*u,f.z*u*depth);c.scale(u,u)
 // Needle tips shed from the enamel, then fall away in the slipstream.
 for(let i=0;i<20;i++){
  const v=((launch-t)*.069+i*.618)%1,side=i%2?-1:1
  const x=(.55+1.6*v)*side-dx*v*1.74
  const y=-h-1.9+v*v*1.86-dz*v
  c.save();c.translate(x,y)
  c.globalAlpha=.89*h*(1-v)
  c.rotate(-side*(.48+v*.61)-dx*.3)
  c.scale(.7+sin(i)*.35,.86+cos(i)*.45)
  path(c,'M0 -.48L.091 -.12L.04 .15L0 .53L-.055 .09L-.08 -.18Z',i%3?gold:'#ff4a29',ink,.026)
  path(c,'M0 -.48L0 .24L-.055 .09L-.08 -.18Z',pale,null)
  c.restore()
 }
 if(t<11){
  for(const s of [-1,1]){
   c.save();c.scale(s,1)
   c.globalAlpha=.74*sin(t*PI/11)
   for(let i=0;i<5;i++){
    c.translate(.44,-.13)
    path(c,'M0 -.6L-.044 -2.3L.28 -6.4L.057 -2.3Z',i%2?gold:'#ff6938',null)
   }
   c.restore()
  }
 }
 c.restore()
}
function angel(c,f,t,h,moon,bloom){
 const q=f.dead?f.time/.56:0,cast=f.phase==='wind',m=moves[f.pattern]
 const v=cast?1-f.wait/m.wind:0,heat=f.open||0,leap=cast&&m.leap
 const flare=heat===2?'#ff4427':heat?'#ffb837':'#71ffe1'
 const open=!cast&&f.pattern
 if(!body)body=chasuble()
 const clock=f.stroke??f.wait
 const drop=leap?min(1,v*2,clock/9):0
 const fold=leap?min(1,(launch+6-clock)/10)*min(1,clock/6):0
 const tuck=max(0,fold),snap=f.snap||0
 const recoil=open?max(0,1-(recovery(m,moon)-clock)/20):0
 c.translate(t-f.struck<4&&f.struck>0?sin(t*3)*3:0,-18+4*sin(t*.063)-drop*29+recoil*14)
 c.scale(1+.18*q+.06*recoil-.06*h,1-.6*q-.13*recoil-.13*h)
 glow(c,0,-142,170,flare+'72')
 c.save();c.translate(0,-148);c.rotate(t*.004*(heat+1))
 for(const r of [57,61,70,78])oval(c,0,0,r,r,null,r===70?flare:gold,r===61?3:1)
 for(let i=0;i<36;i++){
  c.rotate(tau/36)
  if(i%3===0)path(c,'M0 -67L-6 -80L0 -103L6 -80Z',i%2?flare:gold,ink)
  else path(c,'M0 -66V-86',null,gold,1.5)
 }
 c.restore()
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(36,-135)
  for(let i=2;i>=0;i--){
   if(i>heat)continue
   c.save()
   if(i===heat&&bloom<1){
    // A new pair unfolds from the shoulder, overshoots and settles.
    const snap=1-(1-bloom)**3+sin(bloom*PI)*.15
    c.globalAlpha=min(1,bloom*4)
    c.rotate(.9*(1-snap))
    c.scale(.09+.91*snap,.46+.54*snap)
   }
   c.rotate(.23+sin(.045*t+i)*.117+i*.72-v*.48+recoil*.35+snap*(.42-i*.12)+q*i-tuck*(.46+.15*i))
   c.translate(q*170+snap*8,0)
   c.scale((1-i*.12)*(1-.27*tuck-.11*snap),1-i*.1)
   const n=+(heat===2||i===1)
   plates[n]??=wing(n)
   c.drawImage(plates[n],-15,-135,210,180)
   c.restore()
  }
  c.restore()
 }
 c.rotate(sin(t*.04)*(.026+v*.11)+q*.4+h*cos(f.heading)*.18+snap*.11)
 c.drawImage(body,-90,-230,180,240)
 // Suspended clapper and aperture move in opposite directions on impact.
 const x=sin(t*.09)*17-h*cos(f.heading)*18-snap*22
 const bob=-6+10*recoil+h*40
 c.beginPath();c.moveTo(0,-51);c.lineTo(x,bob)
 c.lineWidth=6;c.strokeStyle=ink;c.stroke()
 c.lineWidth=2;c.strokeStyle=gold;c.stroke()
 c.save();c.translate(x,bob)
 oval(c,0,0,11,12,metal(c,11),ink,2)
 oval(c,-3,-1,4,6,pale)
 c.restore()
 const r=open?25:13
 glow(c,0,-78,r*2.8,open?'#ff3520ed':flare+'84')
 oval(c,0,-78,r,r+4,ink,gold,3)
 oval(c,0,-78,r-4,r,open?'#fc4327':ox,brass,2)
 path(c,'M0 -97L9 -78L0 -58L-9 -78Z',open?pale:flare,ink)
 glow(c,0,-78,r*1.6,open?'#ffc32abf':flare+'80')
 if(cast)glow(c,0,-149,19+v*21,'#ff4227cd')
 if(t-f.struck<5&&f.struck>0)glow(c,0,-52,88,'#fffec7ea')
}
export function seraph(c,f,t,u,hero,moon,reduced,wings){
 const h=flight(f,reduced),lift=h*1.13
 if(h&&!reduced)wake(c,f,u,h)
 if(!layer){
  layer=document.createElement('canvas')
  layer.width=820;layer.height=680
 }
 const g=layer.getContext('2d')
 g.clearRect(0,0,820,680)
 g.save();g.translate(410,610);g.scale(1.65,1.65)
 const bloom=!reduced&&!f.dead&&wings?min(1,max(0,t-wings)/24):1
 angel(g,f,t,h,moon,bloom);g.restore()
 const x=410+(hero.x-f.x)*50*1.65,y=610+((hero.z-f.z)*depth-.9+lift)*50*1.65
 if(x>-100&&x<920&&y>-100&&y<750){
  const fade=g.createRadialGradient(x,y,37,x,y,138)
  fade.addColorStop(0,'#000e');fade.addColorStop(.58,'#0009');fade.addColorStop(1,'#0000')
  g.save();g.globalCompositeOperation='destination-out';g.fillStyle=fade;g.fillRect(0,0,820,680);g.restore()
 }
 const k=u/(50*1.65)
 c.save();c.globalAlpha=f.dead?max(0,1-f.time/.56):1
 c.drawImage(layer,f.x*u-410*k,(f.z*depth-lift)*u-610*k,820*k,680*k)
 c.restore()
}
export function sentence(c,f,u,above=false,moon=false,reduced=false){
 if(f.dead||!f.pattern)return
 const m=moves[f.pattern],cast=f.phase==='wind'
 const elapsed=recovery(m,moon)-f.wait
 // Leap shock fronts pass underneath the keeper; lanes stay over the wings.
 if(!cast&&(elapsed>=19||(m.leap?above:!above)))return
 const v=cast?1-f.wait/m.wind:1
 c.save();c.translate(f.tx*u,f.tz*u*depth);c.scale(u,u*depth)
 c.globalAlpha=cast?1:1-elapsed/19
 const p=new Path2D()
 if(m.beams){
  c.rotate(f.heading)
  for(let i=0;i<m.beams;i++){
   const a=i*PI/m.beams
   const lane=new Path2D()
   lane.rect(-38,-m.width,76,m.width*2)
   p.addPath(lane,new DOMMatrix().rotate(a*180/PI))
  }
 }else{
  p.arc(0,0,m.r,0,tau)
  if(m.inner){p.moveTo(m.inner,0);p.arc(0,0,m.inner,0,tau,true)}
 }
 if(!above&&cast){
  c.fillStyle='#37071cbe';c.fill(p)
  c.strokeStyle='#48071b';c.lineWidth=.17;c.stroke(p)
  c.globalAlpha=.25+.47*v
  c.fillStyle='#ff3623'
  // Never paint the safe eye red, even at the start of the countdown.
  if(m.inner){
   c.beginPath();c.arc(0,0,m.inner+(m.r-m.inner)*v,0,tau)
   c.moveTo(m.inner,0);c.arc(0,0,m.inner,0,tau,true);c.fill()
  }else{
   c.scale(.01+.99*v,.01+.99*v);c.fill(p)
  }
 }else{
  c.strokeStyle=cast&&f.wait>13?'#ff6151':'#fff4a0';c.lineWidth=cast?.056:.21;c.stroke(p)
  if(!cast){
   c.fillStyle='#ff8c463d';c.fill(p)
   if(m.leap&&!reduced){
    const k=elapsed/19
    c.save()
    for(let i=0;i<18;i++){
     c.rotate(tau/18)
     c.save()
     c.translate(0,-m.r*(.46+.5*Math.sqrt(k)))
     c.scale(.87+.25*cos(i*7),(.61+.4*sin(i*5))*(1-k))
     path(c,'M0 -.86L.18 -.29L0 .24L-.12 -.33Z','#ef5929',ink,.035)
     path(c,'M0 -.86L0 .24L-.12 -.33Z',pale,null)
     c.restore()
    }
    c.restore()
   }
   c.strokeStyle='#ffffb4';c.lineWidth=.08
   if(m.beams){
    for(let i=0;i<m.beams;i++){
     c.beginPath();c.moveTo(-36,0);c.lineTo(36,0);c.stroke();c.rotate(PI/m.beams)
    }
   }else oval(c,0,0,m.r*.88,m.r*.88,null,pale,.065)
  }else if(m.leap){
   if(f.wait<=launch){
    c.save()
    c.globalAlpha=.32+.58*(1-f.wait/launch)
    oval(c,0,0,m.r+.1,m.r+.1,null,gold,.035)
    c.restore()
   }
   c.rotate(reduced?0:v*PI)
   for(let i=0;i<6;i++){
    c.rotate(tau/6);path(c,'M0 2.1L-.22 2.59L0 2.42L.22 2.59Z',gold,ink,.04)
   }
  }
 }
 c.restore()
}

let clock
function horologe(){
 const img=document.createElement('canvas')
 img.width=img.height=1600
 const c=img.getContext('2d')
 c.translate(800,800)
 oval(c,0,0,783,783,'#120918b8',brass,6)
 for(let r of [202,210,232,410,430,544,559,640,678,716,730,764])oval(c,0,0,r,r,null,r===678?'#ff773d':gold,r%4?2:4)
 c.textAlign='center';c.font='bold 48px serif';c.fillStyle=gold
 for(let i=0;i<12;i++){
  c.rotate(tau/12)
  path(c,'M0 -216L-101 -452L0 -541L101 -452Z',i%2?'#51424388':'#04495395',brass,4)
  path(c,'M0 -255L-38 -411L0 -472L38 -411Z',ink,brass,2)
  path(c,'M0 -308L0 -413L21 -408Z',ox,null)
  path(c,'M0 -648Q-57 -676 -151 -648Q-50 -692 0 -689Q50 -692 151 -648Q57 -676 0 -648Z',brass,gold,2)
  c.fillStyle=gold;c.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i],0,-584)
  c.save()
  for(let j=0;j<10;j++){
   c.rotate(tau/120)
   path(c,j%5?'M0 -720L0 -745':'M0 -720L-7 -745L0 -762L7 -745Z',gold,gold,3)
  }
  c.restore()
 }
 return img
}
export function tower(c,w,u){
 clock??=horologe()
 c.save();c.scale(u,u*depth)
 c.fillStyle='#310c1899';c.fillRect(-50,-50,100,100)
 c.globalAlpha=.7;c.drawImage(clock,-12,-12,24,24)
 const phase=w.foes[0]?.open||0
 c.rotate(w.tick*.0015)
 for(let j=0;j<2;j++){
  path(c,'M0 2L-.16 -6L-.42 -7L0 -9L.42 -7L.16 -6Z',ink,brass,.068)
  c.rotate(w.tick*.009);c.scale(.8,.8)
 }
 oval(c,0,0,.74,.74,ink,gold,.07)
 c.restore()
 c.save();c.scale(u,u*depth)
 for(let i=0;i<12;i++){
  c.rotate(PI/6)
  glow(c,0,10.9,2+.47*sin(i*16+w.tick*.051),phase===2?'#fe4b1acc':'#fea24780')
 }
 c.restore()
}

export function release(){
 free(body,layer,clock,...plates)
 body=layer=clock=null;plates.length=0
}

// The dial breaks free of the floor and the sun rises through the aperture.
// All peers run the transition locally, including a keeper outside the tower
// camera and a late peer who received only the terminal snapshot.
export const sunrise=1.75
export function lastBell(c,W,H,x,y,t,red,reduced){
 const ramp=(lo,hi)=>{
  const k=max(0,min(1,(t-lo)/(hi-lo)))
  return k*k*(3-2*k)
 }
 const light=ramp(.12,1.54),fade=ramp(.22,1.1),lift=reduced?1:ramp(.24,1.42)
 const cx=x+(W*.5-x)*lift,cy=y+(H*.41-y)*lift
 const r=min(W,H)*(.025+.114*light)
 const tone=red?'#fc664f':'#ffc167'
 c.save()
 c.globalAlpha=fade*(reduced?.56:.89)
 const sky=c.createLinearGradient(0,0,0,H)
 for(const [k,v] of [[0,'#130e24'],[.31,red?'#8b143c':'#9b3847'],[.46,tone],[.68,'#421f38'],[1,ink]])sky.addColorStop(k,v)
 c.fillStyle=sky;c.fillRect(0,0,W,H)
 c.translate(cx,cy)
 c.globalAlpha=light
 glow(c,0,0,r*4,tone)
 c.save()
 c.rotate(reduced?0:-.6+.6*lift)
 for(let i=0;i<48;i++){
  c.rotate(PI/24)
  const edge=r*(i%4?1.4:2.55)
  c.fillStyle=i%4?'#fff5b3b0':'#fff5ca'
  c.beginPath();c.moveTo(-.026*r,-r*1.13);c.lineTo(0,-edge);c.lineTo(.026*r,-r*1.13);c.fill()
 }
 c.restore()
 for(const k of [1.065,1.12])oval(c,0,0,r*k,r*k,null,pale,1)
 oval(c,0,0,r,r,pale)
 if(!reduced){
  // Broken hour marks turn into silhouettes of a departing flock.
  for(let i=0;i<22;i++){
   const u=ramp(.08+.024*i,1.55+.018*i)
   const a=i*2.4,dx=cos(a),dy=sin(a)
   c.save()
   c.globalAlpha=fade
   c.translate(dx*(r*1.4+W*.37*u),dy*r*1.45-H*u*u*(.08+.14*sin(i*3)**2))
   c.rotate(dx*.22+dy*(1-u)*3)
   const k=.45+u*.45+.19*cos(a)
   c.scale(k,k)
   if(u<.37)path(c,'M0 -12L4 -3L0 6L-3 -3Z',gold,ink,1)
   else{
    const flap=sin(t*13+i)
    for(const s of [-1,1]){
     c.save();c.scale(s,1)
     c.beginPath();c.moveTo(-1,3)
     c.quadraticCurveTo(5,-6,15,-6*flap)
     c.quadraticCurveTo(6,-1-2*flap,0,6)
     c.fillStyle=ink;c.fill();c.restore()
    }
   }
   c.restore()
  }
 }
 c.restore()
}

// An iron crown turns inside-out. Red enamel fills the cracks; at the
// strike, the vanes shear radially outwards in the knockback direction.
// A successful answer pulls the very same pieces into the bell in blue.
export function backlash(c,w,u,front,reduced){
 const s=w.run?.scar
 if(!s)return
 const t=w.tick-(s.broken??s.at),cast=t<0,v=cast?max(0,1+t/fuse):1
 const q=max(0,min(1,t/linger)),linked=s.broken
 const light=linked?'#9bfff6':t<-12?'#ffc26f':'#fff5ac'
 const edge=linked?'#31cfdf':'#ff3429'
 c.save()
 c.translate(s.x*u,s.z*u*depth)
 c.scale(u,u*depth)
 c.globalAlpha=1-q
 if(!front){
  const g=c.createRadialGradient(0,0,0,0,0,reach)
  g.addColorStop(0,cast?'#4708246e':'#fffbdc89')
  g.addColorStop(.78,linked?'#008dae9e':cast?'#c4100b9e':'#ff9f2999')
  g.addColorStop(1,linked?'#47f0eee8':'#ff1f21ef')
  oval(c,0,0,reach,reach,g,ink,.17)
  for(let i=0;i<12;i++){
   c.rotate(tau/12)
   c.save()
   c.scale(.9,.4+.58*v)
   path(c,'M0 .16L.23 1.28L.05 1.15L.18 1.74L-.02 2.59L-.14 1.8L-.03 1.32Z',edge,'#2c0b19',.05)
   path(c,'M0 .18L.12 1.18L0 1L.04 1.81L-.02 2.59L-.04 1.72Z',light,null)
   c.restore()
  }
 }else{
  oval(c,0,0,reach,reach,null,ink,.13)
  oval(c,0,0,reach,reach,null,edge,.078)
  c.beginPath();c.arc(0,0,reach,-PI/2,tau*v-PI/2)
  c.lineWidth=.064;c.strokeStyle=light;c.stroke()
  if(!cast&&!reduced){
   const r=linked?reach*(1-q)**2:reach*(.42+1.08*Math.sqrt(q))
   oval(c,0,0,r,r,null,light,.1*(1-q))
  }
  for(let i=0;i<12;i++){
   c.rotate(tau/12)
   c.save()
   const spread=reduced?0:linked?-2.36*q:1.76*q
   c.translate(0,reach+spread)
   if(!cast&&!reduced)c.rotate((i%2?1:-1)*q*2)
   c.scale(.88,cast?.59+.5*v:1.6-q)
   path(c,'M0 .01L-.27 -.5L0 -.39L.27 -.5Z',edge,ink,.062)
   path(c,'M0 .01L0 -.39L.27 -.5Z',light,null)
   if(!cast&&!reduced)path(c,'M0 -.22L.06 -.55L0 -1.44L-.06 -.55Z',light,null)
   c.restore()
  }
 }
 c.restore()
}

// Two tapering grooves in the brass behind each struck boot. Use the
// same fading impulse as the host, not a screen-distance velocity guess.
export function scrape(c,w,u,reduced){
 const s=w.run?.scar
 if(reduced||!s?.swept)return
 const age=w.tick-s.at,t=min(skid,age)
 if(t<=0)return
 const d=force*t*(2*skid-t+1)*.5
 for(const [i,p] of w.players.entries()){
  if(!(s.swept&1<<i)||!p.hp||p.away)continue
  c.save()
  c.translate(p.x*u,p.z*depth*u)
  c.scale(u,u*depth)
  c.rotate(Math.atan2(p.z-s.z,p.x-s.x))
  c.globalAlpha=min(1,(linger-age)/10)
  for(const side of [-1,1]){
   c.save()
   c.scale(d,side)
   path(c,'M0 .06L-1 .26L-.27 .32L0 .25Z','#2d0e22',null)
   path(c,'M0 .14L-1 .26L-.24 .24L0 .27Z','#ff6424',null)
   path(c,'M0 .18L-.76 .26L0 .22Z',pale,null)
   c.restore()
  }
  c.restore()
  for(let j=0;j<6;j++){
   const a=j*1.61+i*4,dx=cos(a)*.37,dz=sin(a)*.39
   const h=.15+((age+5*j)%11)*.067
   c.save()
   c.translate((p.x+dx)*u,((p.z+dz)*depth-h)*u)
   c.scale(u,u)
   c.globalAlpha=(1-h)*min(1,(linger-age)/6)
   c.rotate(a+age*.26)
   path(c,'M-.044 -.17L.067 -.03L0 .12L-.06 .02Z',j%2?gold:pale,ink,.015)
   c.restore()
  }
 }
}
