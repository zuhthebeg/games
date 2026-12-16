import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim,neutralInput} from '../js/sim.js';
import {WTYPES,QUESTS,moveIdOf,DMG_SCALE,plusAtk} from '../js/data.js';
import {HostSession} from '../js/net/host.js';
import {envelope} from '../js/net/protocol.js';
const save=(weapon,tier=1)=>({weapon,w:{gs:tier,db:tier,bow:tier,hm:tier,ln:tier},armor:1});
function solo(w){const s=new Sim(QUESTS[0],save(w),123);s.m.think=1000;return s;}
function step(s,input={}){s.stop=s.slow=0;s.step({[s.p.id]:{...neutralInput(),...input}});return s.drainEvents();}
function host(w,tier=1){const packets=[],h=new HostSession({quest:QUESTS[0],roster:{a:{save:save(w,tier)},b:{save:save('gs')}},hunt:'repair',host:'b',seed:123,transport:{sendState(){},sendEvent:p=>packets.push(p)}});let seq=0;h.sim.m.think=1000;h.sim.p.x=h.sim.m.x;h.sim.p.z=h.sim.m.z;const at=t=>{while(h.sim.tick<t)h.tick();};const send=(type,payload)=>h.receive('a',envelope(type,'repair',++seq,{...payload,...(type==='hit'?{seq}: {})}));const action=(id,t,state='atk')=>{at(t);return send('hunterAction',{id:'a',startTick:t,state,moveId:id});};const hit=(id,start,t,raw,extra={})=>{at(t);return send('hit',{moveId:id,actionTick:start,hostTick:t,part:'head',raw,...extra});};return {h,s:h.sim,packets,at,send,action,hit};}
test('native 60Hz early A/B share one successor, GS idle grace preserves AA branch',()=>{for(const w of ['gs','hm','db','ln']){const s=solo(w);step(s,{light:true});for(let i=2;i<=6;i++)step(s);step(s,{heavy:true,heavyHeld:true});step(s,{heavyHeld:false,heavyHoldMs:16});const nodes=[];for(let i=0;i<90;i++)for(const e of step(s))if(e.type==='comboStage')nodes.push(e.branch);assert.ok(nodes.includes('quick'),w+' early B lost');}const s=solo('gs');step(s,{light:true});step(s,{light:true});while(s.p.combo!==1)step(s);while(s.p.state!=='idle')step(s);step(s,{heavy:true,heavyHeld:false,heavyHoldMs:16});assert.equal(s.p.combo,4);});
test('pending rollshot cannot contaminate native perfect counter or subsequent normal',()=>{const s=solo('bow');step(s,{light:true});while(!s.canLink())step(s);step(s,{dodge:true});assert.ok(s.p.rollShot);s.perfectDodge(s.m.x,s.m.z);step(s,{light:true});assert.equal(s.p.state,'atk');assert.equal(moveIdOf(s.p),'heavy');assert.equal(s.p.rollShot,undefined);while(!s.arrows.some(a=>a.counter))step(s);const arrow=s.arrows.find(a=>a.counter);assert.equal(arrow.finisher,false);assert.equal(arrow.raw,plusAtk(1)*2*DMG_SCALE);});
test('real HostSession forwards spin identity without KO element or part buildup and cancels on roll',()=>{const f=host('hm');f.s.p.elem='fire';assert.ok(f.action('spin',1,'charge'));const hp=f.s.m.hp;assert.ok(f.hit('spin',1,103,5.85));assert.ok(f.s.m.hp<hp);assert.equal(f.s.m.ko||0,0);assert.equal(f.s.p.eb?.fire||0,0);assert.equal(f.s.m.brk.head,0);assert.ok(f.action('light:0',120,'roll'));assert.equal(f.hit('spin',1,124,5.85),false);});
test('real host shells consume at reliable launch even if every projectile misses and snapshot agrees',()=>{const f=host('ln');let id=1;for(const [a,b]of [[100,120],[148,168]]){assert.ok(f.action('light:0',a));assert.ok(f.action('light:3',b));f.at(b+13);assert.ok(f.send('launch',{id:'a',moveId:'light:3',actionTick:b,launchTick:b+13,projectileId:id++}));}assert.equal(f.s.p.shellAmmo,0);assert.equal(f.s.snapshot().players[0].shellAmmo,0);assert.ok(f.action('light:0',196));assert.equal(f.action('light:3',216),false);assert.ok(f.action('light:7',216));f.at(312);assert.equal(f.s.p.shellAmmo,0);f.at(313);assert.equal(f.s.p.shellAmmo,1);});
test('normal A contact then lawful shell launch/hit compare approved action start ticks',()=>{const f=host('ln');assert.ok(f.action('light:0',100));assert.ok(f.hit('light:0',100,110,15.6));assert.ok(f.action('light:3',120));f.at(133);assert.ok(f.send('launch',{id:'a',moveId:'light:3',actionTick:120,launchTick:133,projectileId:7}));assert.ok(f.hit('light:3',120,134,25.5,{projectileId:7}));assert.equal(f.s.p.shellAmmo,1);});
test('rollshot authority enforces predecessor 70 percent window, stage MV, cost and one arrow',()=>{const f=host('bow');assert.ok(f.action('light:0',100));assert.equal(f.action('rollshot',113,'roll'),false);assert.ok(f.action('rollshot',121,'roll'));f.at(131);assert.ok(f.send('launch',{id:'a',moveId:'rollshot',actionTick:121,launchTick:131,projectileId:9}));assert.equal(f.hit('rollshot',121,132,31.5,{projectileId:9}),false);assert.ok(f.hit('rollshot',121,132,16.5,{projectileId:9}));assert.equal(f.hit('rollshot',121,133,16.5,{projectileId:9}),false);assert.equal(f.s.p.st,80);});
import {GuestSession} from '../js/net/guest.js';
import {encodeHunter} from '../js/net/protocol.js';
function pair(w,tier=1){
 const incoming=[],outgoing=[],results=[];
 const h=new HostSession({quest:QUESTS[0],roster:{a:{save:save(w,tier)},b:{save:save('gs')}},hunt:'pair',host:'b',seed:123,transport:{sendState:p=>outgoing.push(p),sendEvent:p=>outgoing.push(p)}});
 const g=new GuestSession({quest:QUESTS[0],save:save(w,tier),hunt:'pair',host:'b',uid:'a',seed:123,transport:{sendState:p=>incoming.push(p),sendEvent:p=>incoming.push(p)}});
 h.initial();for(const p of outgoing.splice(0))g.receive('b',p,0);
 for(const s of [h.sim,g.sim]){s.m.state='flinch';s.m.dur=10000;s.m.think=10000;}
 let now=0;
 return {h,g,results,tick(input={}){h.tick();now+=1000/60;for(const p of outgoing.splice(0))g.receive('b',p,now);g.tick({...neutralInput(),...input},now);for(const p of incoming.splice(0))results.push({p,ok:h.receive('a',p,now)});return results;}};
}
test('native GuestSession fractional playback identities reliably deliver missed lance launches to host',()=>{
 const f=pair('ln');f.tick({light:true});f.tick({heavy:true,heavyHeld:true});
 for(let i=0;i<90;i++)f.tick();
 const launches=f.results.filter(x=>x.p.type==='launch');
 assert.equal(launches.length,1);assert.equal(launches[0].ok,true,JSON.stringify(launches));assert.equal(f.h.sim.p.shellAmmo,1);
 assert.equal(Number.isSafeInteger(launches[0].p.payload.actionTick),true);
});
test('stale volatile hunter states cannot revoke a newer reliable hammer charge',()=>{
 const f=host('hm');assert.ok(f.action('spin',10,'charge'));
 const p={...f.s.p,state:'idle',t:0};assert.ok(f.h.receive('a',encodeHunter(p,9,100,'repair')));
 p.state='charge';p.t=2/60;f.at(12);assert.ok(f.h.receive('a',encodeHunter(p,12,101,'repair')));
 assert.ok(f.hit('spin',10,112,5.85));
});
test('lifecycle clears a pending rollshot without deleting its already launched arrow',()=>{
 const s=solo('bow');step(s,{light:true});while(!s.canLink())step(s);step(s,{dodge:true});while(!s.p.rollShot.done)step(s);const arrow=s.arrows.find(a=>a.raw===16.5);assert.ok(arrow);s.clearInputs();assert.equal(s.p.rollShot,undefined);assert.ok(s.arrows.includes(arrow));
});
test('simulated A successor retains legacy scalar replay parity while B shares the same single slot',()=>{
 const a=solo('gs'),b=new Sim(QUESTS[0],save('gs'),123,{role:'owner',localId:'p1',viewTick:0});b.p.id='p1';
 step(a,{light:true});step(b,{light:true});step(a,{light:true});step(b,{light:true});assert.equal(a.p.comboNext,b.p.comboNext);
});
for(const contacts of [false,true])test('native owner transport hammer four-contact budget and full finale, contacts='+contacts,()=>{
 const f=pair('hm');
 if(contacts)for(const s of [f.g.sim,f.h.sim]){s.p.x=0;s.p.z=7;s.p.yaw=0;s.p.lock=true;s.p.elem='fire';}
 const hp=f.h.sim.m.hp;f.tick({heavy:true,heavyHeld:true});for(let i=0;i<215;i++)f.tick({heavyHeld:true});
 const spins=f.results.filter(x=>x.p.type==='hit'&&x.p.payload.moveId==='spin');
 assert.equal(spins.length,contacts?4:0);assert.ok(spins.every(x=>x.ok),JSON.stringify(spins));
 assert.equal(f.h.sim.m.ko||0,0);assert.equal(f.h.sim.m.brk.head,0);assert.equal(f.h.sim.p.eb?.fire||0,0);
 assert.equal(f.h.sim.m.hp<hp,contacts);
 const spent=spins.reduce((sum,x)=>sum+x.p.payload.raw/30,0);assert.ok(spent<=1);
 f.tick({heavyHeld:false});assert.equal(f.g.sim.p.combo,-2);assert.ok(Math.abs(f.g.sim.p.mv-(5-spent))<1e-9);
 for(let i=0;i<80;i++)f.tick();
 const bats=f.results.filter(x=>x.p.type==='hit'&&x.p.payload.moveId==='bat');
 if(contacts){assert.equal(bats.length,1);assert.ok(bats[0].ok,JSON.stringify(bats));assert.ok(Math.abs(bats[0].p.payload.raw/30+spent-5)<1e-9);}
});
for(let stage=0;stage<3;stage++)test('native owner bow rollshot exact stage MV and independent movement/aim stage '+stage,()=>{
 const f=pair('bow');f.tick({light:true});
 for(let n=0;n<stage;n++){while(!f.g.sim.canLink())f.tick();f.tick({light:true});}
 while(!f.g.sim.canLink())f.tick();f.tick({dodge:true,moveX:127,aimYaw:.25});
 assert.equal(f.g.sim.p.state,'roll');assert.notEqual(f.g.sim.p.yaw,f.g.sim.p.rollShot.yaw);
 for(let n=0;n<11;n++)f.tick();const a=f.g.sim.arrows.find(a=>a.moveId==='rollshot');assert.ok(a);assert.equal(a.raw,[16.5,21,31.5][stage]);assert.equal(a.finisher,stage===2);
 const roll=f.results.find(x=>x.p.type==='hunterAction'&&x.p.payload.moveId==='rollshot');const launch=f.results.find(x=>x.p.type==='launch');assert.ok(roll?.ok,JSON.stringify(roll));assert.ok(launch?.ok,JSON.stringify(launch));
});
for(const tier of [1,4,7])test('host launch ledger capacity, recharge boundary, restore and hard-resync tier '+tier,()=>{
 const f=host('ln',tier),cap=2+(tier-1)/3;let first=0;
 for(let i=0;i<cap;i++){const a=100+i*48,b=a+20;assert.ok(f.action('light:0',a));assert.ok(f.action('light:3',b));f.at(b+12);const e={id:'a',moveId:'light:3',actionTick:b,launchTick:b+12,projectileId:i+1};assert.ok(f.send('launch',e));if(!i)first=b+12;assert.equal(f.send('launch',e),false);assert.equal(f.s.p.shellAmmo,cap-i-1);}
 const reload=f.s.p.shellReloadAt;const snap=f.s.snapshot(),copy=solo('ln');copy.restore(snap);assert.equal(copy.p.shellAmmo,0);assert.equal(copy.p.shellReloadAt-copy.clock,reload-f.s.clock);
 assert.ok(f.send('hardResync',{nonce:'repair-hard',epoch:1}));const full=f.packets.findLast(p=>p.type==='full');assert.equal(full.payload.snapshot.players[0].shellAmmo,0);assert.equal(full.payload.snapshot.players[0].shellReloadAt,reload);
 f.at(first+179);assert.equal(f.s.players[0].shellAmmo,0);f.at(first+180);assert.equal(f.s.players[0].shellAmmo,1);f.at(first+360);assert.equal(f.s.players[0].shellAmmo,2);
});
for(let count=1;count<=3;count++)for(const contact of [false,true])test('host actual normal '+count+' to shell and back to A, predecessor contacts='+contact,()=>{
 const f=host('ln');let t=100;
 for(let n=0;n<count;n++){assert.ok(f.action('light:'+n,t));const m=WTYPES.ln.light[n];if(contact)assert.ok(f.hit('light:'+n,t,t+Math.ceil(m.h0*60),30*m.mv));t+=Math.ceil(m.dur*.7*60);}
 const id='light:'+(count+2);assert.ok(f.action(id,t));f.at(t+12);assert.ok(f.send('launch',{id:'a',moveId:id,actionTick:t,launchTick:t+12,projectileId:44}));assert.ok(f.hit(id,t,t+13,30*WTYPES.ln.combo.moves[count+2].mv,{projectileId:44}));
 assert.equal(f.hit(id,t,t+14,1,{projectileId:44}),false);const next=t+Math.ceil(WTYPES.ln.combo.moves[count+2].dur*.7*60);assert.ok(f.action('light:0',next));
});
test('shell launch rejects forged timing, action, sender, replay and unlaunched hit without spending',()=>{
 const f=host('ln');assert.ok(f.action('light:0',100));assert.ok(f.action('light:3',120));const e={id:'a',moveId:'light:3',actionTick:120,launchTick:132,projectileId:1};f.at(132);
 for(const patch of [{id:'b'},{actionTick:119},{launchTick:131},{launchTick:133},{projectileId:NaN},{moveId:'light:5'}])assert.equal(f.send('launch',{...e,...patch}),false);
 assert.equal(f.hit('light:3',120,132,25.5,{projectileId:1}),false);assert.equal(f.s.p.shellAmmo,2);assert.ok(f.send('launch',e));assert.equal(f.s.p.shellAmmo,1);assert.ok(f.hit('light:3',120,133,25.5,{projectileId:1}));assert.equal(f.s.p.shellAmmo,1);
});
for(const state of ['roll','hit','down','stun','dead','idle'])test('hammer spin charge identity ends on '+state,()=>{
 const f=host('hm');assert.ok(f.action('spin',1,'charge'));assert.ok(f.hit('spin',1,103,5.85));assert.ok(f.action('light:0',110,state));assert.equal(f.hit('spin',1,125,5.85),false);
});
test('old charge spin cannot reuse a new charge budget, finish is one action identity',()=>{
 const f=host('hm');assert.ok(f.action('spin',1,'charge'));assert.ok(f.hit('spin',1,103,5.85));assert.ok(f.action('spin',110,'charge'));assert.equal(f.hit('spin',1,124,5.85),false);assert.ok(f.hit('spin',110,212,5.85));assert.ok(f.action('bat',285));assert.equal(f.hit('spin',110,290,5.85),false);assert.equal(f.hit('bat',285,310,150),false);assert.ok(f.hit('bat',285,310,144.15));assert.equal(f.hit('bat',285,311,1),false);
});
test('native input queue keeps first edge only, original admission deadline and held GS charge',()=>{
 for(const [age,expected]of [[259,true],[260,false]]){const s=solo('hm');step(s,{light:true});step(s,{heavy:true,heavyHeld:false,edgeAgeMs:{heavy:age}});let branches=0;for(let i=0;i<100;i++)branches+=step(s).filter(e=>e.type==='comboStage').length;assert.equal(branches,expected?1:0);}
 const s=solo('hm');step(s,{light:true});step(s,{light:true,heavy:true});for(let i=0;i<10;i++)step(s,{heavy:true});while(s.p.combo===0)step(s);assert.equal(s.p.combo,1);while(s.p.state!=='idle')step(s);assert.equal(s.p.combo,1);
 const gs=solo('gs');step(gs,{light:true});step(gs,{heavy:true,heavyHeld:true});for(let i=0;i<60;i++)step(gs,{heavyHeld:true});assert.equal(gs.p.state,'charge');
});
test('approved melee identity still enforces its real contact window',()=>{
 const f=host('gs');assert.ok(f.action('light:0',100));const hp=f.s.m.hp;assert.equal(f.hit('light:0',100,101,28.5),false);assert.equal(f.s.m.hp,hp);assert.ok(f.hit('light:0',100,120,28.5));
});
for(const state of ['roll','hit','charge','idle'])test('rollshot cannot resurrect interrupted predecessor '+state,()=>{
 const f=host('bow');assert.ok(f.action('light:0',100));assert.ok(f.action('light:0',110,state));assert.equal(f.action('rollshot',121,'roll'),false);
});
test('rollshot authority rejects low stamina, late idle grace and cooldown replay',()=>{
 let f=host('bow');assert.ok(f.action('light:0',100));f.s.p.st=19;assert.equal(f.action('rollshot',121,'roll'),false);
 f=host('bow');assert.ok(f.action('light:0',100));assert.equal(f.action('rollshot',141,'roll'),false);
 f=host('bow');assert.ok(f.action('light:0',100));assert.ok(f.action('rollshot',121,'roll'));assert.equal(f.action('rollshot',122,'roll'),false);
});
for(const w of ['gs','db','hm','ln'])for(let count=1;count<=3;count++)test('native '+w+' '+count+' normals then B preserve HP, stage, all contacts and host authority',()=>{
 const f=pair(w);for(const s of [f.g.sim,f.h.sim]){s.p.x=0;s.p.z=7;s.p.yaw=0;s.p.lock=true;}
 f.tick({light:true});for(let n=1;n<count;n++){while(!f.g.sim.canLink())f.tick();f.tick({light:true});}
 while(!f.g.sim.canLink())f.tick();const hp=f.h.sim.m.hp;f.tick({heavy:true,heavyHeld:false,heavyHoldMs:16});
 assert.equal(f.g.sim.p.combo,count+2);assert.equal(f.g.sim.p.comboStage,count===3?4:count+1);
 for(let i=0;i<110;i++)f.tick();
 const claims=f.results.filter(x=>x.p.type==='hit'&&x.p.payload.moveId==='light:'+(count+2));
 assert.equal(claims.length,WTYPES[w].combo.moves[count+2].multi||1,w+' actual contacts');assert.ok(claims.every(x=>x.ok),JSON.stringify({claims,reasons:f.h.claims.reasons}));assert.ok(f.h.sim.m.hp<hp);
 if(count===3&&w==='db')assert.equal(f.results.filter(x=>x.p.type==='hit'&&x.p.payload.moveId==='light:2').length,3);
});
test('two missed launches admit reverse hit arrivals once, never refill by hit or duplicate',()=>{
 const f=host('ln');for(const [a,b,id]of [[100,120,1],[148,168,2]]){assert.ok(f.action('light:0',a));assert.ok(f.action('light:3',b));f.at(b+12);assert.ok(f.send('launch',{id:'a',moveId:'light:3',actionTick:b,launchTick:b+12,projectileId:id}));}
 assert.ok(f.hit('light:3',168,181,25.5,{projectileId:2}));assert.ok(f.hit('light:3',120,170,25.5,{projectileId:1}));assert.equal(f.s.p.shellAmmo,0);assert.equal(f.hit('light:3',120,170,25.5,{projectileId:1}),false);assert.equal(f.s.p.shellAmmo,0);
});
test('nonce-fenced actual GuestSession hard restore keeps exact shell recharge remaining',()=>{
 const f=pair('ln');f.tick({light:true});f.tick({heavy:true});for(let i=0;i<60;i++)f.tick();assert.equal(f.h.sim.p.shellAmmo,1);const g=f.g,h=f.h,s=h.sim;
 g.recovery={phase:'hard',nonce:'repair-exact',started:0};g.epoch=1;
 const packet=envelope('full','pair',10000,{hard:true,to:'a',nonce:'repair-exact',epoch:1,hostTick:s.tick,eventFloor:10000,snapshot:s.snapshot(),cartSeq:{}});
 assert.ok(g.receive('b',packet,1200));assert.equal(g.sim.p.shellAmmo,1);assert.equal(g.sim.p.shellReloadAt-g.sim.clock,s.players[0].shellReloadAt-s.clock);assert.equal(g.sim.p.rollShot,undefined);
});
for(const w of ['gs','db','hm','ln'])test('native '+w+' B branch actual HP grows across all three normal counts',()=>{
 const damage=[];
 for(let count=1;count<=3;count++){const f=pair(w);for(const s of [f.g.sim,f.h.sim]){s.p.x=0;s.p.z=7;s.p.yaw=0;s.p.lock=true;}f.tick({light:true});for(let n=1;n<count;n++){while(!f.g.sim.canLink())f.tick();f.tick({light:true});}while(!f.g.sim.canLink())f.tick();const hp=f.h.sim.m.hp;f.tick({heavy:true,heavyHeld:false,heavyHoldMs:16});for(let n=0;n<100;n++)f.tick();damage.push(hp-f.h.sim.m.hp);}
 assert.ok(damage[0]<damage[1]&&damage[1]<damage[2],w+':'+damage);
});
test('backdated charge cannot cross a later interruption watermark',()=>{
 const f=host('hm');assert.ok(f.action('spin',100,'charge'));assert.ok(f.action('light:0',120,'roll'));f.at(130);assert.equal(f.send('hunterAction',{id:'a',startTick:110,state:'charge',moveId:'spin'}),false);
});
test('new empty-lance branch requires an approved empty-magazine action, not a legacy melee chain',()=>{
 const f=host('ln');assert.ok(f.action('light:0',100));assert.ok(f.hit('light:0',100,110,15.6));const hp=f.s.m.hp;assert.equal(f.hit('light:7',120,136,25.5),false);assert.equal(f.s.m.hp,hp);
});
test('hammer host release knockdown strength follows validated same-charge damage, not wall-clock upper cap',()=>{
 const f=host('hm');assert.ok(f.action('spin',1,'charge'));assert.ok(f.action('bat',180));assert.ok(f.hit('bat',180,204,30*3.9));assert.notEqual(f.s.m.state,'topple');
});
