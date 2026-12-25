import {dress,masks,hook} from './visors.mjs'
import {assets} from './budget.mjs'
import {sheet,direction,unit,depth} from './sprites.mjs'

export function cel(a,tick){
 if(a.dead)return 28+Math.min(6,Math.floor(a.time*18))
 if(a.stun>0)return 24+Math.min(3,Math.floor((tick-a.struck)/3))
 if(a.phase==='wind')return a.wait<=4?(a.wait>2?16:17):10+Math.min(5,Math.floor((35-a.wait)/4))
 if(a.phase==='rest')return 18+Math.min(5,Math.floor((44-a.wait)/4))
 return Math.floor((tick+a.id*13)/4)%10
}

export async function choir(){
 const url=new URL('choir.json',assets)
 const [data,image]=await Promise.all([fetch(url).then(r=>r.json()),sheet(new URL('choir.webp',url))])
 // Shared scratch tile instead of a second full-size hit flash atlas.
 const tile=document.createElement('canvas');tile.width=tile.height=336
 const q=tile.getContext('2d'),parts=masks()
 return (p,a,tick,u,hero,moon,reduced)=>{
  const d=direction(a.heading),i=cel(a,tick)
  let [a0,b0,w,h,x,y,sx=a0,sy=b0,sw=w,sh=h]=data[d*35+i]
  const k=u/unit/1.5,X=a.x*u+x*k,Y=a.z*u*depth+y*k
  p.save()
  if(a.z>=hero.z&&Math.abs(hero.x-a.x)<.72&&a.z-hero.z<2.66)p.globalAlpha=.48
  if(a.dead)p.globalAlpha*=Math.min(1,Math.max(0,(.56-a.time)*4))
  const flash=a.stun>0&&tick-a.struck<4,hot=a.phase==='wind'&&a.wait<10
  if(i>=16&&i<=18&&!reduced){
   p.save();p.translate(a.x*u,a.z*u*depth);p.scale(u/unit,u/unit)
   hook(p,a,d,i)
   p.restore()
  }
  if(flash||hot){
   q.clearRect(0,0,sw,sh)
   q.drawImage(image,sx,sy,sw,sh,0,0,sw,sh)
   q.globalCompositeOperation='source-atop'
   q.fillStyle=flash?'#fff5ccbd':'#ff431545';q.fillRect(0,0,sw,sh)
   q.globalCompositeOperation='source-over'
   p.drawImage(tile,0,0,sw,sh,X,Y,w*k,h*k)
  }else p.drawImage(image,sx,sy,sw,sh,X,Y,w*k,h*k)
  if(a.id%3){
   p.translate(a.x*u,a.z*u*depth);p.scale(u/unit,u/unit)
   dress(p,parts,a,d,i,flash,reduced)
  }
  p.restore()
 }
}

// Strike time is the first 'rest' tick. Fill towards a locked edge, then tear it open.
export function foretell(p,f,u,edge=false){
 if(f.dead)return
 const wind=f.phase==='wind',fired=f.phase==='rest'&&f.wait>35
 if(!wind&&!fired)return
 const r=2.08*u,angle=Math.acos(.47),progress=wind?1-f.wait/35:1
 p.save();p.translate(f.x*u,f.z*u*depth);p.scale(1,depth);p.rotate(-f.heading+Math.PI/2)
 if(fired)p.globalAlpha=(f.wait-35)/9
 p.lineWidth=1.6
 if(!edge){
  p.beginPath();p.moveTo(0,0);p.arc(0,0,r,-angle,angle);p.closePath()
  p.fillStyle='#ff132431';p.fill();p.strokeStyle='#ff583bb3';p.stroke()
  p.beginPath();p.moveTo(0,0);p.arc(0,0,r*progress,-angle,angle);p.closePath()
  p.fillStyle='#ff4b2638';p.fill()
 }else{
  p.globalAlpha*=wind?.5+progress*.5:1
  p.beginPath();p.arc(0,0,r,-angle,angle)
  p.strokeStyle=f.wait<9?'#fff5ba':'#ff814d';p.lineWidth=fired?4:1.6;p.stroke()
  if(fired){
   p.beginPath();p.arc(0,0,r*.98,-angle,angle);p.arc(0,0,r*.68,angle,-angle,true);p.closePath()
   let g=p.createLinearGradient(0,-r,0,r)
   g.addColorStop(0,'#fd501900');g.addColorStop(.76,'#ff7643');g.addColorStop(1,'#fffba7')
   p.fillStyle=g;p.fill()
  }
 }
 p.restore()
}
