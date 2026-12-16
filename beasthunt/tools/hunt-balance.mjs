// Deterministic input probe, not player telemetry. Offline parties use the live HP curve.
import {Sim,neutralInput} from '../js/sim.js';
import {questById,COOP_HP_SCALE,ARMOR} from '../js/data.js';
function run(q,elem,plus,n,seed){
 const id=elem+15, save={weapon:'gs',armor:ARMOR.length,w:{gs:15},we:{gs:id},wp:{gs:{[id]:plus}}};
 const s=new Sim(questById(q),save,seed),m=s.m;
 for(let i=1;i<n;i++)s.addPlayer('ally'+i,save);
 m.hp=m.maxHp=Math.round(m.hp*COOP_HP_SCALE[n-1]);m.legTh*=COOP_HP_SCALE[n-1];
 if(s.p.plus!== (plus||undefined)||s.p.elem!==elem&&elem!=='raw')throw Error('gear '+s.p.elem);
 let special=0,locked=0,last=false;
 for(let i=0;i<60*300&&!s.over;i++){
 const inputs={};
 for(const [k,p] of s.players.entries()){
 const x=m.x-p.x,z=m.z-p.z;
 inputs[p.id]={...neutralInput(),aimYaw:Math.atan2(x,z),moveZ:Math.hypot(x,z)>3.7?127:0,light:(i+3*k)%16===0,potion:p.hp<.4*p.maxHp&&i%30===0};
 }
 s.step(inputs);s.drainEvents();
 const cast=m.state==='atk'&&['eclipse','skydive','gust'].includes(m.ak)&&m.flag===1;
 if(cast&&!last)special++;last=cast;
 if(['flinch','topple'].includes(m.state))locked++;
 }
 return {win:s.win,t:s.tick/60,special,none:+!special,locked:locked/s.tick};
}
for(const [qs,els,plus,ns] of [[['q24','q14e'],['fire'],[0,6,10],[1,4]],[['q20e','q21e'],['raw','fire','ice','thunder','poison','crystal'],[10],[1]]])
for(const e of els)for(const p of plus)for(const n of ns)for(const q of qs){
 const rows=Array.from({length:10},(_,i)=>run(q,e,p,n,137+i*17)),wins=rows.filter(r=>r.win);
 const avg=k=>+(wins.reduce((a,r)=>a+r[k],0)/wins.length).toFixed(2);
 console.log(q,e,p,n,wins.length,avg('t'),avg('special'),avg('none'),avg('locked'));
}
