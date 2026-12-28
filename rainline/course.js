// Metres. Positive offset is the driver's right. Resample a periodic cubic by arc length.
export const clamp = (n,a,b) => Math.max(a, Math.min(b,n))
export const wrap = (x,n) => ((x%n)+n)%n
export const angle = a => Math.atan2(Math.sin(a),Math.cos(a))
const knots = [
  [0,0],[0,-95],[18,-149],[83,-175],[145,-155],[170,-94],
  [208,-66],[252,-97],[282,-168],[345,-179],[391,-129],
  [388,-54],[342,-10],[285,16],[277,80],[323,137],
  [305,195],[224,210],[157,164],[90,174],[22,132],[0,75]
]
const raw=[]
let length=0
function cubic(i,t,k) {
  const [a,b,c,d]=[-1,0,1,2].map(j=>knots[wrap(i+j,knots.length)][k])
  return b+t*.5*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
}
for(let i=0;i<knots.length;i++) for(let j=0;j<200;j++){
  const x=cubic(i,j/200,0),z=cubic(i,j/200,1),prev=raw.at(-1)
  if(prev) length+=Math.hypot(x-prev.x,z-prev.z)
  raw.push({x,z,s:length})
}
length+=Math.hypot(raw.at(-1).x,raw.at(-1).z)
raw.push({x:0,z:0,s:length})
export const L=Math.round(length)
let ix=0
export const path=Array.from({length:L},(_,i)=>{
  const s=i*length/L
  while(raw[ix+1].s<s)ix++
  const p=raw[ix],q=raw[ix+1],t=(s-p.s)/(q.s-p.s)
  return {x:p.x+t*(q.x-p.x),z:p.z+t*(q.z-p.z)}
})
const at=i=>path[wrap(i,L)]
path.forEach((p,i)=>{
  const a=at(i-2),b=at(i+2)
  p.a=Math.atan2(b.x-a.x,a.z-b.z)
})
path.forEach((p,i)=>p.k=angle(at(i+3).a-at(i-3).a)/6)
export function point(s,d=0){
  const i=Math.floor(s),p=at(i),q=at(i+1),t=s-i,a=p.a+t*angle(q.a-p.a)
  return {x:p.x+t*(q.x-p.x)+Math.cos(a)*d,z:p.z+t*(q.z-p.z)+Math.sin(a)*d,a,k:p.k}
}
export const districts=['한빛대로','청운시장','달빛터널','해진부두']
export const district=s=>{const m=wrap(s,L);return m<320||m>1410?0:m<706?1:m<989?2:3}
export const tunnel=s=>s>=716&&s<=836
export const gates=[{s:389,side:-1},{s:871,side:-1},{s:1168,side:1}]
// Centre and half-width in road coordinates, shared by the pickup test and gate lights.
export const pickupRadius=2.1
export const pickups=[
  {s:56,d:0,item:'boost'},{s:218,d:1.5,item:'pulse'},
  {s:305,d:2.25,item:'boost'},{s:510,d:0,item:'pulse'},
  {s:655,d:-1.4,item:'boost'},{s:780,d:0,item:'pulse'},
  {s:1030,d:-1.25,item:'boost'},{s:1240,d:-.4,item:'pulse'},
  {s:1370,d:1.5,item:'boost'}
]
export const laps=2
export const limit=6.65
