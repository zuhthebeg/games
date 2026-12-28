import * as T from 'three';
import {V,paint} from './mesh.mjs';
import {L,WIDTH,at} from './race.mjs';
const vertex=`
 varying vec3 P;
 varying vec2 st;
 void main(){
   st=uv; P=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`;
const common=`
 varying vec3 P;
 varying vec2 st;
 uniform float time;
 uniform sampler2D grain;
 const vec3 sun=vec3(-.274,.124,-.954);
 float n(vec2 p){return texture2D(grain,p/256.).x;}
 float cloud(vec2 p){return n(p)*.55+n(p*2.25)*.27+n(p*5.1)*.12+n(p*11.8)*.06;}
 float beam(vec3 d){return max(0.,dot(d,sun));}
 vec3 haze(vec3 d){return mix(vec3(.99,.54,.59),vec3(1.,.77,.49),pow(beam(d),5.));}
`;
const sky=`
 void main(){
  vec3 d=normalize(P-cameraPosition);
  float y=max(d.y,0.),l=beam(d);
  vec3 c=mix(haze(d),vec3(.86,.37,.61),smoothstep(.0,.26,y));
  c=mix(c,vec3(.21,.23,.59),smoothstep(.12,.64,y));
  c=mix(c,vec3(.07,.10,.32),smoothstep(.6,1.,y));
  vec2 q=d.xz/(y+.065)*vec2(3.1,6.1)+vec2(time*.06,0.);
  float v=cloud(q),m=smoothstep(.43,.59,v)*smoothstep(.012,.16,y);
  vec3 edge=mix(vec3(1.,.61,.58),vec3(.48,.28,.61),smoothstep(.44,.68,v));
  edge+=vec3(.49,.24,.035)*pow(l,4.);
  c=mix(c,edge,m*.91);
  float b=distance(d,sun);
  c+=vec3(1.,.51,.18)*(.29*exp(-b*4.)+.58*exp(-b*12.));
  c=mix(c,vec3(1.,1.,.88),1.-smoothstep(.054,.056,b));
  gl_FragColor=vec4(c,1.);
 }`;
const sea=`
 void main(){
  vec3 d=normalize(P-cameraPosition);
  float dist=distance(P,cameraPosition);
  vec2 q=P.xz*vec2(.29,1.46);
  float w=cloud(q+time*.62)+n(q*3.1-time)*.18;
  float f=sin(P.z*2.+time+w*8.);
  vec3 c=mix(vec3(.07,.22,.43),vec3(.10,.64,.74),w*.84+f*.12);
  c=mix(c,vec3(.95,.37,.57),.58*smoothstep(.0,1.,1.+d.y));
  float s=pow(max(0.,dot(normalize(d.xz),normalize(sun.xz))),16.);
  c+=vec3(1.,.34,.09)*s*(.36+.62*w);
  c+=vec3(1.,.72,.39)*smoothstep(.67,.89,w+.091*f)*(.28+2.4*s);
  gl_FragColor=vec4(mix(c,haze(d),smoothstep(60.,550.,dist)),1.);
 }`;
