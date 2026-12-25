'use strict';
// Flight hardware is mounted to the same airframe the player sees on the title.
const fittings=Object.fromEntries(perks.map(([, ,id])=>[id,group(hero)]));
for(let s of [-1,1]){
 let p=fittings.power;
 rod(p,V(2*s,.34,1.58),V(2*s,.34,-.62),.23,ink);
 rod(p,V(2*s,.34,.3),V(2*s,.34,-.71),.14,ice);
 mesh(p,tube,gold,2*s,.33,.54,.34,.66,.34).rotation.x=PI/2;
 p=fittings.armor;
 for(let i=0;i<4;i++){
  mesh(p,gem,i===1?bone:gold,s*(.42+i*.27),.46-i*.025,.28+i*.33,.61,.48,1.42).rotation.y=.17*s
 }
 p=fittings.time;
 for(let i=0;i<3;i++){
  let x=1.4+i*.37;
  plate(p,i===2?ice:jade,[[s*x,.27,1.35],[s*(x+.28),.36,1.24],[s*(x+1.45),.83,3.42-i*.33],[s*(x+.43),.46,2.4-i*.24]])
 }
 p=fittings.core;
 mesh(p,gem,fire,.47*s,.69,1.25,.3,.37,1.2);glow(p,0xffb333,.47*s,.7,1.57,1.32)
}
mesh(fittings.core,ring,gold,0,.98,1.44,.61);
for(let p of Object.values(fittings)){bake(p);p.visible=false}
function hardware(ids){for(let id in fittings)fittings[id].visible=ids.includes(id)}
// A high, stationary archipelago gives the near-field skerries their parallax.
let farIsles=group(scene);
for(let i=0;i<14;i++){
 let g=group(farIsles,(i%2?1:-1)*(26+i*5.7),rand(14,42),rand(-171,-98));
 for(let j=0;j<8;j++){
  let x=rand(-8,8),r=rand(3,8),z=rand(-4,4),h=rand(5,18);
  mesh(g,cone,basalt,x,-h/2,z,r,h,r).rotation.z=PI;
  mesh(g,orb,jade,x,0,z,r,2,r)
 }
 for(let j=-1;j<=1;j++){
  let h=j===0?10:6;
  mesh(g,tube,bone,j*3,h*.48,0,2,h,2);
  mesh(g,cone,gold,j*3,h+1.41,0,2.52,4,2.52)
 }
 mesh(g,ring,gold,0,6,-3,9);
 bake(g)
}
let mist=[];
function spray(x,y,z,count,speed){
 for(let i=0;i<count&&mist.length<200;i++){
  let a=rand(0,TAU),s=rand(.2,1)*speed;
  mist.push({v:V(x+rand(-.5,.5),y,z),d:V(cos(a)*s*.72,rand(.4,1.8)*s,sin(a)*s*.54+9),t:rand(.43,1.28)})
 }
}
function water(dt){
 farIsles.position.y=sin(clock*.66)*1.8;
 if(G.stage==='intro'){
  let t=G.tm/2.7,b=bosses[2];
  b.g.visible=t<.91;
  b.g.position.set((1-2.6*t)*min(10,cam.aspect*5.8),10+sin(t*PI)*5-t*t*37,-21+sin(t*PI)*6);
  b.g.rotation.set(t*1.36,-.32+t*.2,-t*.61);b.g.scale.setScalar(portrait?.82:1.08);pose(2,clock,.33);
  if(t>.55&&t<.81){
   if(!G.splashed){tone(4500,110,1.22,.74,'air');G.splashed=true;shake=.56}
   spray(b.g.position.x,0,b.g.position.z,6,12)
  }
 }
 if(G.stage==='fall'&&G.tm>1.8&&G.tm<2.58)spray(G.foes[0].pos.x,0,G.foes[0].pos.z,9,14);
 if(state==='fight'&&G.py<3.15){
  spray(G.px,.08,.2,1,1.6);
 }
 for(let i=mist.length-1;i>=0;i--){
  let a=mist[i];a.v.addScaledVector(a.d,dt);a.d.y-=dt*27;a.t-=dt;
  if(a.t<=0||a.v.y<0||a.v.z>11)mist.splice(i,1)
 }
}
function foam(){
 for(let a of mist){
  let o=project(a.v),m=project(a.v.clone().addScaledVector(a.d,-.047));
  pen.globalAlpha=min(.76,a.t*1.64);
  line(o,m,'#b3f7ff',2.6);disc(o,1.37,'#fff')
 }
 pen.globalAlpha=1;
 if(state!=='fight'||G.stage==='chase')return;
 if(G.hp<=30)for(let j of skiff.jets){
  let o=project(j.getWorldPosition(V()));
  for(let i=0;i<8;i++){
   let s=(clock*1.46+i*.125)%1;
   disc({x:o.x+7*sin(i*3+clock*2)*s,y:o.y+88*s},s*9,s<.34?'#ffa650a6':'#18263167')
  }
 }
}
// Golden crow: cosmetic unlock, same collision point and weapon timings.
const crow=group(hero),crowWings=[];
for(let s of [-1,1]){
 let w=group(crow,.44*s,0,.2);crowWings.push(w);
 for(let i=0;i<7;i++){
  let a=i*.24,b=3.92-i*.38,k=i*.31-.61;
  const body=[[a*s,.11,k-.64],[(a+.45)*s,.21,k-.59],[b*s,.34+i*.081,1.53+i*.26],[(b-.71)*s,.09+i*.079,1.19+i*.22]];
  plate(w,i%2?0x232341:0x382144,body,.19);
  rod(w,V(...body[1]),V(...body[2]),.085,gold);rod(w,V(...body[3]),V(...body[2]),.065,'!ffb733')
 }
 mesh(w,gem,fire,1.23*s,.44,.16,.29,.26,1.39).rotation.y=.36*s;
 bake(w);
 rod(crow,V(.47*s,0,-1.56),V(.64*s,0,1.79),.62,0x151933);
 for(let i=0;i<4;i++)mesh(crow,tube,i===3?fire:gold,.65*s,0,1.07+i*.24,.7,.13,.7).rotation.x=PI/2
 plate(crow,gold,[[0,.22,.52],[s*.85,1.32,1.71],[s*.84,1.54,2.44],[s*.28,.34,1.63]])
}
mesh(crow,gem,ink,0,.06,-.12,1.5,1.12,5.9);
mesh(crow,gem,gold,0,.45,-1,.77,.58,4.14);
mesh(crow,orb,0x451f44,0,.55,-.56,.67,.66,1.84);
mesh(crow,orb,fire,0,.63,-.54,.48,.57,1.33);
mesh(crow,ring,'!ffac32',0,.73,.58,1.12).rotation.x=1.19;
bake(crow);
function livery(on){
 crow.visible=!!on;
 for(let m of hero.children)if(m.isMesh||skiff.wings.includes(m))m.visible=!on;
 $('hangar').hidden=!save.unlocked;
 $('hangar').textContent=(on?'금오':'백로')+' ⇄'
}
$('hangar').onclick=()=>{if(!save.unlocked)return;save.crow=!save.crow;livery(save.crow);persist();chime()}
livery(save.crow);
