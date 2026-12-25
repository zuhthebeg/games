// The Flayed Choir. Coordinates in ink pixels, origin between soles.
// Project the rig into the same oblique plane as the keeper; redraw facets in camera space.
function penitent(p,angle,frame){
 const {sin,cos,PI,abs,max,min}=Math
 const s=sin(angle),c=cos(angle),rear=c<-.1
 const gait=frame<10?frame*PI/5:0,step=sin(gait),bounce=abs(cos(gait))
 const wind=frame<10?0:frame<16?(frame-9)/6:frame<24?[.8,.38,0,0,0,0,0,0][frame-16]:0
 const swing=frame>=16&&frame<24?[.25,.72,1,.97,.8,.48,.15,0][frame-16]:0
 const pain=frame<24?0:frame<28?[1,.85,.52,.26][frame-24]:1
 const fall=frame>=28?(frame-27)/7:0
 const shoulder=56+3*bounce+wind*7-swing*10+pain*4,lean=6-14*wind+16*swing-20*pain
 const ink='#100d18',bone='#d5c2a0',light='#fff2ce',steel='#89999e',rust='#994635',fire='#ff4d27',gold='#d69151'
 const proj=(x,h,z=0)=>[x*c+z*s,(z*c-x*s)*.548-h]
 const at=([x,y],fn,scale=1,r=0)=>{p.save();p.translate(x,y);p.rotate(r);p.scale(scale,1);fn();p.restore()}
 function poly(fill,points,stroke=ink,width=1.4){
  const path=typeof points==='string'?new Path2D(points):new Path2D()
  if(typeof points!=='string'){for(let a of points)path.lineTo(...a);if(fill)path.closePath()}
  if(fill){p.fillStyle=fill;p.fill(path)}
  if(stroke){p.strokeStyle=stroke;p.lineWidth=width;p.stroke(path)}
 }
 const shade=(f,d)=>poly(f,d,null)
 const line=(a,b,w,color)=>poly(null,[a,b],color,w)
 function limb(a,b,r,color){
  line(a,b,r+3,ink);line(a,b,r,color)
  line([a[0]-r*.24,a[1]-1],[b[0]-r*.24,b[1]-1],r*.23,bone)
 }
 p.save();p.lineCap='round';p.lineJoin='round'
 if(fall){p.translate(-s*fall*14,-sin(fall*PI)*9);p.transform(1,0,-(s||.4)*fall*.72,1-fall*.85,0,0)}
 for(let i of (s>0?[1,-1]:[-1,1])){
  let stride=i*step*14,hip=proj(i*7,34),knee=proj(i*10,20+stride*.27,6+stride*.68),foot=proj(i*10,3+(gait?max(0,cos(gait)*i)*9:0),stride-2)
  limb(hip,knee,8,'#50313b');limb(knee,foot,5,'#4a4a59')
  at(foot,()=>{poly('#322633','M-5 -6L4 -5L9 0L9 3L-6 3Z');shade(steel,'M-5 -5L4 -6L3 -3L-4 -2Z')},s<0?-1:1)
 }
 // Five split strips, trailing the hips in the opposite direction.
 for(let j=-2;j<=2;j++){
  let a=proj(j*5,40),b=proj(j*8+step*3,18,-8),d=proj(j*10+sin(gait+j)*5,7+abs(j)*2+sin(j*5+gait)*3,-14-abs(step)*5)
  poly(j%2?'#472337':'#251926',[[a[0]-6,a[1]], [a[0]+6,a[1]], [b[0]+5,b[1]],d,[b[0]-1,b[1]+3],[b[0]-6,b[1]+9]])
  line([a[0]-3,a[1]],[b[0]-3,b[1]],1.3,'#935051')
 }
 // Connect the belt to the pelvis even at full extension.
 for(let i of [-1,0,1])limb(proj(6*i,38),proj(6*i,shoulder-18,lean),7,'#462137')
 function arm(i){
  let blade=i===-1
  let lift=blade?wind:-wind*.2,reach=blade?swing:.15
  const a=proj(i*17,shoulder,lean)
  const elbow=proj(i*(24+lift*8),shoulder-16+26*lift+reach*6,lean-4+reach*15)
  const hand=proj(i*(22+lift*4-reach*26),shoulder-31+58*lift+reach*24,lean+9+reach*30-step*i*9)
  limb(a,elbow,7,'#762e31');limb(elbow,hand,6,'#6a6261')
  at(a,()=>{
   poly('#493842','M-8 -4L0 -10L12 -6L16 6L11 4L16 13L-5 6Z')
   shade(steel,'M-7 -4L0 -9L11 -5L14 3L4 -2L-3 0Z')
   shade('#e0dfc8','M-6 -4L0 -9L6 -7L1 -6Z')
   poly('#76544b','M2 -6L13 -20L10 -4L6 0Z');shade(bone,'M3 -6L12 -18L6 -5Z')
   line([-5,3],[13,8],1.5,gold)
  },i*(c<0?-1:1))
  if(blade){
   // Hooked executioner's bill, locking forward at the damage beat.
   const side=c<-.1?1:-1
   const rest=side*(.64+.1*step-.92*wind)-s*.4
   const strike=Math.atan2(s-.35*c,-c*.55-.18)
   let r=rest+Math.atan2(sin(strike-rest),cos(strike-rest))*swing
   at(hand,()=>{
    line([0,10],[0,-32],5,ink);line([0,9],[0,-31],2.4,'#ac6841')
    poly('#5a5058','M-4 -9L-6 -34L0 -49L5 -35L17 -28L14 -26L18 -23L13 -8L5 -4L9 -15L2 -19L2 -10Z')
    shade('#bab8a7','M0 -48L4 -34L16 -28L12 -26L9 -28L11 -21L14 -22L12 -9L7 -6L10 -16L0 -23Z')
    shade('#ece7c7','M15 -23L12 -9L7 -6L10 -10Z')
    shade(rust,'M1 -35L9 -30L6 -26L1 -22Z')
    line([-3,-31],[-2,-13],1.4,gold)
    for(let k of [0,4,8])line([-2,k],[2,k-2],1.2,bone)
   },1,r)
  }
  at(hand,()=>{
   poly('#88736c','M-6 -4L2 -6L6 -2L5 4L-3 6L-6 3Z')
   for(let j=-1;j<=1;j++)line([j*3-1,-2],[j*3,blade?2:7-j],1.75,bone)
  })
 }
 let near=s>=0?-1:1
 arm(-near)
 at(proj(0,shoulder,lean),()=>{
  poly('#3e1e2b','M-17 -6L-10 -11L12 -8L18 1L13 12L9 26L-10 26L-13 14Z')
  for(let i of [-1,1])at([0,0],()=>{
   for(let j=0;j<4;j++)poly(j?'#ab8d72':bone,[[1,j*4+4],[15-j*1.4,j*3],[12-j,j*3+5],[2,j*4+8]],ink,.9)
  },i)
  line([0,1],[0,21],3,'#624437')
  poly('#241921','M-12 19L11 21L13 26L-12 24Z');line([-9,20],[10,22],1,gold)
  poly('#762334','M-17 -8Q-9 -15 7 -12L18 -6L16 0L5 8L-12 4L-19 0Z')
  shade('#cb4934','M-17 -7L6 -10L16 -6L-5 -3L-12 0Z')
 },1,s*(.16+wind*.24-swing*.4))
 if(!rear&&swing<.5)arm(near)
 // Lead-sealed funeral hood with a broken brass reliquary and wax tears.
 const head=proj(0,shoulder+11,lean+8)
 at(head,()=>{
  for(let i=-1;i<=1;i++){
   let a=i*.52
   line([sin(a)*12,-cos(a)*12],[sin(a)*26,-cos(a)*(26-abs(i)*3)],4,ink)
   line([sin(a)*12,-cos(a)*12],[sin(a)*25,-cos(a)*(25-abs(i)*3)],1.8,gold)
  }
  poly('#554654','M-16 11L-13 -5L-8 -14L2 -18L11 -10L15 2L18 11L6 8L-3 13L-9 8Z')
  shade('#93827d','M-15 8L-12 -5L-6 -14L2 -17L-4 -7L-7 -2L-10 3Z')
  shade('#ffd194','M-12 -6L-8 -14L2 -17L-6 -12Z')
  shade('#322535','M1 -15L10 -8L17 10L7 5L1 9L4 -5Z')
  if(!rear)at([s*7,3+3*c],()=>{
   poly(ink,'M-10 -4L-3 -12L6 -11L11 -3L6 6L0 12L-7 7Z','#c88152',1.35)
   poly('#b4a085','M-8 -5L-5 -9L3 -10L8 -5L6 1L4 3L3 8L-2 10L-4 4L-7 2Z')
   shade(light,'M-8 -5L-5 -9L2 -9L0 -6L5 -5L1 -2Z')
   shade(ink,'M-8 -4L0 -1L7 -4L5 1L2 2L0 0L-3 2L-6 1Z')
   for(let i of [-1,1]){
    line([i*2,-.8],[i*6,-2],2.8,fire)
    line([i*2,-.8],[i*5,-1.7],1.3,'#fff88c')
    line([i*1.5,4],[i*1.5,9],1,ink)
   }
  },1-abs(s)*.38)
  else{
   poly('#8b593d','M-5 -3L0 -9L6 -2L0 6Z');shade('#ff6737','M-2 -3L0 -6L2 -2L0 3Z')
  }
 },1,.1*step-s*.16)
 if(rear||swing>=.5)arm(near)
 p.restore()
}
