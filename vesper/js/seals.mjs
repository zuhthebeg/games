// Screen-space only. Reserve the local chevron first regardless of team order.
// Search short offsets on both sides, then move up one compact row.
export function badge(occupied,x,y,side,width,height){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 let best=null,score=Infinity
 for(let row of [0,-1,-2,-3,-4,1,2,3,4]){
  const Y=clamp(y+row*18,17,height-12)
  for(let shift of [0,10,20,32,46,60,-10,-20,-32,-46,-60,74,-74,90,-90]){
   const X=clamp(x+shift*side,29,width-29)
   const d=Math.abs(X-x)+1.45*Math.abs(Y-y)+(row>0?33:0)+(shift<0?5:0)
   if(d>=score||occupied.some(a=>Math.abs(a.x-X)<a.r+29&&Math.abs(a.y-Y)<17))continue
   best={x:X,y:Y,r:27};score=d
   if(!d)break
  }
  if(score<24)break
 }
 best??={x:clamp(x,29,width-29),y:clamp(y,17,height-12),r:27}
 occupied.push(best)
 return best
}
