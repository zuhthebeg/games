// Only steering changes travel over the wire. The host never accepts a
// position, speed or finish time from a rider. 120 Hz on every device.
import {makeRace, step} from './race.mjs?v=2';
export const Hz=120,limit=Hz*115;
export const tickOf=value=>Math.floor(value/3);
export function valid(log){
 return Array.isArray(log)&&log.length<=512&&log.every((v,i)=>
  Number.isSafeInteger(v)&&v>=0&&tickOf(v)<limit&&(!i||tickOf(v)>tickOf(log[i-1])))
}
export function record(log,t,d){
 if(t<0||t>=limit||!Number.isInteger(t)||![-1,0,1].includes(d))return false;
 const tail=log.at(-1);
 if(tickOf(tail)>t||(tail===undefined?0:tail%3-1)===d)return false;
 if(tickOf(tail)===t)log.pop();
 if(log.length>=512)return false;
 log.push(t*3+d+1);return true
}
export class Timeline{
 constructor(n,me){
  const state=makeRace();state.rank=n;state.me=me;
  state.racers.length=n;
  for(const a of state.racers){a.s=0;a.lane=(a.id-(n-1)/2)*3}
  this.retire=state.racers.map(()=>null);this.state=state;this.logs=state.racers.map(()=>[]);
  this.tick=0;this.snapshots=[];this.save()
 }
 save(){
  this.snapshots.push({tick:this.tick,state:{...this.state,events:[],racers:this.state.racers.map(a=>({...a}))}})
 }
 replace(i,log){
  const old=this.logs[i];let j=0;
  while(j<old.length&&old[j]===log[j])j++;
  if(j===old.length&&j===log.length)return;
  const rewind=Math.min(tickOf(old[j]??Infinity),tickOf(log[j]??Infinity));
  this.logs[i]=log.slice();
  this.rewind(rewind)
 }
 drop(i,t){
  if(!Number.isInteger(t)||t<0||t>limit||this.retire[i]!=null)return;
  this.retire[i]=t;this.rewind(t)
 }
 rewind(rewind){
  if(rewind>=this.tick)return;
  while(this.snapshots.at(-1).tick>rewind)this.snapshots.pop();
  const snap=this.snapshots.at(-1);
  this.state={...snap.state,events:[],racers:snap.state.racers.map(a=>({...a}))};this.tick=snap.tick
 }
 run(target){
  target=Math.min(Math.floor(target),limit);
  const dirs=this.state.racers.map(a=>a.last);
  const next=this.logs.map(log=>{let j=log.length;while(j&&tickOf(log[j-1])>=this.tick)j--;return j});
  const before=this.presented||0;
  while(this.tick<target){
   for(let i=0;i<dirs.length;i++){
    if(this.retire[i]===this.tick&&!this.state.racers[i].done)this.state.racers[i].out=true;
    const v=this.logs[i][next[i]];
    if(tickOf(v)===this.tick){dirs[i]=v%3-1;next[i]++}
   }
   step(this.state,dirs,1/Hz);
   if(++this.tick<=before)this.state.events.length=0;
   if(this.tick%60===0)this.save()
  }
  this.presented=this.tick;
  return this.state
 }
}