const asphalt=`
 void main(){
  vec3 d=normalize(P-cameraPosition);float dist=distance(P,cameraPosition);
  float x=abs(st.x),s=st.y;
  float grit=n(st*94.)*.115+n(st*24.)*.095+n(st*vec2(6.,.7))*.056;
  float streak=smoothstep(.05,.54,abs(fract((x-.38)/2.88)-.5));
  vec3 c=vec3(.126,.115,.207)+vec3(.95,.98,1.)*grit+streak*.044;
  c+=vec3(.53,.2,.12)*pow(beam(d),18.)*(.49+grit*1.8);
  c+=vec3(.052,.022,.035)*sin(.15*s);
  // Broken shadows, pavement seams and sun glare.
  float pole=abs(mod(s+st.x*.53+6.,20.)-10.);
  float fringe=1.-smoothstep(.18,.49,pole);
  float shade=1.-smoothstep(1.8,5.,abs(mod(s+.31*st.x,36.)-14.));
  c*=1.-.25*fringe-.22*shade*smoothstep(0.,8.,x);
  float seam=1.-smoothstep(.02,.07+fwidth(s)*.65,abs(mod(s,18.)-9.));
  c-=.083*seam;
  c+=vec3(.32,.135,.055)*pow(beam(d),32.)*smoothstep(.05,.35,grit);
  float aa=min(.1,fwidth(st.x)*.7);
  float line=1.-smoothstep(.067,.094+aa,abs(x-2.9));
  c=mix(c,vec3(.98,.89,.82),line*(1.-smoothstep(2.7,2.86,mod(s,8.)))*.89);
  if(x>6.96)c=mix(c,vec3(.11,.1,.19),.53);
  if(abs(x-7.)<.088||abs(x-8.22)<.098)c=vec3(1.,.93,.76);
  if(x>7.26&&x<8.01)c=mod(s,5.)<2.5?vec3(.99,.24,.26):vec3(.99,.91,.77);
  if(x>8.)c+=vec3(.27,.1,.04);
  if(s<2.)c=mix(vec3(.123,.10,.17),vec3(1.,.89,.87),mod(floor(st.x*1.5)+floor(s*1.5),2.));
  float tunnel=smoothstep(755.,772.,s)*(1.-smoothstep(1028.,1045.,s));
  c=mix(c,c*vec3(.34,.35,.75)+vec3(.025,.03,.08)
    +vec3(.04,.34,.48)*pow(x/8.7,4.)+vec3(.14,.07,.21)*pow(max(0.,cos(.31416*s)),6.),tunnel);
  gl_FragColor=vec4(mix(c,haze(d),smoothstep(45.,315.,dist)*.86),1.);
 }`;
export function light(scene){
 const data=new Uint8Array(256*256);
 let seed=1567;for(let i=0;i<data.length;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;data[i]=seed>>>24}
 const tex=new T.DataTexture(data,256,256,T.RedFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 const uniforms={grain:{value:tex},time:{value:0}};
 function shader(f){return new T.ShaderMaterial({vertexShader:vertex,fragmentShader:common+f,side:T.DoubleSide,uniforms})}
 const dome=paint(scene,new T.SphereGeometry(760,32,20),shader(sky));dome.material.depthWrite=false;dome.renderOrder=-5;
 const water=paint(scene,new T.PlaneGeometry(3400,3400).rotateX(-Math.PI/2),shader(sea),510,-1,-290);
 const v=[],uv=[],indices=[];
 for(let i=0;i<=L/2;i++){
  for(const j of [-1,1]){
   const p=at(i*2,j*WIDTH);v.push(p.x,p.y,p.z);uv.push(j*WIDTH,i*2)
  }
  const k=i*2;if(i)indices.push(k-2,k-1,k,k-1,k+1,k)
 }
 const mesh=new T.BufferGeometry();
 mesh.setAttribute('position',new T.Float32BufferAttribute(v,3));mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));mesh.setIndex(indices);
 paint(scene,mesh,shader(asphalt));
 scene.fog=new T.FogExp2(0xffae9e,.0043);
 scene.add(new T.HemisphereLight(0xfff3ff,0xb693cf,1.68));
 const sunLight=new T.DirectionalLight(0xffcd96,2.52);sunLight.position.set(-.7,.86,-1);scene.add(sunLight);
 const fill=new T.DirectionalLight(0x99e4ff,1.05);fill.position.set(.6,.53,1);scene.add(fill);
 return (time,cam)=>{uniforms.time.value=time;dome.position.copy(cam.position)}
}
export function halo(){
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const c=cv.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
 for(const [p,a] of [[0,1],[.14,.84],[.31,.4],[.57,.115],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,128,128);const map=new T.CanvasTexture(cv);
 return (parent,color,size,shadow=false)=>{
  if(shadow){
   const m=paint(parent,new T.PlaneGeometry(size*.81,size*1.47).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,color,opacity:.94,transparent:true,depthWrite:false}));
   return m
  }
  const s=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.scale.setScalar(size);parent.add(s);return s
 }
}
