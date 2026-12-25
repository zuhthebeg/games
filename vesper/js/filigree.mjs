// Authoritative crown trails, in world space below enemy telegraphs.
import {depth} from './sprites.mjs'
import {reach} from './battle.mjs'
const {sin,min,PI}=Math
export class Filigree{
 constructor(){this.marks=[]}
 event(a){
  if(this.marks.length<32&&['thorn','returning','chalice','mercy'].includes(a.key))this.marks.push({...a,age:0})
 }
 draw(c,hero,u,dt,reduced){
  for(let i=this.marks.length-1;i>=0;i--){
   const m=this.marks[i],cup=m.key==='chalice',blue=m.key==='returning'
   const t=m.age/(m.key==='mercy'?.75:cup?.61:.4)
   m.age+=dt
   if(t>=1){this.marks.splice(i,1);continue}
   const power=(m.id===hero.id?1:.44)*min(1,(1-t)*1.6),k=reduced?.42:t
   c.save()
   if(m.key==='mercy'){
    const local=m.id===hero.id
    // Stacked healing text should never mask the local recovery number.
    if(!local&&Math.hypot(m.x-hero.x,m.z-hero.z)<1.6){c.restore();continue}
    c.translate((local?hero.x:m.x)*u,((local?hero.z:m.z)*depth-2.12-k*.6)*u)
    c.globalAlpha=power
    c.fillStyle='#ffed99';c.strokeStyle='#271225';c.lineWidth=3
    c.font='bold '+Math.max(13,.45*u)+'px system-ui';c.textAlign='center'
    c.strokeText('+'+m.heal,0,0);c.fillText('+'+m.heal,0,0)
    c.restore();continue
   }
   c.translate(m.x*u,m.z*depth*u)
   c.scale(u,depth*u)
   c.lineJoin='round'
   c.globalAlpha=power
   if(cup){
    const r=reach*(reduced?1:1-.32*(1-t)**7)
    for(let j=0;j<16;j++){
     c.rotate(PI/8)
     c.beginPath();c.moveTo(0,r);c.lineTo(-.56,r*.84)
     c.quadraticCurveTo(0,r*.9,0,r*.53)
     c.quadraticCurveTo(0,r*.9,.56,r*.84);c.closePath()
     c.fillStyle='#ffbd4138';c.fill();c.strokeStyle='#ffe991ac';c.lineWidth=.04;c.stroke()
     c.beginPath();c.arc(0,0,r,PI*.4375,PI*.5625);c.stroke()
     c.fillStyle='#fff9b8';c.fillRect(-.045,r*.82,.09,.62);c.fillRect(-.19,r*.86,.38,.085)
    }
    c.restore()
    continue
   }
   c.translate(0,-.74/depth)
   const dx=m.sx-m.x,dz=m.sz-m.z,d=Math.hypot(dx,dz)
   c.rotate(Math.atan2(dz,dx))
   const len=d*(reduced?1:1-.21*(1-t)**10)
   const start=min(.58,len*.22)
   c.translate(start,0)
   const span=len-start
   c.beginPath();c.moveTo(0,0);c.lineTo(span,0)
   c.strokeStyle=blue?'#63e7ff':'#ee2755';c.lineWidth=.32*(1-k);c.stroke()
   c.strokeStyle='#fff4bb';c.lineWidth=.073;c.stroke()
   // Taper to a gilt nib; a short moving glint establishes direction even
   // when the camera follows a plunge back toward the centre of the arena.
   const point=span+.35
   c.beginPath();c.moveTo(span-.83,0);c.lineTo(span-.41,.22)
   c.lineTo(point,0);c.lineTo(span-.41,-.22);c.closePath()
   c.fillStyle=blue?'#2373c8':'#a30a3d';c.fill()
   c.strokeStyle='#ffefad';c.lineWidth=.046;c.stroke()
   c.beginPath();c.moveTo(span-.79,0);c.lineTo(point,0);c.stroke()
   if(!reduced){
    const x=point*(1-(1-min(1,k*2))**3)
    c.beginPath();c.moveTo(x-.94,0);c.lineTo(x-.06,-.084)
    c.lineTo(x,-.53);c.lineTo(x+.06,-.084);c.lineTo(x+.35,0)
    c.lineTo(x+.06,.084);c.lineTo(x,.53);c.lineTo(x-.06,.084);c.closePath()
    c.fillStyle='#fffed4';c.fill()
   }
   const count=blue?Math.max(3,Math.ceil(span*1.52)):7
   for(const side of [-1,1]){
    c.save();c.scale(1,side)
    c.beginPath();c.moveTo(0,0)
    c.quadraticCurveTo(span*.33,.65*(1-k),span,0);c.closePath()
    c.fillStyle=blue?'#419cffba':'#f32358b3';c.fill()
    c.strokeStyle=blue?'#a4fff7':'#ffc2a3';c.lineWidth=.044;c.stroke()
    for(let j=0;j<count;j++){
     const q=(j+.55)/count,x=span*q,y=.08+sin(q*PI)*.14+k*k*.72
     const h=(.47+.32*sin(q*PI))*(1-k*.71)
     c.beginPath();c.moveTo(x-.24,y)
     if(blue){
      c.bezierCurveTo(x-.2,y+.38,x+.13,y+h,x+.65,y+h*1.28)
      c.quadraticCurveTo(x+.18,y+h*.6,x+.18,y)
     }else{
      c.lineTo(x-.08,y+h*.44);c.lineTo(x-.29,y+h);c.lineTo(x+.28,y)
     }
     c.closePath()
     c.fillStyle=blue?'#409effb3':'#cf1845bb';c.fill()
     c.lineWidth=.032;c.stroke()
     c.fillStyle='#fff9d8'
     c.fillRect(x-.11,y+.12,.09,.09)
    }
    c.restore()
   }
   c.restore()
  }
 }
}
