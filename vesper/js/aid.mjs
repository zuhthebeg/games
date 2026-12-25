// Rescue is measured at the end of movement. Never infer a contact from
// interpolated or guest-predicted positions (especially on the boundary).
export const reach=1.65,channel=72,shelter=100
export function aidMask(w,p){
 if(p.away||p.hp||!p.revive)return 0
 let bits=0
 for(const [i,a] of w.players.entries())if(a.hp&&!a.away&&a.grace!==shelter&&Math.hypot(p.x-a.x,p.z-a.z)<reach)bits|=1<<i
 return bits
}
export function validAid({aid,p}){
 if(!p.every(a=>[0,1].includes(a[12])&&Number.isInteger(a[11])&&a[11]>=0&&a[11]<channel&&!(a[11]&&a[4])))return false
 if(aid===undefined)return true
 // Positive = ticks of shelter; negative = connected helper seats.
 return Array.isArray(aid)&&aid.length===p.length&&aid.every((n,i)=>{
  if(!Number.isInteger(n))return false
  if(!n)return true
  if(n>0)return p[i][4]>0&&n<=shelter
  if(!p[i][11]||p[i][12]||-n>=1<<p.length)return false
  return p.every((a,j)=>!(-n&1<<j)||a[4]>0&&!a[12]&&Math.hypot(a[1]-p[i][1],a[2]-p[i][2])<=reach*1000+2)
 })
}
