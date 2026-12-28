import * as T from 'three'
import {PI,TAU,transform} from './forge.mjs'
import {route} from './sim.mjs'
export const palette=[0xffaf32,0x4af9f4,0xff7799,0xc0a0ff]
export const hex=c=>'#'+c.toString(16).padStart(6,'0')
const steel=0x466076,brass=0xe18a27,rubber=0x142138,black=0x091321,white=0xfff0cc,
 glass=0x082d46,ice=0x73faff,gold=0xffc042,red=0xff4320
function suit(b,c){
 // Pressurised suit, weight belt, twin stage cylinders and air manifold.
 b.ball(c,0,1.04,0,.375,.486,.265,-.09,16)
 b.ball(rubber,0,.756,0,.36,.242,.264,-.36)
 b.cyl(steel,0,.839,0,.349,.134,.343,-.75)
 b.box(brass,0,.84,.324,.193,.119,.052,-.45)
 b.box(rubber,0,1.115,-.29,.62,.76,.28,-.64)
 for(const s of [-1,1]){
  b.ball(c,s*.35,1.253,0,.186,.21,.215,-.26,12)
  b.cyl(white,s*.349,1.226,0,.194,.072,.195,-.22,12,0,0,s*.18)
  b.box(rubber,s*.21,1.11,.212,.11,.59,.079,-.2,0,0,-s*.21)
  b.box(steel,s*.215,1.112,.266,.143,.113,.049,-.76)
  b.box(gold,s*.22,1.147,.295,.069,.034,.033,.8)
  b.box(steel,s*.321,.819,.109,.127,.18,.203,-.5)
  b.cyl(0xe0d6ae,s*.166,1.127,-.397,.133,.692,.133,-.65)
  for(const j of [-1,1]){
   b.ball(brass,s*.166,1.127+j*.342,-.397,.132,.106,.132,-.68)
   b.cyl(rubber,s*.166,1.127+j*.192,-.397,.144,.079,.144,-.15)
  }
  b.cyl(steel,s*.166,1.587,-.397,.053,.137,.053,-.75)
  b.tube(black,[[s*.166,1.63,-.396],[s*.36,1.57,-.336],[s*.425,1.49,.037],[s*.279,1.468,.207]],.041)
 }
 b.box(glass,0,1.147,.29,.277,.241,.096,-.52)
 for(let i=-1;i<2;i++)b.box(ice,i*.066,1.16,.343,.042,.12,.012,1)
 b.cyl(brass,0,1.42,0,.406,.124,.354,-.68,24)
 b.hoop(white,0,1.48,0,.361,.033,.33)
}
function helmet(b,c){
 b.ball(c,0,0,0,.399,.402,.383,-.35,22)
 b.ball(brass,0,.005,.145,.405,.319,.32,-.7,20)
 b.ball(black,0,.005,.174,.383,.293,.327,-.35,20)
 b.ball(glass,0,.016,.196,.36,.258,.334,-1,24)
 b.ball(0x32acbe,0,.091,.226,.328,.156,.294,-.75,20)
 b.ball(0xc0ffff,-.088,.147,.466,.146,.024,.03,.91,12,-.17,.27,.07)
 b.hoop(brass,0,0,0,.391,.023,-.65,0)
 for(const s of [-1,1]){
  b.cyl(rubber,s*.388,-.008,0,.14,.102,.142,-.55,12,0,0,PI/2)
  b.cyl(brass,s*.443,-.008,0,.094,.03,.094,-.7,10,0,0,PI/2)
  b.box(ice,s*.465,.007,0,.011,.056,.083,1)
  for(let k=-1;k<2;k++)b.ball(white,s*.323,k*.131,.322-Math.abs(k)*.063,.022,.022,.022,-.6,6)
 }
 b.box(rubber,0,.351,.1,.239,.129,.222,-.3)
 b.box(white,0,.367,.22,.17,.068,.017,1)
 b.box(steel,0,-.252,.321,.162,.095,.106,-.47)
}
function leg(b){
 b.rod(brass,[0,0,0],[0,-.366,.034],.156,.139,-.25,10)
 b.ball(rubber,0,-.36,.04,.154,.141,.161)
 b.box(steel,0,-.364,.172,.195,.178,.063,-.59)
 b.cyl(rubber,0,-.523,.039,.148,.243,.127,-.4,10)
 b.cyl(white,0,-.495,.039,.151,.065,.152,-.07,10)
 b.ball(steel,0,-.681,.102,.161,.125,.227,-.47)
 b.box(black,0,-.741,.109,.303,.101,.411)
}
function gun(b){
 b.rod(rubber,[.376,1.221,0],[.469,.993,.163],.157,.115)
 b.rod(brass,[.469,.997,.163],[.401,1.142,.48],.12,.136,-.35)
 b.rod(rubber,[-.369,1.24,0],[-.348,1.054,.295],.149,.121)
 b.rod(brass,[-.348,1.05,.295],[.15,1.107,.634],.125,.123,-.3)
 b.ball(black,.157,1.108,.636,.151,.15,.145)
 b.box(ironBlue,.295,1.221,.555,.334,.274,.731,-.55)
 b.box(brass,.295,1.343,.476,.36,.148,.46,-.66)
 b.box(ice,.295,1.434,.521,.135,.031,.325,1)
 for(const s of [-1,1]){
  b.cyl(steel,.292+s*.105,1.232,.988,.099,.448,.092,-.81,10,PI/2)
  b.cyl(ice,.292+s*.105,1.232,1.193,.102,.045,.102,1,10,PI/2)
 }
 b.box(rubber,.294,1.233,1.108,.456,.228,.117,-.24)
 b.tube(black,[[.453,1.238,.36],[.576,.792,.219],[.44,.708,-.305],[.18,.873,-.388]],.034)
}
const ironBlue=0x263e53
const shells=[0xd33124,0x692faf,0x265394,0xe8641a,0x492557]
const fire=[0xff863d,0xff69ef,0x48f4ff,0xffe044,0xff4279]
function beast(b,k){
 const c=shells[k],f=fire[k]
 b.ball(black,0,.437,0,.56,.321,.534,-.52,10)
 if(k===1){
  b.ball(c,0,.694,-.194,.58,.587,.723,-.55)
  for(let i=0;i<3;i++)b.hoop(i===1?f:rubber,0,.846+i*.14,-.22,.516-i*.081,.044,i===1?1:-.5,PI/2,0,12)
  b.cyl(black,0,1.233,-.196,.27,.215,.313,0,10)
  b.cyl(f,0,1.36,-.196,.165,.024,.163,1,10)
 }else if(k===3){
  b.ball(f,0,.626,0,.454,.473,.46,1)
  for(let i=0;i<7;i++){
   const a=TAU*i/7
   b.rod(c,[0,.517,0],[Math.sin(a)*.85,.96,Math.cos(a)*.85],.179,.007,-.56,5)
  }
 }else{
  for(let j=0;j<4;j++){
   const w=[.45,.67,.61,.46][j],z=j*.256-.417
   b.ball(c,0,.641,z,w,.224+j*.034,.32,-.54,10,-.22)
   b.ball(f,0,.856+j*.03,z,.074,.071,.112,.92,6)
   for(const s of [-1,1])b.rod(c,[s*w*.66,.66,z],[s*(w+.164),.935,z-.18],.138,.007,-.33,5)
  }
 }
 for(const s of [-1,1]){
  b.ball(black,s*.246,.576,.474,.206,.14,.106,0,7)
  b.ball(f,s*.244,.59,.552,.146,.067,.055,1,8,0,0,s*.34)
  b.rod(white,[s*.251,.452,.523],[s*.103,.246,.7],.086,.008,-.36,6)
  if(k===2||k===4){
   b.ball(c,s*.465,.76,.55,.405,.49,.259,-.8,8,0,s*.38)
   b.rod(f,[s*.42,.75,.836],[s*.676,.94,.638],.033,.031,1)
   b.rod(c,[s*.437,.87,.46],[s*.74,1.46,.294],.182,.01,-.66,5)
  }
 }
}
function limb(b,s){
 for(let i=0;i<3;i++){
  const z=i*.39-.5,x=.986-Math.abs(i-1)*.134
  b.rod(ironBlue,[s*.32,.434,z*.61],[s*x,.627,z],.116,.097,-.53,6)
  b.rod(steel,[s*x,.627,z],[s*1.145,.04,z*1.43],.11,.009,-.68,5)
  b.ball(brass,s*x,.627,z,.108,.091,.116,-.58,6)
 }
}
function claw(b,s,c,f){
 b.rod(ironBlue,[0,0,0],[s*.352,.061,.364],.132,.16,-.68)
 b.ball(c,s*.303,.12,.576,.27,.258,.399,-.57,10,.16,-s*.29)
 b.rod(c,[s*.432,.16,.681],[s*.078,.23,1.207],.17,.011,-.49,6)
 b.rod(c,[s*.104,.14,.599],[-s*.079,.134,1.042],.117,.012,-.59,6)
 b.rod(f,[s*.309,.355,.539],[s*.19,.32,.941],.038,.017,1)
}
function crown(b){
 beast(b,4)
 for(let i=-3;i<=3;i++){
  const x=i*.178,y=1.77-Math.abs(i)*.22
  b.rod(0x372746,[x*.62,.69,-.11],[x*1.48,y,-.61],.178,.003,-.86,7)
  b.rod(0xff6041,[x*.61,.76,-.048],[x*1.48,y,-.603],.042,.004,1,6)
 }
 b.ball(0xff5232,0,.773,.711,.24,.278,.17,1,14)
 b.hoop(brass,0,.773,.811,.252,.034,-.8,0)
 b.ball(0xffec81,0,.773,.853,.087,.19,.064,1)
}
function drone(b){
 b.ball(steel,0,0,0,.424,.297,.396,-.83)
 b.hoop(gold,0,0,0,.405,.069,-.3)
 b.ball(ice,0,.185,0,.277,.164,.284,1)
 for(const s of [-1,1]){
  b.rod(brass,[0,0,0],[s*.61,0,0],.071)
  b.hoop(rubber,s*.61,0,0,.204,.047)
  b.ball(ice,s*.61,0,0,.154,.018,.154,1)
 }
}
function capsule(b){
 b.cyl(gold,0,0,0,.28,.831,.281,-.41,8)
 for(const s of [-1,1])b.cyl(ironBlue,0,s*.369,0,.36,.184,.36,-.74,8)
 b.cyl(white,0,0,0,.307,.383,.307,1,8)
}
export function actors(F,fx){
 const suits=palette.map(c=>F.part(b=>suit(b,c),1)),helms=palette.map(c=>F.part(b=>helmet(b,c),1))
 const legs=F.part(leg,8),guns=F.part(gun,4),buddy=F.part(drone,2),battery=F.part(capsule,2)
 const bodies=shells.slice(0,4).map((_,i)=>F.part(b=>beast(b,i),32))
 const feet=[-1,1].map(s=>F.part(b=>limb(b,s),32))
 const pincers=[0,1,2,4].map(k=>[-1,1].map(s=>F.part(b=>claw(b,s,shells[k],fire[k]),32)))
 const king=F.part(crown,1),joint=F.part(b=>{b.cyl(0x762c4d,0,0,0,.764,1,.61,-.53,10)
  b.hoop(0xff603c,0,.31,0,.736,.064,1,PI/2,0,10)},4)
 const healing=F.part(b=>{b.box(0x21d29b,0,0,0,.634,.32,.53,-.36)
  b.box(white,0,.17,0,.464,.04,.137,1);b.box(white,0,.17,0,.137,.04,.44,1)},10)
 const root=new T.Matrix4(),base=new T.Matrix4(),arm=new T.Matrix4()
 const gait=[0,0,0,0],kick=[0,0,0,0]
 function human(p,t,dt,intro){
  const i=p.id,w=Math.min(1,p.walk/5)
  gait[i]+=dt*p.walk*1.94;kick[i]=Math.max(0,kick[i]-dt*7)
  const a=gait[i],stride=w*Math.sin(a),bob=w*.063*Math.abs(Math.cos(a))+.018*Math.sin(t*3.2)
  const yaw=intro?-.61+Math.sin(t*.52)*.087:p.aim
  const dir=Math.atan2(p.dx,p.dz)
  root.copy(transform(p.x,.021,p.z,0,yaw,0,intro?1.46:1))
  if(!p.hp)root.multiply(transform(0,.31,0,-1.29))
  else if(p.dash)root.multiply(transform(0,.17,0,.46*Math.cos(dir-yaw),0,-.47*Math.sin(dir-yaw)))
  for(const s of [-1,1]){
   const flex=stride*s*.74
   legs(root,s*.174,.811+.13*Math.abs(flex),s*.06,flex*Math.cos(dir-yaw)-.06,0,-s*.092-flex*Math.sin(dir-yaw))
  }
  base.copy(root).multiply(transform(0,bob,0,w*.087-kick[i]*.064,stride*.103,-stride*.065))
  suits[i](base)
  helms[i](base,0,1.837,0,.035*Math.sin(t*2.3)-.08,intro?.47+Math.sin(t*.66)*.32:0,-stride*.062)
  guns(base,0,.028*kick[i],-.14*kick[i],intro?.144:-.06*kick[i])
  fx.shadow(p.x,p.z,intro?2.9:1.9)
  if(p.inv>0&&p.hp)fx.light(ice,p.x,1,p.z,3,.29+.22*Math.sin(t*31))
  if(kick[i])fx.light(0xffdc72,p.x+Math.sin(yaw)*1.31,1.32,p.z+Math.cos(yaw)*1.31,1.76,kick[i])
 }
 function draw(s,t,dt,intro){
  if(intro){human({id:0,x:intro.x,z:intro.z,hp:1,walk:0,dx:0,dz:1},t,dt,true);return}
  for(const p of s.players)if(!p.off)human(p,t,dt)
  if(s.links.some(a=>a[1]===-1)){
   const {x,z}=s.drone
   root.copy(transform(x,1.16+Math.cos(t*3)*.16,z,0,t*.73,.1,.78))
   buddy(root);fx.light(ice,x,1.25,z,2,.37);fx.shadow(x,z,1.25)
  }
  if(s.stage===1){
   const p=s.players[s.carry]||s.cell
   root.copy(transform(p.x,s.carry<0?.817+Math.sin(t*3)*.127:2.78,p.z,.09,t,.14))
   battery(root);fx.light(gold,p.x,s.carry<0?.93:2.6,p.z,3,.62)
  }
  if(s.stage===2){
   const p=route(s.charge)
   root.copy(transform(p.x,1.46+.17*Math.sin(t*4),p.z,0,t,.07,1.7))
   buddy(root);battery(root,0,.466,0);fx.shadow(p.x,p.z,3);fx.light(gold,p.x,2,p.z,4,.52)
  }
  for(const l of s.loot){
   root.copy(transform(l.x,.36+Math.sin(t*4)*.078,l.z,0,t))
   healing(root);fx.light(0x41ff93,l.x,.41,l.z,2.1,.53)
  }
  for(const e of s.enemies){
   const k=e.kind,a=t*(k===2?6:13)+e.id,r=[.87,1,1.29,.72][k]*(e.guard?1.32:1)
   root.copy(transform(e.x,.08+.066*Math.sin(a),e.z,e.flash>0?-.24:0,e.aim,Math.sin(a)*.071,r))
   bodies[k](root)
   for(let j=0;j<2;j++){
    const v=Math.sin(a+j*PI)
    feet[j](root,0,v*.106,0,v*.137,v*.123)
    if(k!==3)pincers[k][j](root,j?.44:-.44,.37,.16,e.flash>0?-.48:-.13+v*.17,v*.19)
   }
   fx.shadow(e.x,e.z,r*2.8)
   if(e.guard||e.flash>0)fx.light(e.guard?0xc552ff:red,e.x,.8,e.z,r*3,.54)
  }
  const b=s.boss
  if(!b)return
  const y=Math.min(1,s.age*.55),a=s.age
  root.copy(transform(b.x,-(1-y)*6,b.z,-.09+Math.sin(t*2)*.037,b.aim,.041*Math.sin(t),3.45))
  king(root);fx.shadow(b.x,b.z,9)
  for(let j=0;j<2;j++){
   const e=b.pieces[j]
   feet[j](root,0,0,0,Math.sin(a*3+j*PI)*.14)
   if(!e.hp)continue
   const x=e.x-b.x,z=e.z-b.z,h=Math.hypot(x,z)
   arm.copy(transform((e.x+b.x)*.5,1.36,(e.z+b.z)*.5,PI/2,Math.atan2(x,z),0,.87,h,.87))
   joint(arm)
   base.copy(transform(e.x,1+.39*Math.sin(a*2.4+j*3),e.z,-.21-.39*Math.max(0,1-b.attack),b.aim,0,3.35))
   pincers[3][j](base,j?-.29:.29,0,-.52)
   fx.shadow(e.x,e.z,4.7)
  }
  const c=b.pieces[2]
  fx.light(s.part===2?red:gold,c.x,2.7,c.z,6,.54+.23*Math.sin(t*6))
 }
 return {draw,shoot(i){kick[i]=1}}
}
