'use strict';
// Solar skiff: porcelain over a ribbed bronze airframe
function fighter(){
 let g=group(scene),wings=[],jets=[];
 mesh(g,orb,ink,0,0,0,1.12,.86,4.6)
 mesh(g,gem,bone,0,.13,-.5,1.1,.85,5.4)
 mesh(g,orb,0x105c70,0,.44,-.46,.63,.59,1.96)
 mesh(g,orb,0x71d9de,0,.54,-.58,.48,.38,1.58)
 mesh(g,gem,red,0,.36,.91,.6,.68,2.1)
 for(const s of [-1,1]){
  rod(g,V(.13*s,.24,-2.46),V(.47*s,.22,1.1),.13,gold);
  let p=group(g,.48*s,.08,.24);wings.push(p)
  plate(p,ink,[[0,0,-1.66],[s*3.4,.31,1.92],[s*1,.02,1.02],[0,.02,1.25]],.22)
  plate(p,bone,[[0,.11,-1.65],[s*3.33,.42,1.88],[s*.7,.14,.55],[0,.11,.43]])
  plate(p,red,[[1.24*s,.29,-.26],[3.57*s,.55,2.08],[2.36*s,.4,1.4]])
  plate(p,gold,[[.26*s,.22,-1.41],[3.34*s,.52,1.81],[1.04*s,.31,-.39]])
  for(let i=0;i<4;i++){
   let x=.5+.48*i
   plate(p,i%2?bone:0xa0c6bd,[[x*s,.18+i*.04,.29+i*.22],[(x+.52)*s,.23+i*.04,.56+i*.22],[(x+.94)*s,.16+i*.04,1.74+i*.14],[(x+.26)*s,.14+i*.04,1.37+i*.14]])
  }
  plate(p,red,[[s*.23,.08,-.42],[s*.91,1.25,1.53],[s*.9,1.25,1.97],[s*.29,.12,1.06]])
  rod(p,V(s*.28,.1,-.39),V(s*.91,1.26,1.53),.085,gold)
  rod(p,V(s*1.3,.16,1.22),V(s*1.3,.16,-.67),.17,ink)
  mesh(p,gem,ice,1.3*s,.15,-.71,.17,.17,.8)
  bake(p)
  for(const [z,l,r,c] of [[.38,2.4,.54,ink],[1.05,.89,.6,red],[1.43,.26,.64,gold],[1.63,.32,.58,ink],[1.81,.11,.44,ice]])mesh(g,tube,c,.65*s,0,z,r,l,r).rotation.x=PI/2
  let jet=group(g,.65*s,0,1.82)
  mesh(jet,cone,ice,0,0,1,.39,2,.39).rotation.x=PI/2;
  glow(jet,0x00dfff,0,0,.4,2.2);jets.push(jet)
 }
 return {g:bake(g),wings,jets}
}
const skiff=fighter();
function rayFish(){
 const g=group(scene),wings=[];
 for(let s of [-1,1]){
  const p=group(g,s*1.15,0,0);wings.push(p)
  for(let i=0;i<9;i++){
   let a=i*.87,b=a+1,L=3.8-i*.74,yy=sin(i*.56)*.9;
   plate(p,i%2?0x1e6579:0x298996,[[s*a,yy,L],[s*b,yy+.15,L-.57],[s*(b+2.34),yy+.72,-6],[s*(a+1.65),yy+.24,-4.63]],.55)
   rod(p,V(s*a,yy+.06,L),V(s*b,yy+.2,L-.57),.26,gold)
   mesh(p,orb,i%3===0?fire:ice,s*(a+.54),yy-.04,L-.12,.4,.45,.6)
  }
  bake(p)
  rod(g,V(s*1,0,1.9),V(s*1.66,1,6),.64,gold,cone)
  mesh(g,gem,fire,s*1.02,.46,3,1,.58,1.08)
 }
 for(let i=0;i<8;i++)mesh(g,orb,i%2?0x187080:ink,0,0,-2-i*1.16,2.85-i*.3,2-i*.22,3.2)
 mesh(g,orb,ink,0,.12,.25,4,3,7.7)
 mesh(g,gem,0x338fa5,0,.67,.4,4.1,2.7,7)
 mesh(g,orb,fire,0,-.27,3.8,1.24);glow(g,0xff5319,0,-.27,4,4)
 return {g:bake(g),wings}
}
function citadel(){
 let g=group(scene),wings=[];
 for(let i=0;i<3;i++){
  let p=group(g,0,0,-i*1.6);wings.push(p)
  mesh(p,ring,i===1?gold:ink,0,0,0,4+i*1.3)
  for(let j=0;j<12;j++){
   let a=j*TAU/12,r=4+i*1.25;
   mesh(p,box,j%2?0xa37546:0x693453,sin(a)*r,cos(a)*r,0,.87,1.5+i*.5,1.42).rotation.z=-a
   mesh(p,gem,i===1?ice:fire,sin(a)*r,cos(a)*r,.79,.46,.98,1).rotation.z=-a
   if(i===2&&j%2===0)rod(p,V(sin(a)*r,cos(a)*r,0),V(sin(a)*10,cos(a)*10,0),1.85,bone,cone)
  }
  bake(p)
 }
 mesh(g,orb,ink,0,0,0,7.2);mesh(g,ring,gold,0,0,2.61,2.6)
 mesh(g,gem,fire,0,0,3.52,3.8,5,3);glow(g,0xff6722,0,0,4.7,10)
 return {g:bake(g),wings}
}
function wyrm(){
 let g=group(scene),head=group(g),jaw=group(head,0,-.64,1),tail=[];
 for(let j=0;j<28;j++){
  let p=group(g);tail.push(p)
  mesh(p,orb,0x123a52,0,0,0,4.1,3.9,5.6)
  mesh(p,orb,0x28778c,0,.52,.22,4.39,3.42,4.6)
  mesh(p,tube,gold,0,0,.6,4.22,.28,4.22).rotation.x=PI/2;
  mesh(p,gem,0xedd9a5,0,-1.45,.15,2.64,1.7,4.42)
  rod(p,V(0,1,0),V(0,4.3,-2.15),1.36,j%3?ice:gold,cone)
  for(let s of [-1,1]){
   mesh(p,gem,ice,2*s,.12,.2,.41,.81,2.9)
   rod(p,V(1.3*s,.92,.65),V(3.48*s,1.54,-2.89),1.33,0x228798,cone)
   if(j<6)plate(p,j%2?0xa96825:gold,[[s*1.53,.1,1],[s*(8-j*.78),1.8,-4],[s*2,.03,-1.5]],.28)
  }
  bake(p);p.scale.setScalar(1.06-.029*j)
 }
 mesh(head,orb,ink,0,.18,0,5.6,4.72,5.6)
 mesh(head,gem,0x246882,0,1.42,0,5.37,3.69,6.68)
 mesh(head,orb,0x0c394c,0,.15,2.5,3.75,2.19,5.45)
 mesh(head,gem,gold,0,.98,3.2,3.3,1,4.3)
 mesh(jaw,orb,0xab7953,0,-.45,1.62,3.62,1.11,5.5)
 mesh(jaw,orb,0x520f29,0,.04,1.49,3.15,.57,5.35)
 for(let s of [-1,1]){
  mesh(head,gem,fire,s*1.89,.86,2.1,1.66,.82,1.42).rotation.z=.31*s
  glow(head,0xff370a,s*1.89,.86,2.8,3.44)
  for(let i=0;i<6;i++){
   let z=2+i*.48,x=s*(1.55-.044*i)
   rod(head,V(x,-.26,z),V(x,-(i===4?1.87:1.11),z+.14),.45,bone,cone)
   rod(jaw,V(x,.02,z-1),V(x,.6,z-1.16),.39,bone,cone)
  }
  for(let i=0;i<6;i++){
   let a=V(s*1.27,1.22-i*.45,1.7),b=V(s*(5.45-i*.27),3.54-i*.77,-3.32)
   rod(head,a,b,1.69,i%2?0xb64525:gold,cone)
  }
  let root=V(s*1.47,1.73,-.65),elbow=V(3.1*s,3.82,-2.9)
  rod(head,root,elbow,1.09,gold);rod(head,elbow,V(s*4,6.39,-5.3),1.12,bone,cone);rod(head,elbow,V(s*5.3,4.89,-3.4),.73,gold,cone)
  let prev=V(s*1.11,0,4.57)
  for(let i=1;i<=12;i++){
   let next=V(s*(1.11+i*.59),-.2-sin(i*.4)*1.4,4.57-i*i*.089)
   rod(head,prev,next,.18-i*.009,gold);prev=next
  }
 }
 mesh(head,gem,fire,0,2.51,1.47,1.32,2.34,1.2)
 glow(head,0xff5f2a,0,2.49,2.1,4.3)
 bake(head);bake(jaw)
 return {g,head,jaw,tail}
}
const bosses=[rayFish(),citadel(),wyrm()];bosses.forEach(b=>b.g.visible=false)
function pose(n,t,charge){
 let b=bosses[n];
 if(n===0)b.wings.forEach((p,i)=>p.rotation.z=(i*2-1)*(.19+.44*sin(t*2.7)))
 if(n===1)b.wings.forEach((p,i)=>p.rotation.z=t*(i===1?-.58:.36)*(1+charge*.2))
 if(n===2){
  b.jaw.rotation.x=.17+.1*sin(t*3)+charge*.46;b.head.rotation.y=.21*sin(t*1.6);b.head.rotation.z=.14*sin(t*1.9);
  let last=V();
  b.tail.forEach((p,i)=>{
   let f=(i+1)/28,amp=sin(min(1,f*2.6)*PI*.5)
   p.position.set(amp*13*sin(f*7.7-t*1.43),amp*6*sin(f*10-t*1.25),-f*46-1.82)
   p.lookAt(b.g.localToWorld(last.clone()));last=p.position
  })
 }
}
function drone(){
 let g=group(scene);
 mesh(g,gem,ink,0,0,0,2.26,1.85,3.05)
 for(let s of [-1,1]){
  plate(g,0xc5402c,[[s*.22,.35,1.01],[s*2.91,.42,-.75],[s*2.54,.55,-1.64],[s*.25,-.15,-.68]],.4)
  rod(g,V(.75*s,0,.3),V(s*1.72,-1.9,.98),.63,gold,cone)
 }
 mesh(g,orb,fire,0,.21,1.14,.97);glow(g,0xff5116,0,.2,1.7,2.85)
 return bake(g)
}
const scouts=Array.from({length:6},drone);scouts.forEach(m=>m.visible=false)
