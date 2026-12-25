// A pursuing eclipse. Seal one footprint per living keeper, not one per
// client. Shared footprints merge; overlapping bursts never stack damage.
import {interval,wind} from './knell.mjs'
import {wound,lunarRiposte,perfectWindow} from './battle.mjs'
export const radius=2.04,warning=57,fade=21
export function eclipse(w){
 const r=w.run
 // A single finisher can clear wave one in the step before wave two
 // spawns. This is still combat; keep the armed seal and its clock.
 if(!w.foes.length&&!(r.stage===3&&r.site&&r.pulse===1)){
  delete r.eclipse;delete r.nextMoon
  return
 }
 const alive=w.players.filter(p=>p.hp&&!p.away)
 if(!alive.length)return
 // In the graveyard, alternate tomb and lunar beats. Two overlapping
 // countdowns at the same feet hide which danger resolves first.
 const vigil=r.stage===3&&r.chime!=null
 if(!r.nextMoon)r.nextMoon=vigil?r.chime+wind+10:w.tick+44
 if(w.tick===r.nextMoon){
  const marks=[]
  for(const {x,z} of alive){
   if(marks.every(m=>Math.hypot(m.x-x,m.z-z)>1.45))marks.push({x,z})
  }
  r.eclipse={at:w.tick+warning,marks}
  r.nextMoon=w.tick+(vigil?interval:r.stage===4?137:167)
  for(const m of marks)w.events.push({...m,key:'omen',id:0})
 }
 const e=r.eclipse
 if(!e)return
 if(w.tick>=e.at+fade){delete r.eclipse;return}
 if(w.tick!==e.at)return
 for(const p of alive){
  const mark=e.marks.find(m=>Math.hypot(m.x-p.x,m.z-p.z)<=radius)
  if(!mark)continue
  wound(w,{id:0},p,29)
  // The bonus charge is once per roll. Its nine-tick timing window
  // still counters an eclipse if a bite landed earlier on this tick.
  if(perfectWindow(p))mark.reflect??=p.id
 }
 const struck=new Set()
 for(const m of e.marks){
  w.events.push({x:m.x,z:m.z,id:0,key:m.reflect?'perfect':'impale'})
  if(m.reflect){
   const p=alive.find(p=>p.id===m.reflect)
   for(const f of w.foes)if(f.hp&&!struck.has(f)&&Math.hypot(f.x-m.x,f.z-m.z)<=radius+f.radius){
    struck.add(f);lunarRiposte(w,p,f)
   }
  }
 }
 w.foes=w.foes.filter(f=>f.hp)
}
export function validMoon(d){
 const e=d.run?.eclipse
 if(d.moon!==undefined&&d.moon!==1)return false
 if(e===undefined)return true
 return d.moon===1&&Number.isSafeInteger(e?.at)&&e.at>d.t-fade&&e.at<=d.t+warning&&
  Array.isArray(e.marks)&&e.marks.length>=1&&e.marks.length<=4&&
  e.marks.every(m=>[m?.x,m?.z].every(x=>Number.isFinite(x)&&Math.abs(x)<=d.b)&&
   (m.reflect===undefined||d.p.some(a=>a[0]===m.reflect)))
}
