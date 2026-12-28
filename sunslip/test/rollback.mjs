import {Timeline,record,valid,tickOf} from '../timeline.mjs';
import {active} from '../race.mjs';
import assert from 'node:assert/strict';
for(const bad of [[0,1],[1,0],[.1],[-1],Array(513).fill(1),[9999999],[null]])assert(!valid(bad));
for(const n of [2,3,4]){
 const live=new Timeline(n,0),logs=live.logs.map(()=>[]);
 assert(live.state.racers.every(a=>!a.v&&!a.s));
 for(let t=0;t<12000;t++){
  for(const a of live.state.racers){
   const b=active(a.s);
   if(record(logs[a.id],t,b&&a.s>b.start-12&&a.s<b.end-8-a.id*8?b.dir:0))live.replace(a.id,logs[a.id])
  }
  live.run(t+1);
 }
 assert(live.state.racers.every(a=>a.done));
 for(let me=0;me<n;me++){
  const remote=new Timeline(n,me);
  for(let t=0;t<=12000;t+=40){
   logs.forEach((log,i)=>remote.replace(i,log.filter(v=>tickOf(v)<t-((t%7)*6+i*5))));
   remote.run(t);
  }
  assert.deepEqual(remote.state.racers,live.state.racers);
 }
 console.log(n,'PASS',live.state.racers.map(a=>a.done.toFixed(3)))
}
const a=new Timeline(3,0),b=new Timeline(3,2);
a.drop(1,100);a.run(9800);
b.run(9800);b.drop(1,100);b.run(9800);
assert.deepEqual(a.state.racers,b.state.racers);
assert(!a.state.racers[1].done&&a.state.racers[1].out);
