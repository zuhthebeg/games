// Two orders of the same penitent. They retain the same bill and shoulders:
// different funeral dress, not new attacks. Cache the small parts, not bodies.
import {pocket} from './budget.mjs'
import {sockets,sweep} from './choir-rig.mjs'
const {sin,cos,PI,abs,min,max}=Math
const ink='#100d18',brass='#cf8242',gold='#ffe39b'
function etch(p,d,rook){
 const a=d*PI/4,s=sin(a),c=cos(a)
 function plate(fill,path,line=ink,size=1.6){
  const f=new Path2D(path)
  p.fillStyle=fill;p.fill(f)
  if(line){p.strokeStyle=line;p.lineWidth=size;p.stroke(f)}
 }
 const facet=(color,path)=>plate(color,path,null)
 p.lineJoin='round'
 if(rook){
  // Verdigris feathered coif, torn tips and bright leading barbs.
  for(const side of [-1,1]){
   p.save();p.scale(side,1)
   plate('#162438','M5 -4L9 -21L14 -13L26 -29L24 -14L20 -10L24 -11L19 1L11 8Z')
   facet('#41777c','M12 -7L25 -26L21 -15L16 -8L21 -11L16 -4L21 -7L16 0Z')
   facet('#b4dcc4','M14 -10L25 -26L21 -16Z')
   p.restore()
  }
  plate('#193043','M-17 9L-14 -11L0 -25L15 -10L18 10L5 7L-3 14L-9 8Z')
  facet('#42707b','M-16 6L-13 -11L0 -24L-4 -13L-10 -7Z')
  facet('#abd5c7','M-14 -9L0 -24L-5 -15Z')
  facet(brass,'M-12 -5L0 -18L12 -4L0 -12Z')
 }else{
  // Split red mitre with a stamped brass nail down each cheek.
  plate('#6f1d2b','M-18 11L-14 -8L-19 -31L0 -19L17 -32L14 -6L18 11L9 8L-3 13L-8 9Z')
  facet('#c44632','M-17 -29L-2 -17L-11 -6L-16 6L-13 -8Z')
  facet('#38162a','M15 -28L13 -6L16 9L9 5L5 -14Z')
  plate(brass,'M-18 -30L0 -18L16 -30L11 -19L0 -11L-11 -18Z',ink,1)
  facet(gold,'M-17 -29L-2 -18L-11 -22Z')
  plate('#933338','M0 -29L6 -18L0 -10L-6 -18Z',brass,1.4)
  facet(gold,'M0 -24L2 -18L0 -16L-2 -18Z')
 }
 if(c<-.1){
  plate('#522331','M0 -9L6 -2L0 9L-6 -2Z',brass)
  facet('#ff8751','M0 -6L2 -2L0 3L-2 -2Z')
  return
 }
 p.translate(s*7,3+c*3)
 p.scale(s<0?-1:1,1)
 plate(ink,'M-12 -4L-6 -11L6 -11L11 -5L7 5L0 12L-9 5Z',rook?'#759994':brass,1.3)
 facet('#ff391b','M-10 -6L0 -3L8 -6L6 1L0 3L-8 0Z')
 facet('#fff09a','M-9 -4L-1 -1L-7 -2ZM7 -4L2 -1L6 -2Z')
 if(rook){
  p.transform(1,0,abs(s)*.79,1,0,0)
  plate('#7e8790','M0 -6L6 1L2 16L-6 2Z')
  facet('#f3e5c6','M0 -5L1 12L-5 2Z')
 }else{
  plate('#ac6140','M-9 0L0 3L9 0L6 10L0 14L-7 9Z')
  facet(gold,'M-8 1L0 4L0 12L-5 8Z')
  p.fillStyle=ink
  for(let i=-1;i<=1;i++)p.fillRect(i*3-1,5,1.6,5-abs(i))
 }
}
const scale=pocket?1:1.5,cell=pocket?70:104
export function masks(){
 const tile=document.createElement('canvas')
 tile.width=cell*8;tile.height=cell*4
 const p=tile.getContext('2d')
 for(let d=0;d<8;d++)for(let j=0;j<4;j++){
  p.save()
  p.translate(cell*(d+.5),cell*(j+.5));p.scale(scale,scale)
  etch(p,d,j%2===1)
  p.restore()
 }
 p.globalCompositeOperation='source-atop'
 p.fillStyle='#fff5ccbd';p.fillRect(0,cell*2,tile.width,cell*2)
 return tile
}
export function dress(p,tile,a,d,i,flash,reduced){
 const order=a.id%3
 if(!order||a.kind!=='thrall')return
 const t=a.dead?a.time:0
 const {head:[x,y],tilt}=sockets[d][t&&!reduced?24:i]
 const side=order===1?1:-1
 p.save()
 if(t&&!reduced){
  // The visor separates from the collapsing hood and skips on the floor.
  const q=min(1,t/.4)
  p.translate(x*(1-q)+side*(58*q+11*max(0,t-.4)),y*(1-q)-48*sin(q*PI)-8-6*sin(max(0,t-.4)*PI/.16))
  p.rotate(tilt+side*t*11)
  p.scale(1,1-.5*q*q)
 }else{
  // With motion reduction, stay pinned to the original collapsing hood.
  if(a.dead){
   const s=sin(d*PI/4),fall=(i-27)/7
   p.translate(-s*fall*14,-sin(fall*PI)*9)
   p.transform(1,0,-(s||.4)*fall*.72,1-fall*.85,0,0)
  }
  p.translate(x,y);p.rotate(tilt)
 }
 const w=cell/scale
 p.drawImage(tile,d*cell,(order-1+(flash?2:0))*cell,cell,cell,-w/2,-w/2,w,w)
 p.restore()
}
// On the committed downswing follow the real bill, not the ground cone.
// Stop on the first extended pose, fade out over the first recovery frames.
export function hook(p,a,d,i){
 if(i<16||i>18||a.dead||a.stun||a.wait<39&&i===18)return
 if(i===18)p.globalAlpha*=max(0,(a.wait-38)/6)
 const arc=sweep[d],n=8*(i-15)
 const [x,y]=arc[0].tip,[X,Y]=arc[n].tip
 const g=p.createLinearGradient(x,y,X,Y)
 g.addColorStop(0,'#ff220500');g.addColorStop(.6,'#ee2c1540');g.addColorStop(1,'#ff752293')
 p.beginPath()
 p.moveTo(x,y)
 for(let j=1;j<=n;j++)p.lineTo(...arc[j].tip)
 for(let j=n;j>0;j--){
  const {tip,grip}=arc[j],k=.32*j/n
  p.lineTo(tip[0]+(grip[0]-tip[0])*k,tip[1]+(grip[1]-tip[1])*k)
 }
 p.closePath();p.fillStyle=g;p.fill()
 p.beginPath();p.moveTo(x,y)
 for(let j=1;j<=n;j++)p.lineTo(...arc[j].tip)
 p.lineJoin='round';p.strokeStyle='#ff561877';p.lineWidth=3.5;p.stroke()
 p.strokeStyle='#ffe6a0';p.lineWidth=1.2;p.stroke()
}
