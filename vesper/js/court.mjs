import {abbey,motes} from './abbey.mjs'
// Bronze inlay on individually cut basalt pavers. Bake once; draw cropped region only.
import {assets} from './budget.mjs'
import {unit,depth,sheet} from './sprites.mjs'
const {sin,cos,PI}=Math, TAU=2*PI
export function arena(seed=70){
 const canvas=document.createElement('canvas'),w=canvas.width=2400,h=canvas.height=1696
 const p=canvas.getContext('2d',{willReadFrequently:true})
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function choice(a){return a[Math.floor(a.length*random())]}
 const circle=(r,color,width=1)=>{p.lineWidth=width;p.strokeStyle=color;p.beginPath();p.arc(0,0,r,0,TAU);p.stroke()}
 const line=(x,y,u,v,c,l=1)=>{p.lineWidth=l;p.strokeStyle=c;p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()}
 function haze(x,y,r,t){let a=p.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,t);a.addColorStop(1,'rgba(8,9,19,0)');p.fillStyle=a;p.fillRect(x-r,y-r,r*2,r*2)}
 p.fillStyle='#101322';p.fillRect(0,0,w,h)
 p.translate(w/2,h/2);p.scale(1,depth)
 for(let j=-10;j<=10;j++)for(let i=-8;i<=8;i++){
  const x=i*105+(j%2)*51,y=j*75
  p.save();p.translate(x,y)
  let tile=choice(['#30343e','#292e38','#262b34','#262b37','#363843','#292c35'])
  p.shadowBlur=2;p.shadowColor='#060810';p.shadowOffsetY=4
  p.fillStyle=tile;p.beginPath();p.roundRect(1,1,103,73,2+random()*6);p.fill()
  p.shadowBlur=0;p.shadowOffsetY=0
  line(6,2,96,3,'#bbcaba34',1.7);line(3,4,2,65,'#bfcbdf29',1.3)
  for(let n=0;n<8;n++){
   const x0=random()*100,y0=random()*70
   line(x0,y0,x0-random()*14,y0+random()*4,'#d7d3bf14')
  }
  if(random()<.35){
   let a=random()*103,b=0
   for(let k=0;k<4;k++){
    let u=a+random()*26-13,v=b+random()*18
    line(a,b,u,v,'#0d0c16ad',1.7);line(a-1,b,u-1,v,'#dcbf9137');a=u;b=v
   }
  }
  p.restore()
 }
 for(let i=0;i<100;i++)haze(random()*w-w/2,random()*h/depth-h/depth/2,random()*260,choice(['#081323a0','#385f6640','#0e081378']))
 for(let d of [-1,1]){
  p.save();p.rotate(d===1?0:PI)
  p.fillStyle='#521f2bc9';p.fillRect(-105,322,210,681)
  for(let x of [-98,-90,90,98])line(x,322,x,1020,'#e6aa5a77',2)
  for(let y=325;y<930;y+=54){
   for(let s of [-1,1]){
    line(0,y,73*s,y+27,'#ffaf5961',2);line(0,y+54,73*s,y+27,'#ffaf5961',2)
   }
  }
  p.restore()
 }
 for(let r of [81,114,132,235,240,307,319,325,531,538,608]){
  circle(r,'#080c15bd',7);circle(r,'#705239',3);circle(r-1,'#d4b17499',1)
 }
 for(let i=0;i<48;i++){
  p.rotate(TAU/48);line(0,242,0,i%4===0?309:263,'#957454',2)
  if(i%4===0){
   p.beginPath();p.moveTo(0,67);p.lineTo(-45,166);p.lineTo(0,284);p.lineTo(45,166);p.closePath();p.fillStyle='#15242f78';p.fill();p.strokeStyle='#d4b77587';p.stroke()
   line(0,165,0,255,'#be995b',2)
   p.fillStyle='#77beba';p.fillRect(-3,268,6,9)
  }
  line(0,538,0,560,'#d9b77c5e',3)
 }
 for(let j=0;j<4;j++){
  p.rotate(PI/2)
  for(let s of [-1,1])for(let i=0;i<2;i++)line(650,s*620,650,-s*620,i?'#c38d50':'#241d21',i?2:12)
 }
 for(let i=0;i<2700;i++){
  let x=random()*1450-725,y=random()*1450-725
  if(Math.abs(x)+Math.abs(y)<550&&random()<.94)continue
  p.fillStyle=choice(['#816444','#845546','#2b1723','#0b0c19','#876750','#5f3448'])
  p.fillRect(x,y,random()*6,random()*6)
 }
 for(let s of [-1,1]){
  haze(400*s,-382,490,'#207c9870')
  haze(498*s,330,460,'#cd57304c')
 }
 const flames=abbey(p,random)
 let pix=p.getImageData(0,0,w,h)
 for(let i=0;i<pix.data.length;i+=4){
  let dx=(i/4%w-w/2)/w,dy=(Math.floor(i/4/w)-h/2)/h
  let edge=Math.max(Math.abs(dx),Math.abs(dy))
  let v=(1.07-1.36*(dx*dx+dy*dy))*Math.min(1,(.5-edge)*14),noise=(random()-.5)*9
  for(let k=0;k<3;k++)pix.data[i+k]=pix.data[i+k]*v+noise
 }
 p.putImageData(pix,0,0)
 return {canvas,flames}
}
export async function loadCourt(){
 let canvas,flames
 try{
  ;[canvas,flames]=await Promise.all([
   sheet(new URL('court.webp',assets)),
   fetch(new URL('../assets/flames.json',import.meta.url)).then(r=>r.json())
  ])
 }catch{
  // Keep the original deterministic painter as an offline bake and fallback.
  ;({canvas,flames}=arena())
 }
 const w=2400,h=1696
 const draw=(ctx,x,z,W,H,u)=>{
  const f=u/unit
  let dx=W/2-x*u-w*.5*f,dy=H/2-z*u*depth-h*.5*f
  let tw=w*f,th=h*f
  ctx.fillStyle='#030411';ctx.fillRect(-10,-10,W+20,H+20)
  ctx.drawImage(canvas,dx,dy,tw,th)
 }
 draw.motes=(ctx,x,z,u,W,H,t)=>motes(ctx,flames,x,z,u,W,H,t)
 return draw
}
