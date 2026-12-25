// The ghost uses exactly the radius and direction of the live floating
// stick, but has no hit box and never enters a control packet.
export const reach=40
export function compass(c,x,y,dx,dy,ghost=0){
 const length=Math.hypot(dx,dy),r=Math.min(reach,length)
 const a=length?Math.atan2(dy,dx):0
 c.save();c.translate(x,y)
 c.globalAlpha=ghost||.84
 function disk(x,r,ink,line,width=1){
  c.beginPath();c.arc(x,0,r,0,Math.PI*2)
  c.fillStyle=ink;c.fill()
  c.strokeStyle=line;c.lineWidth=width;c.stroke()
 }
 disk(0,41,'#08132180','#e8bc74a8')
 disk(0,35,'#16101833','#f6d79945')
 c.save()
 for(let i=0;i<8;i++){
  c.rotate(Math.PI/4)
  c.fillStyle=i%2?'#ffe4b6':'#d5b37894'
  const k=i%2?1:.55
  c.beginPath();c.moveTo(47,0);c.lineTo(39,k*4);c.lineTo(32,0);c.lineTo(39,-k*4);c.fill()
 }
 c.restore()
 c.rotate(a)
 if(r>6){
  c.fillStyle='#f8ce7773'
  c.beginPath();c.moveTo(-6,-8);c.lineTo(r,-11);c.lineTo(r,11);c.lineTo(-6,8);c.fill()
  c.beginPath();c.arc(0,0,41,-.48,.48);c.strokeStyle='#ffe5a8';c.lineWidth=3;c.stroke()
 }
 disk(r,16,'#251c24','#ffe7b0',1.5)
 disk(r,12,'#986b46','#bc885a')
 c.fillStyle='#fff6c4';c.beginPath();c.moveTo(r+9,0);c.lineTo(r-4,6);c.lineTo(r-1,0);c.lineTo(r-4,-6);c.fill()
 c.restore()
}
