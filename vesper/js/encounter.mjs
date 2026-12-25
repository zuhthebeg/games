import {spawn} from './battle.mjs'
// Extra players draw additional flankers, not a global health multiplier.
export function populate(w){
 const n=w.players.length
 for(let i=0;i<12+(n-1)*5;i++){
  const angle=i*2.39,r=3.6+(i%14)*.38
  spawn(w,r*Math.cos(angle),r*Math.sin(angle))
 }
 for(let i=0;i<=n;i++){
  const a=-.8+i*2*Math.PI/(n+1)
  spawn(w,Math.sin(a)*5.3,Math.cos(a)*5.3,'cantor').delay=20+i*29
 }
}
