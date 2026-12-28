import * as T from 'three'
import {TAU,PI,rgb,random} from './forge.mjs'
import {target,route} from './sim.mjs'
import {palette} from './actors.mjs'
const mint=0x69fff8,gold=0xffc352,hot=0xff6334,snow=0xffffde
const rnd=random(151),sin=Math.sin,cos=Math.cos
function field(scene,soft,order){
 const cap=soft?2400:72000,geo=new T.BufferGeometry()
 const vertex=new T.BufferAttribute(new Float32Array(cap*3),3).setUsage(T.DynamicDrawUsage)
 const color=new T.BufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',vertex);geo.setAttribute('tint',color)
 let n=0
 const m=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
  forceSinglePass:true,blending:soft?T.AdditiveBlending:T.NormalBlending,
  vertexShader:`attribute vec4 tint; varying vec4 col; varying vec2 st;
   void main(){
    col=tint;
    int j=gl_VertexID%6;
    st=vec2((j==0||j==3||j==5)?-1.:1.,(j==2||j==4||j==5)?1.:-1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec4 col;varying vec2 st;
   void main(){
    gl_FragColor=vec4(col.rgb,col.a*${soft?'pow(max(0.,1.-length(st)),2.)':'1.'});
   }`}))
 m.renderOrder=order;m.frustumCulled=false;scene.add(m)
 function quad(c,alpha,a,b,d,e){
  if(n+6>cap)return
  const [r,g,bv]=rgb(c)
  for(const p of [a,b,d,a,d,e]){
   vertex.setXYZ(n,p[0],p[1],p[2]);color.setXYZW(n++,r,g,bv,alpha)
  }
 }
 return {quad,clear(){n=0},flush(){
  geo.setDrawRange(0,n);m.visible=n>0
  for(const a of [vertex,color]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
 }}
}
function rain(scene,U){
 const geo=new T.BufferGeometry(),a=[]
 for(let i=0;i<1800;i++){
  const x=rnd()*54,y=rnd()*30,z=rnd()*54
  a.push(x,y,z,x,y+.58,z)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3))
 const m=new T.LineSegments(geo,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
  vertexShader:`uniform float clock;varying float strength;
   void main(){
    vec3 p=position;
    float t=clock*(1.+.33*fract(p.z));
    p.y=mod(p.y-21.*t,30.)-3.;p.x=mod(p.x-p.y*.32,54.)-27.;p.z-=27.;
    strength=(gl_VertexID%2==0?.29:0.)*smoothstep(5.,13.,distance(cameraPosition,p));
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying float strength;
   void main(){gl_FragColor=vec4(.58,.87,1.,strength);}`}))
 m.frustumCulled=false;m.renderOrder=6;scene.add(m)
 return low=>geo.setDrawRange(0,low?1200:3600)
}
export function effects(scene,U,camera){
 const glow=field(scene,true,5),flat=field(scene,false,2),drops=rain(scene,U)
 let time=0,low=false,shake=0,hurt=0,bolt=0,stormAt=4
 const particles=[],shots=[],waves=[],bolts=[]
 function light(c,x,y,z,r,alpha){
  const e=camera.matrixWorld.elements,h=r*.5
  const p=(i,j)=>[x+(e[0]*i+e[4]*j)*h,y+(e[1]*i+e[5]*j)*h,z+(e[2]*i+e[6]*j)*h]
  glow.quad(c,alpha,p(-1,-1),p(1,-1),p(1,1),p(-1,1))
 }
 function band(c,x,z,r,w,alpha=.9,a=0,len=TAU,h=.055){
  const n=Math.max(2,Math.ceil(Math.min(low?25:45,9+r*13)*len/TAU)),v=(i,r)=>[x+sin(a+len*i/n)*r,h,z+cos(a+len*i/n)*r]
  for(let i=0;i<n;i++)flat.quad(c,alpha,v(i,r),v(i+1,r),v(i+1,r-w),v(i,r-w))
 }
 function shadow(x,z,r){
  band(0x030913,x,z,r*.49,r*.49,.26,0,TAU,.024)
  if(!low)band(0x030913,x,z,r*.34,r*.34,.32,0,TAU,.026)
 }
 function line(c,a,b,w,alpha=1,upright=false){
  const l=Math.hypot(b[0]-a[0],b[2]-a[2])||1
  const dx=upright?w*.65:w*(b[2]-a[2])/l,dz=upright?0:w*(a[0]-b[0])/l
  const p=(a,i)=>[a[0]+dx*i,a[1]+(upright?w*i:0),a[2]+dz*i]
  flat.quad(c,alpha,p(a,-1),p(b,-1),p(b,1),p(a,1))
 }
 function spray(x,y,z,c,n,v=1){
  for(let i=0;i<(low?n*.5:n)&&particles.length<250;i++){
   const a=rnd()*TAU,m=(2+rnd()*5)*v
   particles.push({x,y,z,c:i%4?c:snow,vx:m*sin(a),vz:m*cos(a),vy:(2+rnd()*6)*v,life:.28+rnd()*.42})
  }
 }
 function event(e,me){
  const {k,x,z,a,b,i}=e
  if(k===0){
   shots.push({x,z,a,b,life:.145,c:palette[i]})
   spray(a,.78,b,gold,5,.72)
  }else if(k===1)spray(x,.4,z,mint,15)
  else if(k===2){if(i===me){hurt=1;shake=.21}spray(x,.7,z,hot,18)}
  else if(k===3){
   spray(x,.8,z,a===1?0xff53fc:hot,a>=4?94:17,a>=4?1.72:1)
   waves.push({x,z,r:a>=4?7.5:1.9,c:hot,life:.46})
   if(a>=4)shake=.48
  }else if(k===4){
   const c=i===1?mint:hot
   if(i===1)bolts.push({x,z,life:.23})
   if(i===2){
    for(let j=0;j<16;j++)spray(x+(a-x)*j/16,.06,z+(b-z)*j/16,c,3)
    shots.push({x,z,a,b,c,life:.24,big:true})
   }else{
    spray(x,.23,z,c,21);waves.push({x,z,r:a,c,life:.46})
   }
  }else if(k===5){
   shake=.29;spray(x,1,z,mint,46,1.8);waves.push({x,z,c:mint,r:a,life:.51})
  }else if(k===6)spray(x,.5,z,0x39ffab,16)
  else if(k===7){spray(x,1,z,gold,47,1.6);waves.push({x,z,c:gold,r:6,life:.54})}
  else if(k===9)shake=.13
  else if(k===10||k===11)waves.push({x,z,r:k===10?4:17,c:mint,life:.46})
 }
 function play(s){
  if(s.over)return
  const g=target(s),r=[3.45,s.carry<0?1.95:3.6,4.1,0,4][s.stage]
  if(g&&r){
   const guard=g.guard,c=guard?0xda66ff:gold,sz=guard?2.1:r
   band(c,g.x,g.z,sz,sz,.082)
   band(c,g.x,g.z,sz,.099,.97)
   band(c,g.x,g.z,sz-.19,.042,.79)
   if(!guard&&s.charge)band(mint,g.x,g.z,sz+.21,.17,1,PI,TAU*s.charge)
   for(let j=0;j<8;j++){
    const a=TAU*j/8+time*.61
    band(c,g.x,g.z,sz+.36,.12,.86,a,.24)
    const x=g.x+sin(a)*sz,z=g.z+cos(a)*sz
    line(c,[x,.1,z],[x,.48+.18*sin(a+time*3),z],.043,.95,true)
   }
   if(s.stage===2){
    const p=route(s.charge)
    for(const e of s.enemies)if(e.guard)line(0xee66ff,[e.x,1,e.z],[p.x,1.3,p.z],.052,.9)
    for(let i=1;i<11;i++){
     const q=route(Math.min(1,s.charge+i*.0075))
     band(mint,q.x,q.z,.106,.106,.77)
    }
   }
  }
  if(s.boss)for(const e of s.boss.pieces)if(e.hp&&(s.part?e.kind===6:e.kind<6)){
   band(0xff7e3a,e.x,e.z,2.31,.11,.91)
  }
  for(const [i,j] of s.links){
   const p=s.players[i],q=j===-1?s.drone:s.players[j]
   let prev=[p.x,.97,p.z]
   for(let k=1;k<=9;k++){
    const to=[p.x+(q.x-p.x)*k/9,.95+.23*sin(k*4+time*32),p.z+(q.z-p.z)*k/9]
    line(mint,prev,to,.061,.94);line(0x1bceff,prev,to,.176,.27);prev=to
   }
  }
  for(const p of s.players)if(!p.off){
   if(p.hp){
    band(palette[p.id],p.x,p.z,.9,.067,.96)
    if(p.dash)line(mint,[p.x,.4,p.z],[p.x-p.dx*3,.4,p.z-p.dz*3],.37,.62)
   }else{
    band(0x48ff97,p.x,p.z,2.65,.096,.75)
    if(p.revive)band(snow,p.x,p.z,2.49,.19,1,PI,p.revive*TAU)
   }
  }
  for(const w of s.zones){
   const f=1-w.t/w.total,c=w.k===1?0xff6854:0xff274a
   if(w.k===2){
    const a=[w.x,.069,w.z],b=[w.bx,.069,w.bz]
    line(c,a,b,w.r,.24);line(c,a,b,w.r*f,.34);line(f>.8?snow:hot,a,b,.052,.92)
    const len=Math.hypot(w.bx-w.x,w.bz-w.z)||1
    for(const s of [-1,1]){
     const u=s*w.r*(w.bz-w.z)/len,v=s*w.r*(w.x-w.bx)/len
     line(c,[w.x+u,.071,w.z+v],[w.bx+u,.071,w.bz+v],.047,.99)
    }
   }else{
    band(c,w.x,w.z,w.r,w.r,.23)
    band(c,w.x,w.z,w.r,.105,.91)
    band(f>.78?snow:hot,w.x,w.z,w.r*f,.093,.99)
    if(w.k===4){
     const p=t=>[w.bx+(w.x-w.bx)*t,1.26*(1-t)+sin(t*PI)*3.23,w.bz+(w.z-w.bz)*t]
     const head=p(f)
     line(0xdf49ff,p(Math.max(0,f-.13)),head,.086,.87,true)
     light(0xff52ea,...head,1.78,1.31)
     line(snow,p(f-.012),head,.136,1,true)
    }
    if(w.k===1)line(c,[w.x,0,w.z],[w.x,4,w.z],.04,.77,true)
   }
  }
 }
 function begin(t,dt,quality){
  time=t;low=quality;drops(low)
  glow.clear();flat.clear()
  hurt=Math.max(0,hurt-dt*2.46);shake*=Math.exp(-dt*8.1);bolt*=Math.exp(-dt*6)
  if(time>stormAt){bolt=.85;stormAt=t+8+rnd()*11;bolts.push({x:-18+rnd()*9,z:-39,life:.38})}
  U.flash.value=bolt*(.7+.27*cos(t*54))
 }
 function flush(dt){
  for(const collection of [particles,waves,shots,bolts]){
   for(let i=collection.length-1;i>=0;i--){
    const p=collection[i]
    p.life-=dt
    if(p.life<=0){collection.splice(i,1);continue}
    const {x,y,z,c,life}=p
    if(collection===particles){
     p.vy-=dt*17;p.y+=p.vy*dt;p.x+=p.vx*dt;p.z+=p.vz*dt
     line(c,[x,y,z],[x+p.vx*.051,y+p.vy*.051,z+p.vz*.051],.043,Math.min(1,life*5),true)
     if(!low)light(c,x,y,z,.55,.73)
    }else if(collection===waves){
     const f=Math.min(1,life*2)
     band(c,x,z,p.r*(1-f*f),.072+.47*f,f,0,TAU,.27)
     light(c,x,.67,z,p.r*2.6,f)
    }else if(collection===shots){
     const l=Math.hypot(p.a-x,p.b-z)||1,k=p.big?0:Math.min(.72,1/l)
     const a=[x+(p.a-x)*k,p.big?.45:1.25,z+(p.b-z)*k],b=[p.a,.86,p.b]
     line(c,a,b,p.big?.65:.092,life*4.8)
     line(snow,a,b,p.big?.197:.037,Math.min(1,life*11))
     light(c,p.a,.82,p.b,1.64,life*8)
    }else{
     let prev=[x,.1,z]
     for(let j=1;j<15;j++){
      const a=[x+(rnd()-.5)*1.46+j*.23,j*1.8,z+(rnd()-.5)*1.45]
      line(mint,prev,a,.242,life*1.39,true);line(snow,prev,a,.08,life*5,true);prev=a
     }
     light(mint,x,1,z,6,life*3)
    }
   }
  }
  if(!low)for(let i=0;i<51;i++){
   const a=i*2.4,r=(i*7.36)%16,f=(time*1.7+i*.31)%1
   band(0xabffff,sin(a)*r,cos(a)*r,.29*f,.019,.31*(1-f))
  }
  glow.flush();flat.flush()
 }
 return {light,shadow,begin,event,play,flush,get hurt(){return hurt},get shake(){return shake},
  reset(){particles.length=shots.length=waves.length=bolts.length=0;hurt=shake=0}}
}
