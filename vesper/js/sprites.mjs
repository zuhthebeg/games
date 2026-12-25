import {assets} from './budget.mjs'
// Canvas-only runtime. Pack descriptors contain [sx,sy,width,height,offsetX,offsetY,bladeAX,bladeAY,bladeBX,bladeBY].
export const unit=54, tilt=.58, depth=Math.sin(tilt)
export function direction(angle){return ((Math.round(angle*4/Math.PI)%8)+8)%8}
// Keep decoded pixels resident: HTMLImageElement.decode alone doesn't
// prevent another synchronous WebP decode on the first roll or backhand.
export async function sheet(url){
 if(globalThis.createImageBitmap)try{
  const r=await fetch(url)
  if(r.ok)return await createImageBitmap(await r.blob())
 }catch{}
 const image=new Image();image.src=url;await image.decode();return image
}
// Retain sibling transfers *within* a partially failed weapon. Both a
// decoded bitmap and one still in flight belong to the next retry.
const batches=new Map()
export async function loadWarden(name='warden',lit=()=>{}){
 let batch=batches.get(name)
 if(!batch)batches.set(name,batch=new Map())
 const url=new URL(name+'.json',assets)
 const actions=await (await fetch(url)).json(),sheets={}
 await Promise.all([...new Set(Object.values(actions).map(x=>x.file))].map(async file=>{
  if(!batch.has(file))batch.set(file,sheet(new URL(file,url)).catch(err=>{
   batch.delete(file);throw err
  }))
  sheets[file]=await batch.get(file)
  lit(file)
 }))
 batches.delete(name)
 return ({action='idle',phase=0,heading=0})=>{
 const {file,frames}=actions[action],n=frames.length/8
 const i=n*direction(heading)+Math.min(n-1,Math.max(0,Math.round(phase*(n-1))))
 return {image:sheets[file],f:frames[i],intervals:n-1}
 }
}
export function drawWarden(ctx,sample,x,y,s=1){
 const {image,f:[u,v,w,h,ox,oy,ax,ay,bx,by,sx=u,sy=v,sw=w,sh=h]}=sample
 ctx.drawImage(image,sx,sy,sw,sh,x+ox*s,y+oy*s,w*s,h*s)
 return {ax:x+ax*s,ay:y+ay*s,bx:x+bx*s,by:y+by*s}
}

// A thin cold rim separates the local keeper from red hazard pools. Reuse a
// single alpha stamp across repeated frames; never tint the atlas itself.
let rim,last
export function emerge(ctx,sample,x,y,s){
 const {image,f}=sample
 const [u,v,w,h,ox,oy,,,,,sx=u,sy=v,sw=w,sh=h]=f
 if(!rim){
  rim=document.createElement('canvas')
  rim.width=rim.height=224
 }
 if(last!==f){
  const c=rim.getContext('2d')
  c.clearRect(0,0,224,224)
  c.drawImage(image,sx,sy,sw,sh,0,0,w,h)
  c.globalCompositeOperation='source-in'
  c.fillStyle='#85fff3';c.fillRect(0,0,w,h)
  c.globalCompositeOperation='source-over'
  last=f
 }
 ctx.save()
 const a=x+ox*s,b=y+oy*s,d=Math.max(1.25,s*1.55)
 ctx.globalAlpha=.73
 for(const sign of [-1,1]){
  ctx.drawImage(rim,0,0,w,h,a+d*sign,b,w*s,h*s)
  ctx.drawImage(rim,0,0,w,h,a,b+d*sign,w*s,h*s)
 }
 ctx.globalAlpha=1
 drawWarden(ctx,sample,x,y,s)
 ctx.restore()
}
