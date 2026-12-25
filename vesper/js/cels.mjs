// Jointed enemies have far more paths than the knights. On slower phones
// hold each drawing for a few ticks, not its world transform or warning.
// Stagger refresh across the pack; invalidate at hit, phase and shield edges.
import {pocket,free} from './budget.mjs'
import {depth} from './sprites.mjs'
import {smith} from './smith.mjs'
import {drawCantor} from './reliquary.mjs'
const frames=new Map(),far={x:100,z:100}
export function clearCels(){
 for(const {tile} of frames.values())free(tile)
 frames.clear()
}
export function articulated(c,f,tick,u,hero){
 const tank=f.kind==='smith',draw=tank?smith:drawCantor
 if(!pocket||f.dead||tank&&f.phase==='wind'&&f.wait<=10)return draw(c,f,tick,u,hero)
 // The hammer can reach 2.5 m sideways and 4.0 m above ground.
 const width=tank?288:168,height=tank?300:172,top=tank?224:148,scale=54
 const hold=f.phase==='track'?5:3
 const frame=Math.floor((tick+f.id)/hold)
 const flash=f.struck>=0&&tick-f.struck<4
 let entry=frames.get(f.id)
 if(!entry){
  if(frames.size>=12){
   const first=frames.keys().next().value
   free(frames.get(first).tile);frames.delete(first)
  }
  const tile=document.createElement('canvas')
  tile.width=width;tile.height=height
  entry={tile,g:tile.getContext('2d')}
  frames.set(f.id,entry)
 }
 const {tile,g}=entry
 if(entry.frame!==frame||entry.phase!==f.phase||entry.flash!==flash||
   entry.stun!==!!f.stun||entry.hp!==f.hp||Math.abs(entry.angle-f.heading)>.24){
  g.clearRect(0,0,width,height)
  g.save();g.translate(width/2,top)
  draw(g,{...f,x:0,z:0},tick,scale,far)
  g.restore()
  Object.assign(entry,{frame,phase:f.phase,flash,stun:!!f.stun,hp:f.hp,angle:f.heading})
 }
 const k=u/scale
 c.save()
 if(f.z>=hero.z&&Math.abs(hero.x-f.x)<(tank?1.21:.82)&&f.z-hero.z<(tank?3.5:3))
  c.globalAlpha=tank?.57:.5
 c.drawImage(tile,f.x*u-width*k*.5,f.z*u*depth-top*k,width*k,height*k)
 c.restore()
}
