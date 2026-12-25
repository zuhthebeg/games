// Ink pixels around the soles; one pose source for the offline bake,
// the detachable masks and the live hooked blade trail.
const {sin,cos,PI,abs}=Math
export function rig(angle,frame){
 const s=sin(angle),c=cos(angle),rear=c<-.1
 const gait=frame<10?frame*PI/5:0,step=sin(gait),bounce=abs(cos(gait))
 const wind=frame<10?0:frame<16?(frame-9)/6:frame<24?[.8,.38,0,0,0,0,0,0][frame-16]:0
 const swing=frame>=16&&frame<24?[.25,.72,1,.97,.8,.48,.15,0][frame-16]:0
 const pain=frame<24?0:frame<28?[1,.85,.52,.26][frame-24]:1
 const fall=frame>=28?(frame-27)/7:0
 const shoulder=56+3*bounce+wind*7-swing*10+pain*4,lean=6-14*wind+16*swing-20*pain
 const proj=(x,h,z=0)=>[x*c+z*s,(z*c-x*s)*.548-h]
 const head=proj(0,shoulder+11,lean+8),tilt=.1*step-s*.16
 const grip=proj(-(22+wind*4-swing*26),shoulder-31+58*wind+swing*24,lean+9+swing*30+step*9)
 const side=c<-.1?1:-1
 const rest=side*(.64+.1*step-.92*wind)-s*.4
 const strike=Math.atan2(s-.35*c,-c*.55-.18)
 const r=rest+Math.atan2(sin(strike-rest),cos(strike-rest))*swing
 const tip=[grip[0]+49*sin(r),grip[1]-49*cos(r)]
 return {s,c,rear,gait,step,wind,swing,fall,shoulder,lean,proj,head,tilt,grip,r,tip}
}
export const sockets=Array.from({length:8},(_,i)=>Array.from({length:35},(_,j)=>{
 const {head,tilt,tip,grip,r}=rig(i*PI/4,j)
 return {head,tilt,tip,grip,r}
}))

// Interpolate the grip and the rotation separately. A chord between the
// distant tips would cut through the haft near the end of the swing.
export const sweep=sockets.map(track=>{
 const points=[]
 for(let j=15;j<18;j++){
  const {grip:[x,y],r}=track[j]
  const next=track[j+1]
  const dr=Math.atan2(sin(next.r-r),cos(next.r-r))
  for(let k=0;k<8;k++){
   const t=k/8,X=x+t*(next.grip[0]-x),Y=y+t*(next.grip[1]-y)
   points.push({tip:[X+49*sin(r+t*dr),Y-49*cos(r+t*dr)],grip:[X,Y]})
  }
 }
 points.push(track[18])
 return points
})
