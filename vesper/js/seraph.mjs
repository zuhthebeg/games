import {free} from './budget.mjs'
// Repoussé bronze, enamel and cut glass. Painted as articulated pieces, with
// a single composited cutout for a keeper who slips behind the bell.
import {depth} from './sprites.mjs'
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
function angel(c,f,t){
 const q=f.dead?f.time/.56:0,cast=f.phase==='wind',m=moves[f.pattern]
 const v=cast?1-f.wait/m.wind:0,heat=f.open||0,leap=cast&&m.leap
 const flare=heat===2?'#ff4427':heat?'#ffb837':'#71ffe1'
 const open=!cast&&f.pattern
 if(!body)body=chasuble()
 const drop=leap?min(1,v*2):0
 const recoil=open?max(0,1-(m.rest-f.wait)/20):0
 c.translate(t-f.struck<4&&f.struck>0?sin(t*3)*3:0,-18+4*sin(t*.063)-drop*29+recoil*14)
 c.scale(1+.18*q,1-.6*q)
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
   if(i>heat&&!q)continue
   c.save()
   c.rotate(.23+sin(.045*t+i)*.117+i*.55-v*.55+recoil*.35+q*i)
   c.translate(q*170,0)
   c.scale(1-i*.18,1-i*.1)
   const n=+(heat===2||i===1)
   plates[n]??=wing(n)
   c.drawImage(plates[n],-15,-135,210,180)
   c.restore()
  }
  c.restore()
 }
 c.rotate(sin(t*.04)*(.026+v*.11)+q*.4)
 c.drawImage(body,-90,-230,180,240)
 // Suspended clapper and aperture move in opposite directions on impact.
 const x=sin(t*.09)*17
 path(c,'M0 -51V-15',null,ink,7)
 c.save();c.translate(x,-6+10*recoil)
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
export function seraph(c,f,t,u,hero){
 if(!layer){
  layer=document.createElement('canvas')
  layer.width=820;layer.height=640
 }
 const g=layer.getContext('2d')
 g.clearRect(0,0,820,640)
 g.save();g.translate(410,570);g.scale(1.65,1.65)
 angel(g,f,t);g.restore()
 const x=410+(hero.x-f.x)*50*1.65,y=570+((hero.z-f.z)*depth-.9)*50*1.65
 if(x>-100&&x<920&&y>-100&&y<710){
  const fade=g.createRadialGradient(x,y,37,x,y,138)
  fade.addColorStop(0,'#000e');fade.addColorStop(.58,'#0009');fade.addColorStop(1,'#0000')
  g.save();g.globalCompositeOperation='destination-out';g.fillStyle=fade;g.fillRect(0,0,820,640);g.restore()
 }
 const k=u/(50*1.65)
 c.save();c.globalAlpha=f.dead?max(0,1-f.time/.56):1
 c.drawImage(layer,f.x*u-410*k,f.z*u*depth-570*k,820*k,640*k)
 c.restore()
}
export function sentence(c,f,u,above=false){
 if(f.dead||!f.pattern)return
 const m=moves[f.pattern],cast=f.phase==='wind'
 const elapsed=m.rest-f.wait
 if(!cast&&(elapsed>=19||!above))return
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
 if(!above){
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
   c.fillStyle='#ff8c4659';c.fill(p)
   c.strokeStyle='#ffffb4';c.lineWidth=.08
   if(m.beams){
    for(let i=0;i<m.beams;i++){
     c.beginPath();c.moveTo(-36,0);c.lineTo(36,0);c.stroke();c.rotate(PI/m.beams)
    }
   }else oval(c,0,0,m.r*.88,m.r*.88,null,pale,.065)
  }else if(m.leap){
   c.rotate(v*PI)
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
