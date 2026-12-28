import * as T from 'three';
import {Batch,group,flat,V,paint} from './mesh.mjs';
import {L,WIDTH,at,pads,bends} from './race.mjs';
const rnd=i=>{const x=Math.sin(i*121.31+347)*31415;return x-Math.floor(x)};
const xyz=(s,w,h)=>{const p=at(s,w,h);return [p.x,p.y,p.z]};
const mint=0x56fff1,pink=0xff506d,cream=0xfff2cf,steel=0x353553,night=0x1e1d3a;
function palm(B,s,l){
 const base=xyz(s,l,-.55),h=6+8*rnd(s*3),tip=[base[0]+1.3,base[1]+h,base[2]-.7];
 B.tube(0x613a48,base,tip,.22);
 for(let j=0;j<11;j++){
  const a=j*2.4+s,dx=Math.cos(a),dz=Math.sin(a),up=rnd(j+s);
  const leaf=(t,w)=>[tip[0]+dx*t-dz*w,tip[1]+(1.53+up)*t-.48*t*t-Math.abs(w)*.7,tip[2]+dz*t+dx*w];
  const end=4+rnd(s+j),c=[0x174257,0x12645b,0x28615b,0x387e56][j%4];
  for(let k of [-1,1]){
   B.face(c,tip,leaf(2.1,.68*k),leaf(2.1,0));B.face(c,leaf(2.1,0),leaf(2.1,.68*k),leaf(end,0));
   B.face(c,leaf(1.15,.15*k),leaf(1.87,.69*k),leaf(3.56,.99*k));
  }
 }
}
function resort(B,F,s,l){
 const p=at(s,l),w=11+rnd(s)*18,d=15+rnd(s+5)*14,floors=3+Math.floor(rnd(s+2)*9);
 const h=floors*3.6,ang=[0,-p.yaw,0];
 B.box(0xd4a397,p.x,p.y-7,p.z,w,16,d,ang);
 B.box(0x48517e,p.x,p.y+h*.5,p.z,w,h,d,ang);
 for(let f=0;f<=floors;f++){
  const u=f*3.6;
  B.box(f===floors?cream:0xffdccc,p.x,p.y+u,p.z,w+1.45,.65,d+1.5,ang);
  if(f>0){
   for(let k=-3;k<=3;k++){
    const a=at(s,l),v=k*d/7,cc=rnd(k+s+f*10);
    const center=(offset,t)=>[a.x+offset*Math.cos(p.yaw)+t*Math.sin(p.yaw),p.y+u-1.85,a.z+offset*Math.sin(p.yaw)-t*Math.cos(p.yaw)];
    const tone=cc>.81?0xffb678:cc>.4?0x7162a0:0x435486;
    F.box(tone,...center(-w*.5-.06,v),.11,2.36,d/7-.22,ang);
    F.box(tone,...center(k*w/7,-d*.5-.06),w/7-.24,2.36,.11,ang)
   }
  }
  const a=at(s,l-Math.sign(l)*(w+.09));
  F.box(f%3===0?0xffaf82:0xa999c8,a.x,p.y+u-.72,a.z,.1,.22,d,ang);
 }
 B.box(0xcc9187,p.x,p.y+h+1,p.z,w*.63,2,d*.6,ang);
}
function signTexture(label){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=128;
 const ctx=cv.getContext('2d');ctx.fillStyle='#141934';ctx.fillRect(0,0,1024,128);
 ctx.fillStyle='#45fae3';ctx.fillRect(0,122,1024,6);ctx.fillRect(0,0,1024,4);
 ctx.fillStyle='#fff4cb';ctx.font='italic 1000 84px sans-serif';ctx.textAlign='center';ctx.fillText(label,512,94);
 for(let i=0;i<6;i++)for(let s of [-1,1]){
  ctx.fillStyle=i%2?'#ff6274':'#ffbb78';ctx.beginPath();
  let x=512+s*(300+32*i);ctx.moveTo(x,21);ctx.lineTo(x+18,21);ctx.lineTo(x-8,107);ctx.lineTo(x-26,107);ctx.fill()
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:tex})
}
function gate(G,B,F,s,label){
 const p=at(s,0,7.6);
 const m=paint(G,new T.PlaneGeometry(18,2.25),signTexture(label),p.x,p.y,p.z);m.rotation.y=-p.yaw;
 for(let j of [-1,1]){
  const a=xyz(s,9.65*j,-.4),b=xyz(s,j*8.26,8.7);
  B.tube(steel,a,b,.47);F.tube(mint,xyz(s-.45,9.63*j,.4),xyz(s-.45,8.61*j,6.23),.1);
 }
}
export function promenade(scene){
 const sections=[];
 const geo=new T.DodecahedronGeometry(1);
 for(let start=0;start<L;start+=180){
  const end=Math.min(L,start+180),G=group(scene),B=new Batch(),F=new Batch();
  sections.push([start,G]);
  function band(m,c,s,t,x,y,u,v){
   m.face(c,xyz(s,x,y),xyz(s,u,v),xyz(t,u,v),xyz(t,x,y))
  }
  for(let s=start;s<end;s+=4){
   const t=Math.min(L,s+4);
   const bridge=(s>=1380&&s<2190);
   const b=bends.find(b=>s>b.start-34&&s<b.end-21);
   for(const j of [-1,1]){
    band(B,0xd4a192,s,t,j*8.59,-.03,j*11,-.03);
    band(B,steel,s,t,j*11,0,j*11,-1.35);
    band(B,night,s,t,j*8.74,.05,j*8.74,.31);
    band(B,steel,s,t,j*8.81,.63,j*8.81,.79);
    band(F,j<0?mint:pink,s,t,j*8.79,.74,j*8.79,.805);
    if(s%8===0)B.tube(night,xyz(s,j*8.86,0),xyz(s,j*8.86,.85),.113);
    if(s%16===0)F.box(cream,...xyz(s,8.7*j,.53),.17,.35,.17);
    if(b&&b.dir===-j&&s%12===0){
     const point=(w,y)=>xyz(s+w,j*(9.88-.5*w),y);
     B.face(night,point(-2,.9),point(2,.9),point(2,3),point(-2,3));
     const arrow=(w,y)=>xyz(s+w-.07,j*(9.8-.5*w),y);
     for(const y of [1.1,2.78])F.face(0xffd469,arrow(-.77,y),arrow(-1.57,y),arrow(.55,1.94),arrow(1.35,1.94))
    }
    if(s%40===0&&!bridge&&(s<760||s>=1040)){
     B.tube(steel,xyz(s,10*j,0),xyz(s,10*j,6),.095);
     B.tube(steel,xyz(s,10*j,6),xyz(s,7.1*j,7.1),.094);
     F.tube(cream,xyz(s,7.1*j,7.04),xyz(s,8.6*j,6.46),.094);
    }
    if(s%40===0&&bridge){
     B.tube(0xcac0df,xyz(s,j*11,-1),xyz(s,j*11,-40),1.4)
    }
   }
   if(s>=760&&s<1040){
    // Gallery cut into the cliff. The outside remains open to the sea.
    const arch=(q,l,h)=>xyz(q,l,h);
    for(const [u,h,y,v,col] of [[10,-.4,10,6,0x332d50],[10,6,6,10,0x282944],[6,10,-7,10,0x181b39],[-7,10,-10,7,0x343353]]){
     B.face(col,arch(s,u,h),arch(s,y,v),arch(t,y,v),arch(t,u,h))
    }
    band(F,0x48fff6,s,t,9.84,3.4,9.84,3.58);
    band(F,0xac6fff,s,t,-5,9.75,-4.55,9.75);
    if(s%20===0){
     for(let j of [-1,1]){
      B.tube(steel,xyz(s,9.71*j,-.2),xyz(s,9.71*j,7),.38);
      F.tube(j===1?mint:0xff8aac,xyz(s,9.27*j,6.1),xyz(s,5.68*j,9.7),.118);
     }
     F.tube(0xffebb5,xyz(s,4,9.7),xyz(s,-4,9.7),.13)
    }
   }
   if(s>=2800&&s<3380&&s%80===0){
    const a=at(s,-56);
    B.tube(steel,[a.x,-1,a.z],[a.x,34,a.z],1.2);
    F.tube(pink,[a.x,32,a.z],[a.x,35,a.z],1.26);
    B.box(0xd65651,a.x,30,a.z,43,1.7,2.8,[0,-a.yaw,0]);
    const p=at(s,-38),q=at(s,-76);
    B.tube(steel,[p.x,30,p.z],[a.x,39,a.z],.25);
    B.tube(steel,[q.x,30,q.z],[a.x,39,a.z],.25);
    B.tube(steel,[p.x,30,p.z],[p.x,14,p.z],.088);
    B.box(s%160?0xe37853:0x298098,p.x,13,p.z,9,3,3,[0,-a.yaw,0]);
   }
   if(!bridge){
    if(s%24===0&&(s<760||s>=1040))palm(B,s,9.99);
    if(s%36===0&&(s<760||s>=1040))palm(B,s+2,-10.27);
    if(s%36===0&&(s<580||s>2640))resort(B,F,s,28+rnd(s)*7);
    if(s%20===0&&s>=580&&s<=2640){
     const p=at(s,36+11*rnd(s));
     B.add(geo,s%40?0x875567:0x653e58,[p.x,p.y-7,p.z],[19,19+30*rnd(s),17],[0,s,.11]);
     B.add(geo,0x334959,[p.x,p.y+10,p.z],[18,8,14],[0,s,.12]);
    }
   }
   if(bridge&&s%180===0){
    for(let j of [-1,1]){
     const peak=xyz(s,11.6*j,33);
     B.tube(0xf5bbaf,xyz(s,11.6*j,-6),peak,.88);
     F.tube(0xff7655,xyz(s,10.75*j,1),xyz(s,10.75*j,33),.12);
     for(let k=-7;k<=7;k++)if(k)B.tube(0xfbe5ce,peak,xyz(s+k*10,11.5*j,0),.075);
    }
    B.tube(cream,xyz(s,11.6,26),xyz(s,-11.6,26),.84)
   }
   if(s%180===0){
    const p=at(s,-72-rnd(s)*15),v=[p.x,-.56,p.z];
    B.box(cream,...v,9,1.1,2);B.tube(steel,v,[p.x,12,p.z],.083);
    B.face(cream,[p.x,12,p.z],[p.x,1,p.z],[p.x+5,1,p.z+1.5]);
    B.face(pink,[p.x-.35,10,p.z],[p.x-.35,1,p.z],[p.x-4,1,p.z-1.3]);
   }
   if(s%100===0){
    const p=at(s,-112-rnd(s)*110);
    B.add(geo,0x514072,[p.x,-14,p.z],[32,16+rnd(s+2)*36,33],[0,s,-.42]);
   }
  }
  for(const {s,lane:x} of pads)if(s>=start&&s<end){
   for(let i=-4;i<4;i+=2)band(F,0x117188,s+i,s+i+2,x-2.32,.039,x+2.32,.039);
   for(let k=-3;k<=1;k+=2)for(let sign of [-1,1]){
    F.face(mint,xyz(s+k,x+sign*2.24,.069),xyz(s+k+1,x+sign*2.24,.069),xyz(s+k+2,x,.069),xyz(s+k+1,x,.069));
   }
  }
  for(const b of bends)if(b.end>=start&&b.end<end){
   for(let j of [-1,1]){
    for(let k=-24;k<=12;k+=4)band(F,0xffce43,b.end+k,b.end+k+3.75,j*6.1,.07,j*6.84,.07);
    for(let k of [-24,14]){
     const s=b.end+k;
     F.tube(0xffd848,xyz(s,j*8.45,0),xyz(s,j*8.45,5),.18);
     F.tube(0xffd848,xyz(s,j*8.45,5),xyz(s,j*7,6),.15)
    }
   }
   for(let k=0;k<3;k++)band(F,0xffdd56,b.end-23+k,b.end-22.63+k,-6,.069,6,.069)
  }
  for(const [s,title] of [[0,'SUNSLIP'],[687,'HIGH  TIDE'],[1384,'SKY  LINK'],[2185,'CAPE  07'],[2984,'LAST  RUN']])if(s>=start&&s<end)gate(G,B,F,s,title);
  B.build(G);F.build(G,flat);
 }
 return s=>{for(const [start,g] of sections)g.visible=Math.min(Math.abs(start+90-s),Math.abs(start+90-s-L),Math.abs(start+90-s+L))<505}
}
