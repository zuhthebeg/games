'use strict';
// Cross the plane at z=0. The flight director draws the actual intercept, not the distant ring.
function portal(){
 let g=group(scene),hoop=group(g),r=2.04;
 mesh(hoop,ring,'!ffe585',0,0,0,r);
 mesh(hoop,ring,gold,0,0,-.32,r*1.14);
 for(let j=0;j<24;j++){
  let a=j*PI/12,c=cos(a),s=sin(a),k=j%3===0;
  mesh(hoop,k?gem:box,k?bone:'!fffaab',c*r*1.16,s*r*1.16,-.24,k?.35:.28,k?1:.075,.22).rotation.z=a-PI/2
 }
 bake(hoop);
 for(let s of [-1,1]){
  let post=group(g,s*3.52,-.39,-.68);
  mesh(post,box,ink,0,-6,0,.56,15,.71);
  mesh(post,cone,gold,0,2.5,0,.88,3,.88);
  for(let i=0;i<5;i++)mesh(post,tube,i===2?ice:bone,0,i*.51-1,0,1,.24,1);
  bake(post);glow(post,0xffad45,0,3.89,0,2.07)
 }
 g.visible=false;return {g,hoop}
}
const portals=[portal(),portal(),portal()];
function breakwater(i){
 let g=group(scene),r=18+(i%3)*2;
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   let v=s*(r+j*1.96),y=10+sin(j*1.83+i*2)*3;
   mesh(g,tube,j===1?jade:basalt,v,y-3,-j*1.2,2.25,y*2+6,2.5);
   mesh(g,tube,gold,v,y*2,-j*1.2,2.28,.45,2.55);
   mesh(g,cone,bone,v,y*2+4,-j*1.2,2,8,2.15)
  }
  for(let j=0;j<8;j++){
   let a=(j-3.5)*.86;
   mesh(g,box,j%3?bone:gold,s*r,7,a,2.6,1.3,.66);
   mesh(g,gem,ice,s*(r-1.37),7,a,.33,.95,.46)
  }
 }
 let arc=mesh(g,ring,basalt,0,6,0,r);arc.scale.z=34;
 mesh(g,ring,gold,0,6,1.25,r*.98);
 for(let j=0;j<15;j++){
  let a=(j+1)*PI/16;
  mesh(g,box,j%4?basalt:gold,r*cos(a),6+r*sin(a),0,1.83,1.55,3).rotation.z=a
 }
 mesh(g,gem,gold,0,r+5,0,4,7,3);mesh(g,gem,ice,0,r+4,1.35,1.7,4,1.5)
 bake(g);g.position.z=-75-i*146;return g
}
const gates=Array.from({length:3},(_,i)=>breakwater(i));
function scenery(dt,speed){
 for(let g of gates){
  g.position.z+=speed*dt;
  if(g.position.z>32)g.position.z-=438
 }
}
const paths=[
 [[0,4.6],[-.42,4.4],[-.6,6.7],[.14,6.3],[.55,3.4],[0,4.8]],
 [[.2,5],[.61,3.8],[0,2.9],[-.68,5.8],[0,6.5],[.66,5.7],[-.2,3]],
 [[-.48,6.1],[.47,6.1],[.66,3.3],[-.61,3.6],[-.38,6.4],[.55,4.3],[-.47,3.8],[0,6.7]]
];
function endPath(){for(let a of portals)a.g.visible=false}
function beginPath(){
 G.tm=0;G.stage='chase';G.target=null;G.burst=0;G.leg=0;G.chain=0;G.seaRings=0;
 G.gap=(hard?1.5:1.92)-G.act*.16;
 shells.length=warnings.length=0;shown('actions',false);
 say('금빛 원 안으로 이동  ·  통과하면 수리 + 충전',3.1);
 banner('SKYWAY   /   0'+(G.act+1),['바람의 길','낙일 비행로','용의 심장부'][G.act],1.45);
 tone(250,1980,1.3,.35,'air')
}
function chase(dt){
 let path=paths[G.act];
 portals.forEach(({g,hoop},i)=>{
  let idx=G.leg+i,a=path[idx],left=2.83+idx*G.gap-G.tm;
  g.visible=!!a;
  if(!a)return;
  let x=a[0]*halfX,y=a[1];
  g.position.set(x,y,-left*35);
  hoop.rotation.z=clock*(idx%2?1:-1)*1.45;
  if(!i){G.mark=V(x,y,0);G.cross=left}
 });
 if(G.leg>=path.length){
  if(G.crossed+.81<G.tm){endPath();summon()}
  return
 }
 if(G.cross<=0){
  let ok=hero.position.distanceTo(G.mark)<=2.04;
  G.leg++;G.crossed=G.tm;
  if(ok){
   G.seaRings++;G.rings++;G.chain++;G.hp=min(G.hpMax,G.hp+7);charge(6);score(100+G.chain*80);
   chime();tone(2300,190,.6,.41,'air');flash=.19;
   msg(hero.position,'통과  ×'+G.chain,'#ffedaa');burstAt(hero.position,46,'#ffdf79',8)
  }else{
   G.chain=0;msg(G.mark,'놓침','#ffcead');tone(130,74,.21,.14)
  }
  if(G.leg===path.length)say('빛의 고리  '+G.seaRings+' / '+path.length+'   ·   '+(G.seaRings>=4?'약점 포착 성공':'추격 완료'),2.36)
 }
}
function pathHUD(){
 if(G.stage!=='chase'||!G.mark||G.leg>=paths[G.act].length)return;
 let q=project(G.mark),p=project(hero.position),r=abs(project(G.mark.clone().add(V(2.04))).x-q.x);
 let aligned=G.mark.distanceTo(hero.position)<=2.04;
 pen.save();
 pen.setLineDash([5,6]);disc(q,r,aligned?'#aafff4':'#fff1a6',2);
 if(!aligned)line(q,p,'#fff5bdbb',1.6);
 pen.setLineDash([]);disc(q,r,aligned?'#4affde35':'#ffe9761a');
 disc(q,4,aligned?'#aaffef':'#fff5ab');
 let x=W/2,y=portrait?96:40;
 pen.fillStyle='#001832a1';pen.fillRect(x-65,y-15,130,30);pen.fillStyle='#fff2b4';
 pen.font='bold 14px sans-serif';pen.textAlign='center';pen.fillText('고리  '+G.seaRings+' / '+paths[G.act].length,x,y+5);pen.restore()
}
// At half hull each guardian disengages and returns for one signature sequence.
function special(){
 G.stage='special';G.sub=0;G.strike=0;G.wait=0;G.target=null;G.enter=G.foes[0].pos.clone();
 G.enrage=true;G.burst=0;G.iframe=0;G.cool=0;
 shells.length=warnings.length=0;
 banner('LIMIT   /   0'+(G.act+1),['날갯짓 폭풍','태양의 감옥','흑린의 낙하'][G.act],1.2);
 say(['붉은 가로선 위아래로 이동해','붉은 벽 사이 빈 곳으로 이동해','용이 달려들기 전에 옆으로 피해'][G.act],3.36);
 roar();shake=.52
}
function signature(dt){
 let n=G.act,t=G.sub+=dt,b=bosses[n],g=b.g;
 const period=(hard?1.6:1.97),index=Math.floor((t-.72)/period);
 if(index>=0&&index<3&&index===G.strike){
  G.strike++;
  let delay=period*.71/(hard?.86:1);
  if(n===0)warning('line',0,clamp(G.py,2.98,6.28),1.33,delay);
  if(n===1){
   let gap=[-1,1,0][index];
   for(let i=-1;i<=1;i++)if(i!==gap)warning('wall',i*halfX*.7,4.65,halfX*.345,delay)
  }
  if(n===2){
   G.lunge=V(G.px,G.py,0);warning('blast',G.px,G.py,min(2.62,halfX*.7),delay)
  }
 }
 let u=index<0?0:((t-.72)/period-index);
 let far=V(0,14,-38);
 if(index<0)g.position.lerpVectors(G.enter,far,smooth(t/.72));
 else if(n===2&&index<3){
  let q=u<.71?pow(u/.71,3):1-smooth((u-.71)/.29);
  let near=G.lunge.clone();near.z=-4.8;
  g.position.lerpVectors(far,near,q);g.rotation.y=.41*sin(t*2)*(1-q)
 }else{
  g.position.set(halfX*sin(t*1.43),12+sin(t*2.68)*1.4,-22+cos(t*3.16)*5);
  g.rotation.z=n===0?sin(t*3.13)*.81:t*1.8
 }
 pose(n,G.flight,1);
 if(index>=3){
  G.stage='boss';G.stun=3.1;G.wait=3.65;G.pattern=0;G.cool=0;
  say('지금이야!  ·  약점 노출  × 1.5',2.55);chime();burstAt(g.position,70,'#ffee72',14)
 }
}
function wind(){
 if(reduced||state==='home'||state==='help')return;
 const fast=G.stage==='chase'||G.roll>0||state==='arrival';
 if(!fast&&G.act!==2)return;
 let n=fast?55:34,t=clock,ox=W*.5,oy=H*.39;
 for(let i=0;i<n;i++){
  let a=i*13.16,q=(i*.157+t*(fast?1.35:.46))%1;
  let x=cos(a)*W*.79,y=sin(a)*H*.81;
  let s=.37+q*.56;
  line({x:ox+x*s,y:oy+y*s},{x:ox+x*(s+.025+q*.053),y:oy+y*(s+.025+q*.053)},fast?'#ebffff4f':'#bab6ff38',1)
 }
}
