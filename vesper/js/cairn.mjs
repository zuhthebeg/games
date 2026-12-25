// Only an uncontested solo graveyard is a save point. No raw scene or network
// data is restored. Rebuild neutral controls, timers and entity IDs on entry.
import {gifts} from './pilgrimage.mjs'
import {ascend} from './carillon.mjs'
import {world,player,spawn} from './battle.mjs'
import {enterGarden} from './vigil.mjs'

const slot=(maul,moon)=>'vesper.cairn.1.'+(moon?'moon.':'')+(maul?'maul':'blade')
export function mark(w){
 const p=w.players[0],r=w.run
 if(w.players.length!==1||!p.hp||p.away||r?.stage!==3||r.site||w.foes.length)return
 const {hp,charge,relics}=p
 try{localStorage.setItem(slot(p.maul,w.moon),JSON.stringify({hp,charge,relics,ward:p.ward||0,lights:r.lights,tower:r.lights===7}))}catch{}
}
export function recall(maul,moon=false){
 try{
  const {hp,charge,relics,lights,tower,ward=0}=JSON.parse(localStorage.getItem(slot(maul,moon)))
  if(![hp,charge,lights,ward].every(Number.isSafeInteger)||ward<0||ward>18||hp<=0||hp>120||charge<0||charge>100||lights<0||lights>(tower===true?7:6)||
   !Array.isArray(relics)||relics.length!==2||relics[0]===relics[1]||!relics.every(id=>Number.isInteger(id)&&id>=1&&id<=gifts.length))return
  const w=world();w.moon=moon
  const p=player(w,'self')
  Object.assign(p,{maul,charge,relics})
  if(lights===7){
   ascend(w,player,spawn)
   return w
  }
  enterGarden(w)
  w.players[0].hp=hp;w.players[0].ward=ward
  w.run.lights=lights
  return w
 }catch{}
}

// A wipe re-enters at the last safe threshold. Never re-use a dying player
// or their queued commands. In a party the host starts a fresh round;
// no party data ever touches a solo slot.
export function retryCheckpoint(old){
 const {stage,lights}=old.run||{}
 if(stage!==3&&stage!==4)return
 const w=world();w.moon=!!old.moon
 for(const oldPlayer of old.players){
  const p=player(w,oldPlayer.id)
  Object.assign(p,{maul:oldPlayer.maul,relics:[...oldPlayer.relics],away:oldPlayer.away,charge:50})
 }
 if(stage===4)ascend(w,player,spawn)
 else{
  enterGarden(w)
  w.run.lights=lights
 }
 return w
}
