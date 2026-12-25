// Start five bulky sheets without waiting for the entire campaign graph.
// Both importers share this single promise, including in-place retries.
import {loadCourt} from './court.mjs'
import {choir} from './choir.mjs'
import {loadWarden} from './sprites.mjs'
const $=s=>document.querySelector(s)
async function load(){
 const status=$('#portico p'),retry=$('#retry'),lamps=$('#lamps'),litFiles=new Set()
 function light(file){
  litFiles.add(file)
  lamps.setAttribute('aria-valuenow',litFiles.size)
  lamps.children[litFiles.size-1].classList.add('lit')
 }
 // Keep successful decodes across a failed transfer. Retrying the entire
 // batch can double the peak atlas allocation on low-memory devices.
 const jobs=[()=>loadCourt().then(f=>{light('court');return f}),
  ()=>loadWarden('warden',light),()=>choir().then(f=>{light('choir');return f})],ready=[]
 for(;;){
  try{
   return await Promise.all(jobs.map((job,i)=>ready[i]??=job().catch(e=>{ready[i]=null;throw e})))
  }
  catch{
   if($('#portico')?.dataset.failed)return
   status.textContent='성당을 불러오지 못했어'
   $('#reload').hidden=true;retry.hidden=false
   await new Promise(ok=>retry.onclick=ok)
   retry.hidden=true
   status.textContent='성당에 들어가는 중'
  }
 }
}
export const entrance=load()
