// Isolate the original 14 melee mob rescue and synchronization scenario from campaign changes.
module.exports=p=>p.route('**/js/encounter.mjs',r=>r.fulfill({contentType:'text/javascript',body:`
 import {spawn} from './battle.mjs'
 export function populate(w){ w.run=null
  for(let i=0;i<14;i++){
   let a=i*2.39,d=3.6+i*.38
   spawn(w,d*Math.cos(a),d*Math.sin(a))
  }
 }
`}))
