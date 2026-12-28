import {dist,inZone,target} from '../sim.mjs'
// Only observes public state and returns movement/buttons.
export function pilot(s,p,style=0){
 if(s.draft)return {pick:1+(style+s.stage)%3}
 if(!p.hp||s.time<0)return {}
 let t=target(s),r=1
 if(s.stage===3){
  t=s.boss.pieces.filter(e=>e.hp&&(s.part?e.kind===6:e.kind<6)).sort((a,b)=>dist(a,p)-dist(b,p))[0]
  r=6.2
 }
 const down=s.players.find(q=>!q.hp&&!q.off)
 if(down){t=down;r=.5}
 const d=dist(p,t),a=s.time*.93+p.id*1.65
 let x=t.x-p.x+Math.cos(a)*r,z=t.z-p.z+Math.sin(a)*r
 if(s.stage===3){x=t.x-p.x+Math.sin(a*.36)*r;z=t.z-p.z+4.1}
 const risk=s.zones.find(w=>w.t<.32&&inZone(p,w))
 const dash=risk&&!p.cd&&style!==4
 if(dash){
  if(risk.k===2){x=risk.bz-risk.z;z=risk.x-risk.bx}
  else{x=p.x-risk.x;z=p.z-risk.z}
 }
 const ult=!p.ult&&(s.enemies.filter(e=>dist(e,p)<7.8).length>=2||s.stage===3&&d<8.4)
 return {x,z,dash,ult}
}

// Use the same DOM event path as a player. No game object mutation.
const held=new Set()
export function drive({game:g,screen,me}){
 const u=pilot(g,g.players[me])
 function key(code,on){
  if(held.has(code)===on)return
  dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
  if(on)held.add(code);else held.delete(code)
 }
 if(screen==='draft'){
  if(!g.draft)return
  document.querySelectorAll('#choices button')[u.pick-1].click()
  held.clear()
  return
 }
 key('KeyA',u.x<-.31);key('KeyD',u.x>.31);key('KeyW',u.z<-.31);key('KeyS',u.z>.31)
 key('Space',!!u.dash);key('ShiftLeft',!!u.ult)
}
