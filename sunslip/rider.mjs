import * as T from 'three';
import {V,group,paint,Batch,flat,up,batchRider} from './mesh.mjs';
import {at,clamp} from './race.mjs';
const black=0x11132c,ink=0x262944,metal=0x707992,white=0xfff9ec;
export const teams=[0x42ffeb,0xff5373,0xffcb3e,0xac87ff];
const coat=[0xf5fbff,0xe43160,0xff8a20,0x693cf1];
const torus=new T.TorusGeometry(1,.12,5,28),disc=new T.CylinderGeometry(1,1,1,20);
function wheel(b,c,x,y,z,r,d,axis=0){
 b.add(disc,c,[x,y,z],[r,d,r],axis?[0,0,Math.PI/2]:[Math.PI/2,0,0])
}
function limb(parent,part,c,sign){
 const b=new Batch();
 const leg=part<2,shin=part===1;
 const w=leg?.103:.061;
 b.loft(black,[[0,w*.69,w*.69],[.1,w,w],[.35,w*1.12,w*1.16],[.73,w*.84,w*.97],[1,w*.69,w*.74]]);
 b.oval(ink,0,0,0,w*.8,.15,w*.88);
 if(shin||part===3){
  b.loft(c,[[.18,w*1.17,w*1.26],[.25,w*1.29,w*1.38],[.54,w*1.27,w*1.36,.004],[.89,w*.91,w*.98]],9);
  b.box(ink,sign*w,.41,0,.026,.37,w*1.15,[.15,0,sign*.02]);
  b.box(black,0,.53,w*1.28,w,.49,.032,[-.09,0,0]);
  b.box(0x54e4ff,0,.5,w*1.47,w*.39,.26,.016,[-.09,0,0]);
 }else{
  b.loft(c,[[.08,w*1.11,w*1.17],[.22,w*1.2,w*1.28],[.38,w*1.22,w*1.27]]);
  b.box(c,sign*w*.94,.49,.02,.022,.44,.067,[0,0,sign*.075]);
  b.box(white,0,.64,w*1.045,w*1.23,.036,.016);
 }
 return b.build(parent)
}
function bone(m,a,b){
 m.position.copy(a);const v=b.clone().sub(a);
 m.scale.y=v.length();m.quaternion.setFromUnitVectors(up,v.normalize())
}
function trail(scene,col){
 const n=30,mem=[],g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*6),3),cs=[],ind=[],c=new T.Color(col);
 for(let i=0;i<n;i++){
  for(let j=0;j<2;j++)cs.push(c.r,c.g,c.b,(1-i/n)**2*.9);
  let a=i*2;if(i)ind.push(a-2,a-1,a,a,a-1,a+1)
 }
 g.setIndex(ind);g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(cs,4));
 const m=paint(scene,g,new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
 m.frustumCulled=false;
 return (v,w,power,dt)=>{
  if(!dt||!mem.length||v.distanceTo(mem[0])>10){mem.length=0;while(mem.length<n)mem.push(v.clone())}
  if(v.distanceTo(mem[0])>(power?.58:.27)){mem.unshift(v);mem.pop()}
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){
   const a=i?mem[i]:v, t=(j-.5)*(power?.148:.059)*(1-i/n);
   pos.setXYZ(i*2+j,a.x+w.x*t,a.y,a.z+w.z*t)
  }
  pos.needsUpdate=true;
 }
}
export function racer(scene,id,glow){
 const container=group(scene);scene=container;
 const color=coat[id],neon=teams[id],root=group(scene),body=group(root),head=group(body,0,.691,-.048);
 const shell=new Batch(),light=new Batch();
 shell.loft(ink,[[-.154,.105,.105],[-.08,.194,.15],[.03,.18,.135],[.19,.143,.114],[.39,.208,.152],[.49,.223,.115],[.555,.087,.087]]);
 shell.loft(color,[[.09,.169,.136],[.22,.166,.137],[.42,.245,.163],[.49,.25,.128],[.55,.1,.11]]);
 shell.loft(black,[[.038,.19,.145],[.101,.188,.14]]);
 shell.oval(ink,0,.559,0,.119,.128,.121);
 for(const s of [-1,1]){
  shell.oval(color,s*.224,.44,.005,.091,.088,.112);
  shell.box(black,s*.145,.316,.132,.113,.34,.086,[0,0,-s*.31]);
  shell.box(color,s*.156,.339,.185,.068,.276,.058,[0,0,-s*.32]);
  light.box(neon,s*.16,.335,.217,.019,.166,.01,[0,0,-s*.32]);
  shell.box(black,s*.169,.035,.036,.056,.103,.152,[0,.28*s,0]);
 }
 wheel(shell,black,0,.225,.21,.17,.11);wheel(shell,metal,0,.225,.275,.151,.026);
 wheel(shell,black,0,.225,.294,.139,.025);
 for(let i=0;i<9;i++){
  const a=i*2*Math.PI/9;
  shell.box(metal,.082*Math.cos(a),.225+.082*Math.sin(a),.31,.073,.014,.013,[0,0,a+.5]);
 }
 light.add(torus,neon,[0,.225,.324],[.12,.12,.12]);wheel(light,white,0,.225,.329,.05,.01);
 shell.build(body);light.build(body,flat);
 const helmet=new Batch();
 helmet.loft(black,[[-.102,.065,.09,-.037],[-.057,.123,.146,-.024],[.072,.15,.167],[.169,.111,.135],[.2,.01,.01]]);
 helmet.oval(color,0,.095,.026,.155,.133,.166);
 helmet.oval(0x1c2b50,0,.036,-.085,.151,.098,.138);
 helmet.oval(0x7ef4ff,0,.074,-.117,.145,.025,.112);
 for(const s of [-1,1]){
  wheel(helmet,ink,.145*s,.027,0,.083,.045,1);
  wheel(helmet,neon,.17*s,.027,0,.056,.012,1);
  helmet.box(color,.118*s,.133,.127,.042,.064,.227,[-.37,.21*s,0]);
 }
 helmet.build(head);
 const hair=group(head,0,.17,.144);
 for(let i=-2;i<=2;i++){
  const b=new Batch(),length=.73-.055*Math.abs(i);
  const shade=id?[0,0x482147,0x531e25,0xf4edff][id]:[0xbc9cf3,0xffd4ce,0xfff3ea,0xffbebb,0xe2b8fc][i+2];
  b.loft(shade,[[0,.028,.027],[.09,.047,.038,.011],[.22,.044,.035,.045,.022*i],[.36,.034,.03,.042,.045*i],[length,.002,.002,.102,.067*i]],7);
  b.build(hair).rotation.x=Math.PI/2;
 }
 const tails=[];
 for(const s of [-1,1]){
  const b=new Batch();b.loft(id?white:0xff3d49,[[0,.038,.018],[.18,.053,.018],[.43,.039,.012,.044],[.69,.005,.005,.13]],6);
  const m=b.build(body);m.position.set(s*.159,.11,.08);tails.push(m);
 }
 const limbs=[-1,1].map(s=>{
  const boot=group(root),b=new Batch(),l=new Batch();
  b.oval(black,0,.081,-.046,.102,.09,.208);
  b.box(color,0,.073,-.077,.182,.09,.334,[-.08,0,0]);
  b.box(ink,0,-.005,-.05,.103,.057,.451);
  for(const z of [-.21,-.115,-.02,.075])wheel(b,metal,0,-.046,z,.048,.057,1);
  wheel(b,ink,0,.071,.128,.095,.128);wheel(l,neon,0,.071,.196,.077,.012);
  b.build(boot);l.build(boot,flat);
  const palm=new Batch();palm.oval(black,0,0,0,.06,.094,.052);palm.box(color,0,.01,.04,.08,.08,.027);
  const jet=glow(boot,neon,.56);jet.position.set(0,.071,.23);
  const flame=paint(boot,new T.ConeGeometry(.061,1,8),new T.MeshBasicMaterial({color:0xfffbe6}));
  flame.rotation.x=Math.PI/2;
  return {s,boot,hand:palm.build(root),bones:[0,1,2,3].map(k=>limb(root,k,color,s)),jet,flame,streak:trail(scene,neon)}
 });
 const shadow=glow(root,0x070b22,3.8,true);shadow.position.y=.029;
 const core=glow(body,neon,.54);core.position.set(0,.29,.36);
 batchRider(scene,root);
 return function pose(r,time,dt){
  container.visible=!!r;if(!r)return;
  const pt=at(r.s,r.lane),u=r.lean,a=Math.abs(u),p=r.boost>0,k=clamp(r.v/30),cycle=Math.sin(r.pose)*(1-a)*k;
  root.position.set(pt.x,pt.y+.022,pt.z);root.rotation.set(pt.slope,-pt.yaw,pt.bank,'YXZ');
  body.position.set(u*.355-cycle*.104,.924-.215*a-.077*k+.032*cycle*cycle,-.06);
  body.rotation.set(-.19-.465*k-.14*a-(p?.125:0),-.32*cycle-.15*u,-.77*u,'ZXY');
  head.rotation.set(-body.rotation.x*.78,-.46*u,.4*u);
  hair.rotation.set(-body.rotation.x-.48*(1-k)+.085*Math.sin(time*16),-.82*u+.37+.16*Math.sin(time*12),0);
  tails.forEach((m,j)=>m.rotation.set(Math.PI*.5-body.rotation.x+.077*Math.sin(time*17+j)-1.3*(1-k),.42*(j?1:-1)-.56*u+.16*Math.sin(time*8+j),0));
  core.scale.setScalar(p?.53:.28+.03*Math.sin(time*22));
  for(const {s,boot,hand,bones,jet,flame,streak} of limbs){
   const push=Math.max(0,s*cycle),inside=s*u;
   const ankle=V(s*(.143+.44*push+.136*a)+u*.08,.102+.103*push,.122+.49*push-.26*inside+.144*Math.min(0,s*cycle));
   const hip=body.position.clone().add(V(s*.108,0,0));
   const knee=ankle.clone().lerp(hip,.515);
   knee.z-=Math.sqrt(Math.max(.011,.466**2-hip.distanceToSquared(ankle)/4));knee.x+=.123*u;
   bone(bones[0],hip,knee);bone(bones[1],knee,ankle);
   boot.position.copy(ankle);boot.rotation.set(-.16*push,-s*.25*push-.12*u,-u*.45);
   const shoulder=V(s*.242,.44,0).applyQuaternion(body.quaternion).add(body.position);
   const elbow=shoulder.clone().add(V(s*(.172+.117*a),-.212-.08*inside,.04-.29*s*cycle+.16*k-.19*inside));
   const wrist=elbow.clone().add(V(s*(.11+.105*a),-.155-.195*inside,-.21-.25*s*cycle+.32*k-.27*inside));
   wrist.y=Math.max(.092,wrist.y);
   bone(bones[2],shoulder,elbow);bone(bones[3],elbow,wrist);hand.position.copy(wrist);hand.quaternion.copy(bones[3].quaternion);
   jet.scale.setScalar((p?1.08:.64)*(.99+.12*Math.sin(time*37)));
   flame.scale.y=(p?.86:.26)*k+.06;flame.position.set(0,.071,.19+flame.scale.y*.5);
   streak(boot.localToWorld(V(0,.071,.23)),V(Math.cos(pt.yaw),0,Math.sin(pt.yaw)),p,k?dt:0)
  }
 }
}
