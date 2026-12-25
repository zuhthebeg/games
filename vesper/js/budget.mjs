// Select once per page so a rotation cannot invalidate poses or trails.
// Use the hint only for visuals; timing and damage always run at 60 Hz.
export function compact(n){
 return !!(n.connection?.saveData||n.deviceMemory<=4||
  !n.deviceMemory&&n.maxTouchPoints>0&&n.hardwareConcurrency<=4)
}
export const pocket=compact(globalThis.navigator||{})
export const assets=new URL(pocket?'../assets/pocket/':'../assets/',import.meta.url)
export function density(w,h,ratio){
 return Math.min(ratio,pocket?1.25:2,Math.sqrt((pocket?1100000:4400000)/(w*h)))
}
export function free(...layers){
 for(const l of layers)if(l)l.width=l.height=0
}

// Only sustained slow painting reduces raster density. A single transition,
// background pause, slow network or a 30 Hz panel alone shouldn't trigger it.
// Never reallocate back and forth in battle. A fresh launch starts at native.
export class Governor{
 constructor(){this.cap=2;this.frames=this.slow=0}
 sample(cost,d){
  if(d<=1||!Number.isFinite(cost))return false
  if(cost>13)this.slow++
  if(++this.frames<24)return false
  const drop=this.slow>=14
  this.frames=this.slow=0
  if(drop)this.cap=Math.max(1,d*.76)
  return drop
 }
}
