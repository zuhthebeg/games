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
export async function loadWarden(name='warden'){
 const url=new URL('../assets/'+name+'.json',import.meta.url)
 const actions=await (await fetch(url)).json(),sheets={}
 await Promise.all([...new Set(Object.values(actions).map(x=>x.file))].map(async file=>{
  sheets[file]=await sheet(new URL(file,url))
 }))
 return ({action='idle',phase=0,heading=0})=>{
 const {file,frames}=actions[action],n=frames.length/8
 const i=n*direction(heading)+Math.min(n-1,Math.max(0,Math.round(phase*(n-1))))
 return {image:sheets[file],f:frames[i]}
 }
}
export function drawWarden(ctx,sample,x,y,s=1){
 const {image,f:[u,v,w,h,ox,oy,ax,ay,bx,by]}=sample
 ctx.drawImage(image,u,v,w,h,x+ox*s,y+oy*s,w*s,h*s)
 return {ax:x+ax*s,ay:y+ay*s,bx:x+bx*s,by:y+by*s}
}
