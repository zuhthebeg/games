import * as T from 'three'
import {PI,TAU,transform,air,random} from './forge.mjs'
import {points,port,exit} from './sim.mjs'
const navy=0x143246,steel=0x496074,iron=0x172333,bronze=0xb76a31,brass=0xf8ad4d,
 ivory=0xd1d8c5,hot=0xffeaae,mint=0x63ffec
function deckMap(){
 const cn=document.createElement('canvas'),g=cn.getContext('2d'),rand=random(51)
 cn.width=cn.height=2048
 g.translate(1024,1024);g.scale(56,56)
 function ring(x,y,r,w,c,start=0,end=TAU){
  g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 g.fillStyle='#284351';g.fillRect(-19,-19,38,38)
 for(let i=-10;i<10;i++)for(let j=-6;j<6;j++){
  const x=i*2,y=j*4+(i%2)*2
  g.fillStyle='hsl('+(198+rand()*9)+',31%,'+(24+rand()*8)+'%)'
  g.fillRect(x+.017,y+.017,1.97,3.97)
  g.fillStyle='#102632';g.fillRect(x,y,2,.043);g.fillRect(x,y,.04,4)
  g.fillStyle='#769099';g.fillRect(x+.04,y+.05,1.94,.018);g.fillRect(x+.045,y+.04,.022,3.94)
  for(const dx of [.13,1.88])for(const dy of [.14,2,3.88]){
   g.fillStyle='#0a2432';g.fillRect(x+dx-.048,y+dy-.048,.096,.096)
   g.fillStyle='#9bb1b6';g.fillRect(x+dx-.032,y+dy-.038,.064,.05)
  }
  if(rand()>.74){
   g.fillStyle='#142330';g.fillRect(x+.41,y+.43,1.18,1.1)
   for(let k=0;k<10;k++){g.fillStyle='#465763';g.fillRect(x+.47,y+.47+k*.106,1.06,.053)}
  }
 }
 for(const r of [4.8,5,14.7,15.6,16.1,16.65])ring(0,0,r,.08,'#a1aa9a')
 for(let i=0;i<120;i++){
  g.save();g.rotate(TAU*i/120)
  g.fillStyle=i%5?'#a77938':'#fbc35e';g.fillRect(-.052,14.7,.104,i%5?.27:.85)
  g.transform(1,0,-.47,1,7.6,0);g.fillRect(-.21,16,.42,.62)
  g.restore()
 }
 for(let i=0;i<8;i++){
  g.save();g.rotate(TAU*i/8)
  for(let j=0;j<8;j++){
   g.fillStyle='#809198';g.fillRect(-.045,5.1+j*1.2,.09,.62)
  }
  g.fillStyle='#223341';g.fillRect(-1.2,15,2.4,.6)
  g.font='bold .45px monospace';g.textAlign='center';g.fillStyle='#d5c8a3'
  g.fillText('S / 0'+(i+1),0,15.47);g.restore()
 }
 for(const [i,{x,z}] of [...points,port,exit].entries()){
  const sz=i>=3?3:2.35
  ring(x,z,sz,.085,'#eab766');ring(x,z,sz-.17,.035,'#dbbe87')
  for(let k=0;k<8;k++)ring(x,z,sz+.09,.13,'#ead194',k*PI/4,k*PI/4+.42)
  g.fillStyle='#c6c7ac';g.textAlign='center';g.font='900 1.75px sans-serif'
  g.fillText(['01','02','03','ϟ','H'][i],x,z+.62)
  g.font='bold .28px monospace';g.fillText(i<3?'R E L A Y':i===3?'D Y N A M O':'R E S C U E',x,z+1.25)
 }
 for(let i=0;i<58000;i++){
  const x=rand()*38-19,y=rand()*38-19
  g.fillStyle=i%2?'#06162146':'#d6f5ff23'
  g.fillRect(x,y,rand()**6*.28+.015,.01+rand()*.039)
 }
 const map=new T.CanvasTexture(cn);map.anisotropy=4
 return map
}
const noise=`
 uniform sampler2D grain;
 float noise2(vec2 p){return texture2D(grain,(p+.5)/256.).r;}
 float fb(vec2 p){
  return noise2(p)*.54+noise2(p*2.1)*.27+noise2(p*4.25)*.13+noise2(p*8.5)*.06;
 }
`
const vert=`varying vec3 wp; varying vec2 st;
 void main(){st=uv;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`
const deck=air+noise+`
 uniform sampler2D plates;
 varying vec2 st;
 void main(){
  vec2 p=wp.xz;float r=length(p);if(r>17.28)discard;
  vec3 v=normalize(cameraPosition-wp);
  float puddle=smoothstep(.44,.59,fb(p*1.35)+.08*noise2(p*12.));
  vec2 ripple=vec2(noise2(p*vec2(12.,29.)+clock*1.9),noise2(p*70.-clock))-.5;
  vec3 n=normalize(vec3(ripple.x*.084,1.,ripple.y*.12));
  vec3 h=normalize(v+normalize(vec3(-.52,.67,-.55)));
  float spec=pow(sat(dot(n,h)),18.);
  vec3 c=texture2D(plates,st).rgb*(vec3(.67,.86,.97)+flash*.34);
  c*=1.-.35*puddle;
  c+=vec3(.34,.73,.84)*(.12+.88*puddle)*(.59*spec+.25*(1.-v.y));
  c+=vec3(.16,.34,.38)*puddle*(.4+.51*flash);
  vec3 ray=reflect(-v,n);vec3 l=normalize(lamp-wp);
  float shine=pow(sat(dot(l,ray)),74.)*(.21+.92*puddle);
  float edges=pow(sat(1.-abs(r-16.)*.23),3.);
  float a=atan(p.x,p.y)*8.;
  float pool=pow(.5+.5*cos(a),12.)*edges;
  c+=vec3(1.,.53,.17)*(shine*on+pool*.7+pow(sat(dot(l,ray)),530.)*on);
  // The lamp grazes spray above the deck. Only puddles reflect its hot core.
  vec2 fromLamp=normalize(p-lamp.xz);
  float sweep=pow(abs(dot(normalize(beam.xz),fromLamp)),145.);
  float vapor=sweep*(.17+.23*puddle+.045*noise2(p*3.+clock))*on;
  c+=vec3(1.,.62,.24)*vapor;
  c+=vec3(.025,.26,.26)*edges;
  c+=vec3(.05,.34,.35)*pow(sat(1.-abs(r-4.8)),4.);
  c*=1.-smoothstep(16.5,17.4,r)*.6;
  gl_FragColor=vec4(fog(c),1.);
 }`
const oceanVert=`
 uniform float clock;
 varying vec3 wp;
 varying float peak;
 void main(){
  wp=(modelMatrix*vec4(position,1.)).xyz;
  vec2 p=wp.xz;
  peak=sin(dot(p,vec2(.37,.42))+clock*1.86)*.48+sin(p.y*.76-clock*1.73)*.32+sin(p.x*1.26+clock*2.32+p.y*.23)*.16+sin(dot(p,vec2(-.14,.22))+clock)*.49;
  wp.y+=peak;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`
const oceanFrag=air+noise+`
 varying float peak;
 void main(){
  vec2 p=wp.xz;
  vec3 v=normalize(cameraPosition-wp);
  vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));if(n.y<0.)n=-n;
  vec2 flow=p*vec2(3.6,8.)+vec2(-clock*1.4,clock*3.);
  float detail=fb(flow);
  n=normalize(n+vec3(detail-.5,.14,noise2(flow*.61)-.5)*.52);
  float fr=pow(1.-sat(dot(n,v)),3.);
  vec3 ray=reflect(-v,n);
  float shine=pow(sat(dot(ray,normalize(vec3(-.33,.36,-.81)))),23.);
  float lampSpec=pow(sat(dot(ray,normalize(lamp-wp))),44.);
  float foam=smoothstep(.97,1.29,peak*.51+detail*1.18+sat(1.-abs(length(p)-17.)*.35)*.73);
  vec3 c=mix(vec3(.014,.075,.135),vec3(.045,.43,.44),sat((peak+.6)*.41+detail*.26));
  c+=vec3(.11,.26,.34)*fr+vec3(.51,.9,1.)*shine+vec3(1.,.56,.21)*lampSpec*on;
  c+=flash*(.36+.34*n.y);
  c=mix(c,vec3(.59,.87,.88),foam*.85);
  gl_FragColor=vec4(fog(c),1.);
 }`
const sky=air+noise+`
 void main(){
  vec3 v=normalize(wp-cameraPosition);
  vec2 p=v.xz/(max(v.y,0.)+.14);
  float f=fb(p*5.+vec2(clock*.43,0.));
  float t=smoothstep(-.08,.48,v.y);
  vec3 c=mix(vec3(.12,.365,.42),vec3(.015,.043,.103),t);
  c+=vec3(.19,.34,.38)*(f-.6)*(1.4-t*.55);
  c+=pow(sat(dot(v,normalize(vec3(.13,.32,-.73)))),10.)*vec3(.12,.23,.29)*f;
  c+=flash*vec3(.6,.79,1.)*(.35+f);
  gl_FragColor=vec4(c,1.);
 }`
const mist=air+noise+`
 void main(){
  float r=length(wp.xz);
  float haze=smoothstep(16.,26.,r)*(1.-smoothstep(31.,68.,r));
  vec2 uv=wp.xz*vec2(.29,.56);
  float density=smoothstep(.31,.81,fb(uv+vec2(-clock*.62,clock*.12)));
  vec3 c=mix(vec3(.17,.47,.51),vec3(.58,.87,.87),density);
  gl_FragColor=vec4(c,haze*density*.57);
 }`
function machinery(F){
 const carousel=F.part(b=>{
  for(let i=0;i<24;i++){
   const a=i*TAU/24,x=Math.sin(a),z=Math.cos(a)
   b.box(i%3?bronze:brass,x*3.36,.015,z*3.36,.59,.038,.156,-.46,0,a)
   b.box(i%3?steel:mint,x*3.07,.048,z*3.07,.24,.022,.073,.81,0,a)
  }
  b.hoop(iron,0,0,0,3.52,.052,-.43,PI/2,0,64)
  b.hoop(steel,0,0,0,3.21,.06,-.74,PI/2,0,64)
 },1,false)
 const terminal=F.part(b=>{
  b.cyl(iron,0,.064,0,.72,.135,.81,-.56,12)
  b.cyl(steel,0,.164,0,.547,.134,.638,-.67,12)
  b.cyl(mint,0,.39,0,.412,.34,.423,1,12)
  for(let j=0;j<8;j++){
   const a=j*PI/4
   b.box(bronze,.44*Math.sin(a),.41,.44*Math.cos(a),.103,.41,.081,-.59,0,a)
  }
  b.cyl(brass,0,.604,0,.43,.108,.52,-.72,12)
  b.ball(mint,0,.623,0,.357,.111,.357,.91)
 },3)
 const frame=new T.Matrix4()
 return (s,t,fx)=>{
  frame.copy(transform(0,0,0,0,s?.stage===1?t*.27:0))
  carousel(frame)
  const completed=s?s.stage?3:s.part:0
  for(let i=0;i<completed;i++){
   const p=points[i]
   frame.copy(transform(p.x,0,p.z,0,t*.46))
   terminal(frame)
   fx.light(mint,p.x,.64,p.z,2.73,.51+.15*Math.sin(t*2.69+i))
  }
 }
}
function lighthouse(b){
 const z=-21
 const tier=(y,r,h,c,r2=r,f=-.42)=>b.cyl(c,0,y,z,r,h,r2,f,32)
 tier(0,5,6,navy,6);tier(4,2.5,5,ivory,3.56);tier(8.1,1.84,4,ivory,2.59)
 tier(5.35,2.62,1.42,0xbc4925,2.91);tier(2,3.53,.45,bronze)
 for(let i=0;i<16;i++){
  const a=TAU*i/16,u=Math.sin(a),v=Math.cos(a)
  const post=(r,y,h,w,d,c,f=0)=>b.box(c,u*r,y,z+v*r,w,h,d,f,0,a)
  b.rod(bronze,[u*3.52,1.6,z+v*3.52],[u*1.97,10,z+v*1.97],.125,.066,-.4)
  if(i%2===0){
   post(2.4,7.52,1.96,.58,.33,iron);post(2.58,7.52,1.61,.34,.06,0xffc567,1)
   post(3.48,2.46,2.66,1.04,.5,navy);post(3.75,2.71,1.88,.47,.04,hot,1)
   post(2.2,12.74,3.64,.15,.14,bronze,-.65)
   post(2.19,12.74,3.6,.048,.2,brass,.65)
  }
  post(3.28,11.25,1.07,.068,.068,brass)
  b.rod(iron,[u*2,9,z+v*2],[u*3.2,10.6,z+v*3.2],.14,.081)
 }
 for(const [y,r,h,c] of [[9.75,2.38,.28,bronze],[10,2.7,.34,navy],[10.38,3.14,.44,brass],[10.68,3.53,.24,iron],[10.88,2.33,.37,bronze],[14.39,2.5,.33,brass],[14.6,2.82,.28,iron],[14.84,2.36,.26,bronze]])tier(y,r,h,c)
 for(const y of [11.34,11.78])b.hoop(brass,0,y,z,3.28,.043,-.8)
 tier(12.72,1.46,3.34,0xffad3b,1.46,1)
 for(let i=-8;i<=8;i++){
  const r=1.91-Math.abs(i)*.042
  tier(12.72+i*.174,r,.112,i%3===0?0xffdb76:0xfff4be,r-.08,1)
 }
 tier(15.54,.44,1.33,navy,2.42)
 tier(16.28,.65,.22,brass);tier(17.36,.06,2,bronze,.38);tier(18.5,.04,1.9,iron)
 b.ball(0xff6235,0,19.54,z,.125,.16,.125,1)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  b.rod(brass,[Math.sin(a)*2.36,14.93,z+Math.cos(a)*2.36],[0,16.63,z],.071,.042)
 }
}
function detail(b){
 const rng=random(145)
 b.cyl(navy,0,-1.88,0,17.36,3.65,17.78,-.4,96)
 for(let j=0;j<3;j++)b.hoop(j===2?brass:iron,0,-.23-j*.52,0,17.4,.17,-.6,PI/2,0,96)
 for(let j=0;j<64;j++){
  const a=j*TAU/64,u=Math.sin(a),v=Math.cos(a)
  const at=(r,y,da=0)=>[Math.sin(a+da)*r,y,Math.cos(a+da)*r]
  const box=(r,y,w,h,d,c,f=0)=>b.box(c,...at(r,y),w,h,d,f,0,a)
  box(17.13,.04,1.53,.14,.32,j%2?bronze:steel,-.5)
  if(j%8===4||j===32||j===0)continue
  b.rod(steel,at(17,.03),at(17,.88),.055)
  if(j%8!==3&&j!==31&&j!==63)for(const h of [.44,.86])
   b.rod(h>.5?brass:iron,at(17,h),at(17,h,TAU/64),.052,.052,-.5)
  if(j%8===0){
   box(17.05,.63,.62,1.35,.62,iron);box(17.05,1.22,.8,.16,.8,bronze)
   b.cyl(hot,...at(17.05,1.53),.27,.55,.27,1,10)
   b.cyl(brass,...at(17.05,1.87),.22,.17,.42,-.3,10)
   box(16.71,.68,.36,.23,.061,mint,1)
  }
  if(j%8===2||j%8===6){
   box(17.56,-.38,2,2.03,1.7,navy)
   for(const r of [16.92,17.44,17.96]){
    b.cyl(steel,...at(r,.84),.23,.54,.23,-.4,10)
    b.cyl(bronze,...at(r,1.13),.26,.09,.26,-.3,10)
   }
   for(let k=0;k<2;k++)b.tube(k?iron:bronze,[at(17.6,-2,-.12),at(17.6,.09,-.1),at(16.45,.13,-.066),at(16.45-k*.2,.13,.045),at(17.6,.11,.1),at(17.6,-1,.12)],.083)
  }
  if(j%8===1){
   box(17.8,-1,1.03,3.85,1.22,steel)
   for(let i=0;i<5;i++)box(17.66,.09+i*.16,.96,.082,1.33,iron)
  }
 }
 // Feeder hoses run below grate level except at the relay collars.
 for(const {x,z} of points){
  const a=Math.atan2(x,z)
  for(const s of [-1,1]){
   const at=(r,d)=>[Math.sin(a)*r+Math.cos(a)*s*d,.068,Math.cos(a)*r-Math.sin(a)*s*d]
   const l=Math.hypot(x,z)
   b.tube(iron,[at(l+2.59,.28),at(l+3.32,.46),at(14.6,1),at(16.48,.4),at(17,.38)],.079)
   b.rod(bronze,at(l+2.52,.28),at(l+2.96,.36),.13)
  }
 }
 // Offshore caissons, derricks with rigging, and storm-battered sea stacks.
 for(let j=0;j<72;j++){
  const a=TAU*j/72,r=53+rng()*32,x=Math.sin(a)*r,z=Math.cos(a)*r
  b.cyl(0x102233,x,-2,z,1+rng()*5,3+rng()*20,5+rng()*7,0,7,.1,0,rng()*.6)
 }
 for(const [x,z] of [[-24,-31],[22,-34],[37,5],[-36,10],[30,32],[-14,42]]){
  const h=5+rng()*6
  b.cyl(iron,x,-1,z,4.2,6,4.5,0,12)
  b.cyl(steel,x,2,z,5,.34,5,0,12)
  for(const s of [-1,1]){
   b.rod(steel,[x+s*2,2,z],[x,h+3,z],.22,.13)
   b.rod(iron,[x+s*7,h+1,z],[x,h+3,z],.04)
   for(let i=0;i<6;i++)b.rod(iron,[x+s*2-i*s*.28,2+i*h/6,z],[x-s*2+i*s*.28,2+(i+1)*h/6,z],.079)
  }
  b.box(steel,x,h+1,z,15,.36,.54)
  b.rod(iron,[x+6,h,z],[x+6,h*.45,z],.046)
  b.ball(0xff5536,x,h+3,z,.2,.2,.2,1)
  for(let i=-3;i<=3;i++)b.box(hot,x+i,2,z+4.5,.38,.15,.28,1)
 }
}
export function station(scene,F,U){
 const rng=random(1),tex=new T.DataTexture(Uint8Array.from({length:65536},()=>rng()*256),256,256,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 U.grain={value:tex};U.plates={value:deckMap()}
 function mesh(g,fragmentShader,vertexShader=vert,side=T.FrontSide){
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,fragmentShader,vertexShader,side}))
  scene.add(m);return m
 }
 const ground=mesh(new T.PlaneGeometry(2048/56,2048/56),deck)
 ground.rotation.x=-PI/2
 const sea=mesh(new T.PlaneGeometry(204,204,196,196),oceanFrag,oceanVert,T.DoubleSide)
 sea.rotation.x=-PI/2;sea.position.y=-1.92
 mesh(new T.SphereGeometry(133,32,18),sky,vert,T.BackSide)
 const fog=mesh(new T.PlaneGeometry(145,145),mist,vert,T.DoubleSide)
 fog.rotation.x=-PI/2;fog.position.y=.44
 fog.material.transparent=true;fog.material.depthWrite=false;fog.material.forceSinglePass=true
 F.fixed(lighthouse);F.fixed(detail)
 const turbines=machinery(F)
 const shafts=[]
 for(let i=0;i<2;i++){
  const g=new T.CylinderGeometry(7.6,.74,57,32,1,true).rotateX(PI/2).translate(0,0,28.5)
  const beam=mesh(g,air+noise+`
   varying vec2 st;
   void main(){
    vec3 u=normalize(wp-cameraPosition);
    vec3 dir=normalize(wp-lamp);
    vec3 n=normalize(dir-beam*dot(beam,dir));
    float a=pow(max(0.,abs(dot(n,u))),1.6);
    float smoke=.48+fb(wp.xz*.45+vec2(clock,0.));
    gl_FragColor=vec4(1.,.69,.26,on*.56*smoke*(1.-st.y)*(.2+.8*a));
   }`,vert,T.BackSide)
  beam.material.transparent=true;beam.material.depthWrite=false;beam.material.blending=T.AdditiveBlending
  beam.position.copy(U.lamp.value);shafts.push(beam)
 }
 return (t,fx,s)=>{
  turbines(s,t,fx)
  const a=t*.53+.31,l=U.lamp.value
  U.beam.value.set(Math.sin(a),0,Math.cos(a))
  shafts[0].rotation.y=a;shafts[1].rotation.y=a+PI
  fx.light(0xff931e,0,12.7,-21,15,U.on.value*.68)
  fx.light(0xffe995,0,12.7,-20.1,7,.88)
  for(let i=0;i<8;i++)if(i!==0){
   const x=Math.sin(i*PI/4)*17,z=Math.cos(i*PI/4)*17
   fx.light(0xff982a,x,1.52,z,3.7,.88)
  }
 }
}
