import {Filigree} from './filigree.mjs'
import {depth} from './sprites.mjs'
const {PI,sin,cos,min,max}=Math
const colors={arc:'#bb75ff',mirror:'#73cfff',aegis:'#ffca56'}
// World-space leaded glass: jagged lightning, paired ice lancets and flying shields.
// Render below hostile indicators. The animation is never the source of a hit.
export class Prism{
 constructor(){this.rays=[];this.filigree=new Filigree()}
 event(e){
  this.filigree.event(e)
  if(Object.hasOwn(colors,e.key)&&this.rays.length<32)this.rays.push({...e,age:0})
 }
 paint(c,w,hero,u,dt,reduced){
  this.filigree.draw(c,hero,u,dt,reduced)
  c.save()
  for(const p of w.players)if(p.hp&&p.ward&&!p.away){
   c.save()
   c.translate(p.x*u,(p.z*depth-.79)*u)
   c.scale(u*1.16,u*1.16)
   c.globalAlpha=p===hero?1:.52
   for(const sign of [-1,1]){
    c.scale(sign,1)
    c.beginPath();c.moveTo(.39,-.66);c.lineTo(.74,-.45);c.lineTo(.66,.23);c.lineTo(.32,.63)
    c.lineTo(.59,.18);c.lineTo(.65,-.39);c.closePath()
    c.fillStyle='#ed9428b8';c.fill()
    c.strokeStyle='#ffe18e';c.lineWidth=.036;c.stroke()
    c.beginPath();c.moveTo(.71,-.3);c.lineTo(.8,-.14);c.lineTo(.68,.04);c.lineTo(.61,-.14)
    c.closePath();c.fillStyle='#fff2be';c.fill()
   }
   c.restore()
  }
  for(let i=this.rays.length-1;i>=0;i--){
   const a=this.rays[i],shield=a.key==='aegis',ice=a.key==='mirror'
   const t=a.age/(shield?.39:.28)
   a.age+=dt
   if(t>=1){this.rays.splice(i,1);continue}
   c.save()
   const color=colors[a.key],alpha=(a.by===hero.id||a.id===hero.id?.97:.48)*min(1,(1-t)*1.6)
   const vertical=a.key==='arc'&&a.sx===a.x&&a.sz===a.z
   const dx=(a.sx-a.x)*u,dy=vertical?-u*5:(a.sz-a.z)*depth*u
   c.translate(a.x*u,(a.z*depth-.84)*u)
   if(shield){
    const q=reduced?0:1-min(1,t*1.35)
    c.translate(dx*q,dy*q-u*(.73*sin(q*PI)+1.14*(1-q)))
    c.scale(u*.26,u*.26)
    c.globalAlpha=alpha;c.beginPath();c.moveTo(0,-1);c.lineTo(.8,-.63);c.lineTo(.62,.42)
    c.lineTo(0,1);c.lineTo(-.62,.42);c.lineTo(-.8,-.63);c.closePath()
    c.fillStyle='#87441d';c.fill();c.strokeStyle=color;c.lineWidth=.13;c.stroke()
    c.fillStyle='#fff2b9';c.fillRect(-.09,-.7,.18,1.25);c.fillRect(-.48,-.31,.96,.18)
   }else{
    c.rotate(Math.atan2(dy,dx))
    const d=Math.hypot(dx,dy)
    c.lineJoin='bevel'
    c.beginPath()
    if(ice){
     // A point-blank parry can project to less than one sword width.
     // Crown the target with frost so it isn't lost inside the keeper.
     c.save()
     c.rotate(-Math.atan2(dy,dx))
     c.translate(0,-u*.63)
     c.globalAlpha=alpha
     c.fillStyle='#69c7ffb0';c.strokeStyle='#dbfaff';c.lineWidth=1.2
     for(let j=-1;j<=1;j++){
      c.save();c.rotate(j*.58)
      const len=u*(j?.58:.9)*(reduced?1:min(1,.65+t*3))
      c.beginPath();c.moveTo(0,0);c.lineTo(-.11*u,-len*.42)
      c.lineTo(0,-len);c.lineTo(.11*u,-len*.42);c.closePath()
      c.fill();c.stroke()
      c.beginPath();c.moveTo(0,0);c.lineTo(0,-len);c.stroke()
      c.restore()
     }
     c.restore();c.beginPath()
     for(const side of [-1,1]){
      c.moveTo(0,0);c.lineTo(d*.68,side*u*.19);c.lineTo(d,0);c.lineTo(d*.54,side*u*.08);c.closePath()
     }
     c.fillStyle=color;c.globalAlpha=alpha*.72;c.fill()
    }else{
     c.moveTo(0,0)
     for(let j=1;j<13;j++){
      const x=d*j/13,y=sin(j*8.14+a.id)*min(.19*u,d*.13)
      c.lineTo(x,y)
      if(j%4===0){c.lineTo(x-d*.15,y*2.25);c.moveTo(x,y)}
     }
     c.lineTo(d,0)
    }
    for(const [width,opacity,col] of [[.23,.18,color],[.088,.92,color],[.031,1,'#fffcf5']]){
     c.strokeStyle=col;c.globalAlpha=alpha*opacity;c.lineWidth=max(1,u*width*(1-t*.7));c.stroke()
    }
    c.fillStyle='white'
    for(let j=0;j<7;j++){
     c.rotate(PI*2/7)
     c.fillRect(u*(reduced?.14:t*.62),-1,u*.17,2)
    }
   }
   c.restore()
  }
  c.restore()
 }
}
