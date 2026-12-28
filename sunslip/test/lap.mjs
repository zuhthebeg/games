import {step,active,makeRace,L,pads,at,bends} from '../race.mjs';
import assert from 'node:assert/strict';
export function drive(r,mode){
 const b=active(r.s),pad=pads.find(p=>p.s>r.s&&p.s-r.s<87);
 if(mode==='idle')return 0;
 if(b&&r.s>b.start-6&&r.s<b.end-(mode==='early'?45:6))return b.dir;
 return mode==='pads'&&pad&&Math.abs(pad.lane-r.lane)>.45?Math.sign(pad.lane-r.lane):0;
}
export function lap(mode){
 const s=makeRace(),r=s.racers[0];
 while(!r.done&&s.time<120)step(s,drive(r,mode),1/120);
 return [s.rank,+r.done.toFixed(3),r.perfect,r.pads,r.wall];
}
for(const [mode,rank,time,success] of [['idle',4,81,0],['early',2,59,0],['perfect',1,56,10],['pads',1,55,10]]){
 const result=lap(mode);
 assert.deepEqual(result,lap(mode));
 const [place,elapsed,good,hits,wall]=result;
 assert.equal(place,rank);assert.ok(elapsed>48&&elapsed<=time);
 assert.equal(good,success);
 if(mode!=='idle')assert.equal(wall,0);
 if(mode==='pads')assert.equal(hits,10);
}
assert.equal(bends.length,10);
for(let s=0;s<L;s+=2){
 const p=at(s),q=at(s+2);assert.ok(Math.abs(Math.hypot(p.x-q.x,p.z-q.z)-2)<.002);
}
