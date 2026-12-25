'use strict';
const T=THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), {sin,cos,PI,abs,min,max,exp,sqrt,pow}=Math,TAU=PI*2,clamp=(n,l=0,h=1)=>max(l,min(h,n)),mix=(a,b,q)=>a+(b-a)*q,rand=(a,b)=>mix(a,b,Math.random()),smooth=(q)=>q*q*(3-2*q);
const $=id=>document.getElementById(id),scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.15,700);
const renderer=new T.WebGLRenderer({antialias:true,canvas:$('world'),powerPreference:'high-performance',alpha:false});
const texCanvas=document.createElement('canvas');texCanvas.width=texCanvas.height=96;let ctx=texCanvas.getContext('2d'),gradient=ctx.createRadialGradient(48,48,0,48,48,48);
for(let [t,a] of [[0,1],[.09,.95],[.22,.52],[.43,.19],[.72,.05],[1,0]])gradient.addColorStop(t,'rgba(255,255,255,'+a+')')
ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);const flare=new T.CanvasTexture(texCanvas);
function add(parent,o,x=0,y=0,z=0){parent.add(o);o.position.set(x,y,z);return o}
const group=(p,...args)=>add(p,new T.Group(),...args);
const uniforms={t:{value:0},dist:{value:0},phase:{value:0},ratio:{value:1},sun:{value:V(.3,.19,-1).normalize()}};
const worldShader=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms,vertexShader:`
varying vec3 ray;
void main(){gl_Position=vec4(position.xy,1.,1.);ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);}`,
fragmentShader:`
uniform vec3 sun;uniform float t,dist,phase;varying vec3 ray;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){vec2 u=fract(p);u=u*u*(3.-2.*u);vec2 a=floor(p);return mix(mix(hash(a),hash(a+vec2(1,0)),u.x),mix(hash(a+vec2(0,1)),hash(a+1.),u.x),u.y);}
float fb(vec2 p){float v=0.;float a=.55;for(int i=0;i<5;i++){v+=noise(p)*a;p=mat2(1.65,1.25,-1.25,1.65)*p+4.;a*=.51;}return v;}
vec3 pal(vec3 a,vec3 b,vec3 c){return mix(mix(a,b,min(phase,1.)),c,max(phase-1.,0.));}
void main(){
 vec3 rd=normalize(ray);
 vec3 haze=pal(vec3(.95,.966,.89),vec3(1.,.67,.45),vec3(.64,.46,.67));
 vec3 zen=pal(vec3(.055,.32,.57),vec3(.16,.11,.3),vec3(.015,.035,.135));
 vec3 deep=pal(vec3(.006,.18,.29),vec3(.09,.05,.16),vec3(.015,.015,.10));
 vec3 light=pal(vec3(1.,.91,.57),vec3(1.,.48,.16),vec3(1.,.23,.05));
 float h=abs(rd.y),e=length(vec3(rd.x,h,rd.z)-sun);
 vec3 sky=mix(haze,zen,1.-exp(-h*4.7));
 vec3 col;
 if(rd.y>0.){
 vec2 uv=rd.xz/(rd.y+.055)*1.35+vec2(t*.015,-dist*.00034);
 float cloud=fb(uv)*.72+fb(uv*.35+7.)*.38;
 float rim=fb(uv*.97-vec2(.0,.12));
 vec3 vap=mix(zen*.86,haze*1.13,smoothstep(.31,.73,rim)*.83+.27);
 col=mix(sky,vap,smoothstep(.48,.67,cloud)*.85);
 col+=light*(.035/(e+.03)+.26*exp(-e*6.));
 float radius=mix(.044,.117,clamp(phase-.5,0.,1.));
 col=mix(col,light*1.8,1.-smoothstep(radius,radius+.003,e));
 col+=light*.28*exp(-abs(e-radius)*52.);
 col=mix(col,zen*.34,(1.-smoothstep(radius*.92,radius*.94,e))*smoothstep(1.55,2.,phase));
 float star=hash(floor(rd.xy*480.));
 col+=step(.998,star)*smoothstep(.12,.52,h)*max(phase-1.,0.);
 }else{
 float depth=cameraPosition.y/max(.001,h);
 vec2 p=cameraPosition.xz+rd.xz*depth;p.y-=dist;
 vec2 u=p*vec2(.24,.64);
 float a=fb(u*.072+vec2(t*.1,t*-.15));
 float b=noise(u*.42+vec2(t*.13,a*4.));
 float w=noise(u*1.1+vec2(a+t*.17,b*1.8))+b*.65+a*.46;
 vec3 sea=mix(deep,pal(vec3(.015,.61,.65),vec3(.38,.16,.24),vec3(.13,.145,.31)),smoothstep(.28,.77,a));
 col=mix(sea,sky*.84,clamp(.51-h*.83+(w-1.)*.39,.0,.91));
 float x=rd.x-sun.x+(w-1.)*.1;
 float lane=exp(-x*x*42.);
 col+=light*lane*(.12+.89*smoothstep(1.04,1.55,w)+.56*smoothstep(1.55,1.85,w));
 col+=haze*smoothstep(1.54,1.83,w)*.55;
 col=mix(col,haze,.8*exp(-h*19.));
 }
 col=mix(haze,col,smoothstep(.0,.028,h));
 gl_FragColor=vec4(col,1.);
}`})
let sky=add(scene,new T.Mesh(new T.PlaneGeometry(2,2),worldShader));sky.frustumCulled=false;sky.renderOrder=-100;
scene.fog=new T.FogExp2(0xbadbe5,.009)
let hemi=add(scene,new T.HemisphereLight(0xe6fbff,0x889bbe,.91)),sunlight=add(scene,new T.DirectionalLight(0xffe1a6,1.12),8,14,4),backlight=add(scene,new T.DirectionalLight(0x96f5ff,.72),-4,6,-8);
const box=new T.BoxGeometry(1,1,1),gem=new T.OctahedronGeometry(.5),orb=new T.IcosahedronGeometry(.5,1),tube=new T.CylinderGeometry(.5,.5,1,8),cone=new T.ConeGeometry(.5,1,7),ring=new T.TorusGeometry(1,.045,6,48);
let mats={};
function mat(c){if(typeof c==='object')return c;return mats[c]??=(typeof c==='string'&&c.startsWith('!')?new T.MeshBasicMaterial({color:'#'+c.slice(1),side:T.DoubleSide}):new T.MeshPhongMaterial({color:c,flatShading:true,shininess:28,specular:0x393739,side:T.DoubleSide}))}
function mesh(p,geo,c,x,y,z,w=1,h=w,d=w){let m=add(p,new T.Mesh(geo,mat(c)),x,y,z);m.scale.set(w,h,d);return m}
function rod(p,a,b,r,c,geo=tube){let dir=b.clone().sub(a),mid=a.clone().lerp(b,.5),m=mesh(p,geo,c,mid.x,mid.y,mid.z,r,dir.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return m}
function glow(p,c,x,y,z,size,opacity=.85){
 let m=add(p,new T.Sprite(new T.SpriteMaterial({map:flare,opacity,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending})),x,y,z);m.scale.setScalar(size);return m}
function plate(p,c,verts,h=.12){
 let pos=[],n=verts.length;
 function tri(a,b,d,s=0,t=0,u=0){for(let [i,k] of [[a,s],[b,t],[d,u]])pos.push(verts[i][0],verts[i][1]+k,verts[i][2])}
 for(let i=1;i<n-1;i++){tri(0,i,i+1);tri(0,i+1,i,-h,-h,-h)}
 for(let i=0;i<n;i++){let j=(i+1)%n;tri(i,j,i,0,0,-h);tri(i,j,j,-h,0,-h)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();return mesh(p,geo,c,0,0,0)
}
// Bake fixed assemblies to vertex-coloured surfaces; keep moving parts independent.
const painted=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,specular:0x393d46,shininess:29}),luminous=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function bake(g){
 for(const bright of [false,true]){
  let pos=[],colors=[],normal=[];
  for(let ob of [...g.children]){
   if(!ob.isMesh||!!ob.material.isMeshBasicMaterial!==bright)continue;
   ob.updateMatrix();let geo=ob.geometry.index?ob.geometry.toNonIndexed():ob.geometry.clone();geo.applyMatrix4(ob.matrix);
   let co=ob.material.color;
   pos.push(...geo.attributes.position.array);normal.push(...geo.attributes.normal.array);
   for(let i=0;i<geo.attributes.position.count;i++)colors.push(co.r,co.g,co.b);
   g.remove(ob);geo.dispose()
  }
  if(!pos.length)continue;
  let geo=new T.BufferGeometry();for(let [n,a] of [['position',pos],['color',colors],['normal',normal]])geo.setAttribute(n,new T.Float32BufferAttribute(a,3))
  add(g,new T.Mesh(geo,bright?luminous:painted))
 }
 return g
}
const basalt=0x344759,jade=0x167671,gold=0xe3ab52,bone=0xeee3bd,ink=0x152337,red=0xc03527,ice='!59faff',fire='!ff5418';
let reefs=[];
for(let i=0;i<12;i++){
 const g=group(scene);let high=rand(7,32);
 for(let j=0;j<14;j++){
 let x=rand(-9,9),z=rand(-8,8),h=high*(1-abs(x)*.057)*rand(.48,1.2),r=rand(3,8);
 mesh(g,tube,j%3?basalt:0x50656b,x,h*.42,z,r,h*1.15,r).rotation.z=x*-.018;
 mesh(g,orb,j%2?jade:0x648a65,x,h*.98,z,r*1.17,2,r*1.22)
 }
 let y=high+1;
 for(let j=-1;j<=1;j+=2){
  mesh(g,box,bone,4*j,y+3,0,1.6,14,2);
  for(let k=0;k<3;k++)mesh(g,box,k===2?gold:basalt,4*j,y+7+k*1.5,0,2.1,.52,2.45)
  mesh(g,cone,ink,j*4,y+12,0,2,6,2);
 }
 if(i%2){mesh(g,box,basalt,0,y+8,0,14,1,2);mesh(g,box,gold,0,y+8.65,0,15,.38,2.2);mesh(g,ring,gold,0,y+5,0,3);mesh(g,gem,ice,0,y+5,0,1,3,1)}
 else{let r=mesh(g,ring,bone,0,y+4,0,9);r.rotation.y=.25;mesh(g,ring,gold,0,y+4,0,8)}
 bake(g);g.position.set((i%2?1:-1)*rand(24,63),0,-i*22);reefs.push(g)
}
let motes=new T.BufferGeometry(),specks=new Float32Array(3*420)
for(let i=0;i<specks.length;i+=3){specks[i]=rand(-50,50);specks[i+1]=rand(.2,30);specks[i+2]=rand(-135,12)}
motes.setAttribute('position',new T.BufferAttribute(specks,3));add(scene,new T.Points(motes,new T.PointsMaterial({size:.145,color:0xffecb7,transparent:true,opacity:.8})))
const palettes=[[0xb8e0e5,0xffe5c5,0xe7feff],[0xe09b7b,0xffb571,0xc1b6ec],[0x685777,0xff8468,0x94b1ed]].map(r=>r.map(c=>new T.Color(c)));
function horizon(dt,clock,speed,phase){
 let u=uniforms;u.t.value=clock;u.dist.value+=dt*speed;u.phase.value=phase;u.sun.value.set(min(.35,cam.aspect*.34),.22+.1*phase,-1).normalize()
 let k=phase>1?1:0
 ;[scene.fog.color,sunlight.color,hemi.color].forEach((col,i)=>col.copy(palettes[k][i]).lerp(palettes[k+1][i],phase-k))
 for(let g of reefs){g.position.z+=speed*dt;if(g.position.z>35){g.position.z-=264;g.position.x=Math.sign(g.position.x)*rand(23,65)}}
 for(let i=2;i<specks.length;i+=3){specks[i]+=speed*dt;if(specks[i]>14)specks[i]-=150}
 motes.attributes.position.needsUpdate=true;
}
