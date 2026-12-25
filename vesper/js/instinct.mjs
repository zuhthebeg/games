// One beat belongs to the local keeper. Floor art still shows every lock;
// the foot dial and the dodge key follow the first one that can reach us.
import {fallRadius,hammerPoint,hammerRadius,blast,fuse,bites} from './battle.mjs'
import {isIdol,contains,moves} from './martyr.mjs'
import {threatened,fuse as echo} from './reverb.mjs'
import {radius,warning} from './bloodmoon.mjs'
import {rite,beneath,wind} from './knell.mjs'
import {tombs} from './vigil.mjs'
import {lane,width} from './pilgrimage.mjs'
import {cooled,warnAt,blast as pour} from './sluice.mjs'

function reach(f,p){
 if(isIdol(f))return contains(f,p)&&moves[f.pattern].wind
 if(f.kind==='cantor')return Math.hypot(p.x-f.tx,p.z-f.tz)<=fallRadius&&57
 if(f.kind==='smith'){
  const strike=hammerPoint(f)
  return Math.hypot(p.x-strike.x,p.z-strike.z)<=hammerRadius&&64
 }
 if(f.kind==='wisp')return Math.hypot(p.x-f.x,p.z-f.z)<=blast&&fuse
 return f.kind==='thrall'&&bites(f,p)&&35
}
export function instinct(w,p,lead=0){
 const r=w.run
 if(!p.hp||p.away||r?.altar||w.pause)return
 let first
 function offer(wait,total,kind){
  if(wait>0&&(!first||wait<first.wait))first={wait,total,kind}
 }
 for(const f of w.foes){
  if(!f.hp||f.phase!=='wind'||f.stun>0||first&&f.wait>=first.wait)continue
  const total=reach(f,p)
  if(total)offer(f.wait,total,f.kind)
 }
 const e=r?.eclipse,s=r?.scar
 if(e&&e.marks.some(m=>Math.hypot(p.x-m.x,p.z-m.z)<=radius))offer(e.at-w.tick,warning,'moon')
 if(s&&!s.broken&&threatened(s,p))offer(s.at-w.tick,echo,'scar')
 if(r?.stage===3&&r.site&&r.site!==2&&w.foes.length){
  const beat=rite(w)
  if(beat&&beneath(beat,tombs[r.site-1],p))offer(beat.left,wind,'tomb')
 }
 if(r?.stage===1&&!cooled(r,w.tick)){
  const {axis,centers,v}=lane(w.tick-r.since)
  if(v>=warnAt&&v<pour&&centers.some(x=>Math.abs(p[axis]-x)<=width))offer(pour-v,pour-warnAt,'forge')
 }
 if(!first)return
 const left=first.wait-lead
 first.cue=!p.recover&&p.action!=='toll'&&(p.action!=='roll'||p.age>=10)&&left>0&&left<=25?
  left<=9?'parry':'wind':''
 first.left=left
 return first
}
