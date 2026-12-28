// Metres in the XZ plane. Only the room owner advances combat.
export const DT=1/30, EDGE=16, TAU=Math.PI*2
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const points=[{x:-10,z:3},{x:6,z:-9},{x:10,z:5}]
export const port={x:0,z:0},exit={x:0,z:12}
export const cells=[{x:-9,z:-9},{x:12,z:1},{x:-6,z:11},{x:4,z:-12}]
export const modules=[
 ['과전류','화력 +33%','최대 체력 −15'],
 ['잠수 장갑','최대 체력 +30','회피 충전 가속'],
 ['파동 증폭','파동 재충전 −27%','파동으로 동료 회복']
]
export const enemyStats=[
 // hp, speed, radius, windup, damage, reach, recovery
 [35,2.45,.62,.68,10,1.65,1.35],
 [53,1.69,.78,1.45,14,2.15,3.5],
 [104,1.65,1.05,1.18,22,1.35,2.7],
 [23,4,.53,.83,17,2.65,0]
]
export function create(n=1,seed=7321){
 const players=Array.from({length:n},(_,i)=>({
  id:i,x:(i-(n-1)/2)*1.7,z:6,hp:100,max:100,dx:0,dz:-1,aim:Math.PI,
  dash:0,cd:0,inv:0,ult:0,fire:0,kills:0,combo:0,best:0,chain:0,
  power:0,armor:0,amp:0,pick:0,revive:0,saves:0,off:0,walk:0,link:0,
  damage:0
 }))
 return {players,seed,seq:10,time:-3,stage:0,age:0,part:0,charge:0,carry:-1,cell:{...cells[0]},
  drone:{x:0,z:2},tasks:0,boss:null,enemies:[],zones:[],loot:[],events:[],links:[],
  draft:0,spawn:3,storm:13,wave:0,reserve:1,over:0,score:0}
}
function rand(s){
 s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
 return s.seed/4294967296
}
const living=p=>!p.off&&p.hp>0
const emit=(s,k,p,a=0,b=0,i=0)=>s.events.push({k,x:p.x,z:p.z,a,b,i})
export function lineDist(p,a,b){
 const x=b.x-a.x,z=b.z-a.z,t=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1),0,1)
 return Math.hypot(p.x-a.x-x*t,p.z-a.z-z*t)
}
export function route(t){
 const a=t*TAU*1.5,r=9*Math.min(1,t*8)
 return {x:-Math.sin(a)*r,z:Math.cos(a)*r-t*t*3}
}
export function target(s){
 switch(s.stage){
 case 0:return points[s.part]
 case 1:return s.carry<0?s.cell:port
 case 2:return s.enemies.find(e=>e.guard)||route(s.charge)
 case 3:return s.boss
 default:return exit
 }
}
export const inZone=(p,w)=>(
 w.k===2?lineDist(p,w,{x:w.bx,z:w.bz}):dist(p,w)
)<w.r+.14
export function goalText(s,me){
 const n=s.part+1
 switch(s.stage){
 case 0:return ['중계기 '+n+' / 3','금빛 원 안에서 충전']
 case 1:return ['전지 '+n+' / 4',s.carry<0?'전지를 주워 중앙으로':s.carry===me?'중앙에서 전력 주입':'P'+(s.carry+1)+' 호위 · 중앙으로']
 case 2:return s.enemies.some(e=>e.guard)?['수송 차단','보라색 봉쇄갑 파괴']:['렌즈 수송','수송기 곁에서 호위']
 case 3:return ['심해왕 · 카르키노스',['양쪽 집게 파괴','발광핵 집중 공격','폭주한 핵 파괴'][s.part]]
 default:return ['구조 헬기 도착','남쪽 원 안에서 탈출']
 }
}
export function move(p,u={},dt=DT,heavy=false){
 if(!living(p))return
 let x=u.x||0,z=u.z||0
 const len=Math.hypot(x,z)
 p.cd=Math.max(0,p.cd-dt);p.inv=Math.max(0,p.inv-dt)
 if(p.dash<=0){
  if(len>.05){p.dx=x/len;p.dz=z/len}
  if(u.dash&&p.cd<=0){p.cd=2.85*.81**p.armor;p.inv=.49;p.dash=.2}
 }
 let speed=heavy?4.8:6.25
 if(p.dash>0){x=p.dx;z=p.dz;speed=21;p.dash=Math.max(0,p.dash-dt)}
 else if(len>1){x/=len;z/=len}
 p.walk=Math.hypot(x,z)*speed
 p.x+=dt*speed*x;p.z+=dt*speed*z
 const r=Math.hypot(p.x,p.z)
 if(r>EDGE){p.x*=EDGE/r;p.z*=EDGE/r}
}
function hurt(s,p,d){
 if(!living(p)||p.inv>0)return
 p.hp=Math.max(0,p.hp-d);p.inv=.72;p.combo=0;p.revive=0
 emit(s,2,p,d,0,p.id)
 if(!p.hp){p.walk=0;p.dash=0;emit(s,8,p,0,0,p.id)}
}
function closest(arr,p,check=()=>true,range=1e4){
 let best
 for(const q of arr)if(check(q)){
  const d=dist(p,q)
  if(d<range){range=d;best=q}
 }
 return best
}
function strike(s,p,e,amount){
 if(e.hp<=0)return
 if(e.kind===6&&s.boss.stun>0)amount*=1.45
 p.damage+=Math.min(e.hp,amount)
 e.hp=Math.max(0,e.hp-amount)
 if(e.hp)return
 if(e.kind>=4){
  if(e.kind!==6)emit(s,3,e,e.kind,0,p.id)
  return
 }
 p.kills++;p.combo++;p.chain=4.6;p.best=Math.max(p.best,p.combo)
 s.score+=100+Math.min(20,p.combo)*10
 p.ult=Math.max(0,p.ult-.38)
 emit(s,3,e,e.kind,p.combo,p.id)
 if(s.loot.length<9&&rand(s)<(p.hp<p.max*.48?.29:.115))
  s.loot.push({id:s.seq++,x:e.x,z:e.z,ttl:12})
}
function warn(s,k,a,r,t,d,b=a){
 s.zones.push({id:s.seq++,k,x:a.x,z:a.z,r,t,total:t,d,bx:b.x,bz:b.z})
}
function spawn(s,kind,angle){
 const [hp]=enemyStats[kind]
 s.enemies.push({id:s.seq++,kind,hp,x:17.4*Math.sin(angle),z:17.4*Math.cos(angle),aim:angle+Math.PI,wait:.4,flash:0})
}
function danger(s,alive,dt){
 const level=s.stage===3?3+s.part*.5:s.stage
 s.spawn-=dt;s.storm-=dt
 if(s.spawn<=0){
  const count=alive.length
  s.spawn=(3.35-Math.min(1.25,level*.42))*(s.stage===3?1.45:1)*(.78+rand(s)*.44)
  const many=1+Math.floor((count-1)*.82+rand(s)*1.55)+(s.wave%5===4?2:0)
  const a=rand(s)*TAU
  for(let i=0;i<many&&s.enemies.length<9+count*5;i++){
   const dice=rand(s)
   const kind=s.time<20||i>=count||dice<.46?0:dice<.68?1:dice<.84&&s.time>42?2:3
   spawn(s,kind,a+(i%2?2.4:0)+i*.34)
  }
  s.wave++
 }
 if(s.storm<=0){
  s.storm=12-level*1.65+rand(s)*3
  for(const p of alive)warn(s,1,p,2.45,1.68,16)
  if(level>=1){
   const a=rand(s)*TAU
   for(let i=-2;i<=2;i++)warn(s,1,{x:i*4*Math.cos(a),z:i*4*Math.sin(a)},2.1,1.8+i*.16,16)
  }
 }
 for(const e of s.enemies){
  const p=closest(alive,e),d=dist(p,e),[,speed,r,wind,damage,reach,rest]=enemyStats[e.kind]
  e.wait-=dt;e.flash-=dt
  if(e.flash>0)continue
  if(e.kind===3&&e.armed){e.hp=0;continue}
  e.aim=Math.atan2(p.x-e.x,p.z-e.z)
  const range=[1.25,9,5,1.72][e.kind]
  if(e.guard&&e.wait<=0){warn(s,0,p,2.3,1.5,15);e.flash=1.5;e.wait=3.8}
  else if(d<=range&&e.wait<=0){
   if(e.kind===2)warn(s,2,e,reach,wind,damage,{x:e.x+7*Math.sin(e.aim),z:e.z+7*Math.cos(e.aim)})
   else if(e.kind===1)warn(s,4,p,reach,wind,damage,e)
   else warn(s,0,e,reach,wind,damage)
   e.flash=wind;e.wait=wind+rest;e.armed=1
  }else{
   const v=e.guard?0:d>range*.83?speed:e.kind===1&&d<5?-speed*.65:0
   e.x+=Math.sin(e.aim)*dt*v;e.z+=Math.cos(e.aim)*dt*v
   for(const other of s.enemies){
    if(other===e)continue
    const l=dist(other,e),push=(r+enemyStats[other.kind][2])*.92-l
    if(push>0&&l>.001){e.x+=(e.x-other.x)*dt*push*5/l;e.z+=(e.z-other.z)*dt*push*5/l}
   }
  }
 }
}
function makeBoss(n){
 const m=1+(n-1)*.9,body=2650*m,claw=780*m
 const part=(kind,hp)=>({kind,id:kind,hp,max:hp,x:0,z:-9})
 return {crew:n,x:0,z:-10,aim:0,attack:3,turn:0,stun:0,pieces:[part(4,claw),part(5,claw),part(6,body)]}
}
function king(s,alive,dt){
 const b=s.boss,t=s.age
 b.x=Math.sin(t*.29)*(s.part===2?8:5)
 b.z=-8+Math.sin(t*.37)*2.5+(s.part===2?3:0)
 b.aim=-b.x*.057+Math.sin(t*.64)*.18
 b.pieces.forEach((e,i)=>{
  const u=[-4.2,4.2,0][i],v=i===2?2.1:3.1+Math.sin(t*2.4+i*3)*.85
  e.x=b.x+u*Math.cos(b.aim)+v*Math.sin(b.aim)
  e.z=b.z+v*Math.cos(b.aim)-u*Math.sin(b.aim)
 })
 b.stun-=dt;b.attack-=dt
 if(b.attack>0||b.stun>0)return
 const n=b.turn++%3,p=alive[b.turn%alive.length]
 b.attack=[3.45,2.95,2.42][s.part]
 emit(s,9,b)
 if(n===0){
  for(const q of alive)warn(s,3,q,3.45,1.68,24)
  if(s.part)for(let i=0;i<8;i++){
   const a=TAU*i/8
   warn(s,0,{x:b.x+Math.sin(a)*7,z:b.z+Math.cos(a)*7},2.65,2+i*.08,18)
  }
 }else if(n===1){
  const a=Math.atan2(p.x-b.x,p.z-b.z)
  for(let i=-1-s.part;i<=1+s.part;i++)warn(s,2,b,1.32,1.6+Math.abs(i)*.15,21,{x:b.x+Math.sin(a+i*.48)*27,z:b.z+Math.cos(a+i*.48)*27})
 }else{
  for(let i=0;i<4+s.part;i++){
   const z=p.z+(i-2)*4
   warn(s,2,{x:-17,z},1.02,1.35+i*.32,16,{x:17,z})
  }
 }
}
function resolve(s,dt){
 for(const w of s.zones){
  w.t-=dt
  if(w.t>0)continue
  for(const p of s.players)if(inZone(p,w))hurt(s,p,w.d)
  emit(s,4,w,w.k===2?w.bx:w.r,w.k===2?w.bz:0,w.k)
 }
 s.zones=s.zones.filter(w=>w.t>0)
}
function arc(s,active,dt){
 s.links=[]
 for(const p of active)p.link=0
 if(active.length===1){
  const p=active[0],d=dist(s.drone,p)
  const v=clamp((d-3)*2,0,8)
  if(d){s.drone.x+=(p.x-s.drone.x)*v*dt/d;s.drone.z+=(p.z-s.drone.z)*v*dt/d}
  if(d<8.5){s.links.push([p.id,-1]);p.link=1}
 }else{
  for(const p of active)for(const q of active)if(q.id>p.id&&dist(p,q)<8.5){
   s.links.push([p.id,q.id]);p.link=q.link=1
  }
 }
 for(const e of s.enemies)for(const [i,j] of s.links){
  const p=s.players[i],q=j<0?s.drone:s.players[j]
  if(lineDist(e,p,q)<enemyStats[e.kind][2]+.43){strike(s,p,e,73*dt);break}
 }
}
function fight(s,active,inputs,dt){
 arc(s,active,dt)
 const targets=s.enemies.slice()
 if(s.boss)targets.push(...(s.part?s.boss.pieces.slice(2):s.boss.pieces.slice(0,2)))
 for(const p of active){
  p.fire-=dt;p.ult=Math.max(0,p.ult-dt);p.chain-=dt
  if(p.chain<=0)p.combo=0
  if(inputs[p.id]?.ult&&!p.ult){
   p.ult=14*.73**p.amp;p.inv=Math.max(p.inv,.85)
   emit(s,5,p,8.5,0,p.id)
   for(const e of targets)if(dist(p,e)<8.5)strike(s,p,e,e.kind>=4?111:155)
   for(const q of active)if(dist(q,p)<8.5)q.hp=Math.min(q.max,q.hp+12*p.amp)
  }
  const q=closest(targets,p,e=>e.hp>0,12.2)
  if(q){
   p.aim=Math.atan2(q.x-p.x,q.z-p.z)
   if(p.fire<=0){
    p.fire=.226
    emit(s,0,p,q.x,q.z,p.id)
    strike(s,p,q,8.5*(1+p.power*.33)*(p.link?1.25:1)*(1+Math.min(.25,p.combo*.02)))
   }
  }else if(p.walk)p.aim=Math.atan2(p.dx,p.dz)
 }
 s.enemies=s.enemies.filter(e=>e.hp>0)
 for(const l of s.loot){
  l.ttl-=dt
  const p=closest(active,l,p=>p.hp<p.max,4.2)
  if(p){
   const d=dist(p,l)
   if(d<1){p.hp=Math.min(p.max,p.hp+20);l.ttl=0;emit(s,6,p)}
   else {l.x+=(p.x-l.x)*dt*4;l.z+=(p.z-l.z)*dt*4}
  }
 }
 s.loot=s.loot.filter(l=>l.ttl>0)
}
function recover(s,p){
 p.hp=Math.ceil(p.max*.58);p.inv=3;p.revive=0
 emit(s,6,p,1,0,p.id)
}
function checkpoint(s){
 s.score+=1500;s.stage++;s.part=0;s.age=0;s.charge=0;s.spawn=3;s.storm=8
 s.enemies=[];s.zones=[];s.loot=[];s.boss=null;s.carry=-1
 for(const p of s.players){
  if(!p.hp)recover(s,p)
  p.hp=Math.min(p.max,p.hp+35);p.pick=0;p.cd=p.ult=p.dash=0
 }
 if(s.stage<4)s.draft=12
 emit(s,7,port,s.stage)
}
function objective(s,alive,dt){
 const g=target(s),near=r=>closest(alive,g,undefined,r)
 s.tasks=0
 if(s.stage===0){
  if(near(3.45)){s.charge+=dt/20;s.tasks=1}
  if(!s.waveAlarm&&s.charge>.65){
   s.waveAlarm=1
   for(let i=0;i<3+alive.length;i++)spawn(s,i===0?1:0,Math.atan2(g.x,g.z)+i*.52-.8)
  }
  if(s.charge>=1){
   s.waveAlarm=0
   emit(s,7,g);s.score+=500;s.charge=0
   if(++s.part===3)checkpoint(s)
  }
 }else if(s.stage===1){
  let p=s.players[s.carry]
  if(p&&!living(p)){s.cell={x:p.x,z:p.z};s.carry=-1;return}
  if(!p){
   p=near(1.95)
   if(p){s.carry=p.id;emit(s,6,p)}
  }else if(dist(p,port)<3.6){
   s.charge+=dt/15;s.tasks=1
   // A pair of travelling breaks in the flooded generator room.
   if(s.charge>=.42&&!s.breaker){
    s.breaker=1
    const f=s.part%2?1:-1
    for(let i=-2;i<=2;i++){
     const x=i*3*f
     warn(s,2,{x,z:-13},1.08,2+i*.37,13,{x,z:13})
    }
   }
   if(s.charge>=1){
    s.carry=-1;s.breaker=0;emit(s,7,port);s.charge=0;s.score+=600
    if(++s.part===4)checkpoint(s)
    else s.cell={...cells[s.part]}
   }
  }
 }else if(s.stage===2){
  if(!s.enemies.some(e=>e.guard)&&near(4.1)){
   s.charge+=dt/86;s.tasks=1
   if(s.part<2&&s.charge>=(s.part+1)/3){
    s.part++
    const a=Math.atan2(-g.x,-g.z)
    for(let i=0;i<1+Math.ceil(alive.length/2);i++){
     spawn(s,2,a+i*.38)
     const e=s.enemies.at(-1)
     e.guard=1;e.hp=138;e.x*=.63;e.z*=.63
    }
   }
  }
  if(s.charge>=1)checkpoint(s)
 }else if(s.stage===3){
  const b=s.boss,[l,r,c]=b.pieces
  s.charge=(l.hp+r.hp+c.hp)/(l.max+r.max+c.max)
  if(c.hp<=0){emit(s,3,b,6);checkpoint(s)}
  else if((!s.part&&!l.hp&&!r.hp)||(s.part===1&&c.hp<=c.max*.5)){
   s.part++;b.stun=2.6;b.attack=2.9;s.zones=[];emit(s,7,b,4+s.part)
   for(const p of alive)p.ult=0
  }
 }else{
  if(near(4)){
   s.charge+=dt/16;s.tasks=1
   if(s.charge>.5&&!s.lastWave){
    s.lastWave=1
    for(let i=0;i<4+alive.length;i++)spawn(s,i%3===0?3:0,(i%2?1:-1)*(.41+i*.19))
   }
  }
  if(s.charge>=1){s.score+=4000;s.over=1
   s.enemies=[];s.links=[];s.zones=[]
   for(const p of s.players){p.walk=0;p.dash=0}
   emit(s,7,exit,7)}
  else if(s.age>55)s.over=-1
 }
}
export function step(s,inputs=[],dt=DT){
 if(s.over)return
 if(s.time<0){s.time=Math.min(0,s.time+dt);return}
 s.time+=dt
 if(s.draft){
  for(const p of s.players){
   const u=inputs[p.id]?.pick
   if(!p.pick&&[1,2,3].includes(u))p.pick=u
  }
  s.draft-=dt
  if(s.draft<=0||s.players.every(p=>p.off||p.pick)){
   for(const p of s.players){
    if(p.pick===1){p.power++;p.max-=15}
    else if(p.pick===3)p.amp++
    else{p.armor++;p.max+=30;p.hp+=30}
    p.hp=Math.min(p.max,p.hp);p.pick=0
   }
   if(s.stage===3)s.boss=makeBoss(s.players.filter(living).length)
   s.draft=0
  }
  return
 }
 s.age+=dt
 let alive=s.players.filter(living)
 if(!alive.length){
  if(!s.reserve){s.over=-1;return}
  emit(s,11,port)
  s.reserve=0
  for(const p of s.players)if(!p.off)recover(s,p)
  s.zones=[];alive=s.players.filter(living)
  if(!alive.length){s.over=-1;return}
 }
 for(const p of alive){
  const dash=p.dash
  if(inputs[p.id]?.dash&&p.cd<=dt&&s.zones.some(w=>w.t<=.32&&inZone(p,w))){
   p.ult=Math.max(0,p.ult-3);p.chain=4.6;s.score+=125
   emit(s,10,p,0,0,p.id)
  }
  move(p,inputs[p.id],dt,p.id===s.carry)
  if(!dash&&p.dash)emit(s,1,p,p.dx,p.dz,p.id)
 }
 for(const p of s.players)if(!p.hp&&!p.off){
  const q=closest(alive,p,undefined,2.65)
  p.revive=clamp(p.revive+(q?dt/2.3:-dt/6),0,1)
  if(p.revive>=1){recover(s,p);q.saves++;s.score+=500}
 }
 if(s.boss){
  const b=s.boss
  const n=s.players.filter(p=>!p.off).length
  if(b.crew>n){
   const ratio=(.1+n*.9)/(.1+b.crew*.9)
   for(const e of b.pieces){e.hp*=ratio;e.max*=ratio}
   b.crew=n
  }
  king(s,alive,dt)
  // Keep the helmet visible above the carapace and out of its collision volume.
  for(const p of alive){
   const d=dist(p,b)
   if(d<3.63){
    p.x=b.x+(p.x-b.x)*3.63/(d||1)
    p.z=b.z+(d?(p.z-b.z)*3.63/d:3.63)
    const r=Math.max(1,Math.hypot(p.x,p.z)/EDGE)
    p.x/=r;p.z/=r
   }
  }
 }
 danger(s,alive,dt);fight(s,alive,inputs,dt);resolve(s,dt)
 alive=alive.filter(living)
 if(alive.length)objective(s,alive,dt)
}
