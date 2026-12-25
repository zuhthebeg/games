// Only an uncontested solo graveyard is a save point. No raw scene or network
// data is restored. Rebuild neutral controls, timers and entity IDs on entry.
import {world,player} from './battle.mjs'
import {enterGarden} from './vigil.mjs'

const slot=maul=>'vesper.cairn.1.'+(maul?'maul':'blade')
export function mark(w){
 const p=w.players[0],r=w.run
 if(w.players.length!==1||!p.hp||p.away||r?.stage!==3||r.site||w.foes.length||r.lights===7)return
 const {hp,charge,relics}=p
 try{localStorage.setItem(slot(p.maul),JSON.stringify({hp,charge,relics,lights:r.lights}))}catch{}
}
export function recall(maul){
 try{
  const {hp,charge,relics,lights}=JSON.parse(localStorage.getItem(slot(maul)))
  if(![hp,charge,lights].every(Number.isSafeInteger)||hp<=0||hp>120||charge<0||charge>100||lights<0||lights>6||
   !Array.isArray(relics)||relics.length!==2||relics[0]===relics[1]||!relics.every(id=>[1,2,3].includes(id)))return
  const w=world()
  const p=player(w,'self')
  Object.assign(p,{maul,charge,relics})
  enterGarden(w)
  w.players[0].hp=hp
  w.run.lights=lights
  return w
 }catch{}
}
