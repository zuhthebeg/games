import test from 'node:test';
import assert from 'node:assert/strict';
import {MONSTERS,QUESTS,rollLoot,UPG} from '../js/data.js';
import {Sim} from '../js/sim.js';
import {VERSION,compatible} from '../js/net/protocol.js';
const save={weapon:'gs',w:{gs:1,db:1,bow:1},armor:1};
test('Mixamo main bodies have no invisible tails and break head/arms like Warrok',()=>{
 const brk={boar:{head:230,arms:190,legs:260},frost:{head:340,arms:300,legs:380},ember:{head:480,arms:420,legs:520}};
 for(const [id,actor,hp] of [['boar','Maw',1800],['frost','Mutant',3200],['ember','Pumpkinhulk',5000]]){
 const d=MONSTERS[id],s=new Sim({id:'anatomy',mon:id},save,1);
 assert.equal(d.actor,actor);assert.equal(d.hp,hp);assert.equal(d.biped,true);assert.equal(d.dims.tailLen,0);
 assert.ok(s.mParts().some(p=>p.n==='arms'));assert.ok(!s.mParts().some(p=>p.n==='tail'));assert.deepEqual(d.brk,brk[id]);
 assert.deepEqual(s.m.broke,{head:false,arms:false});assert.equal('tail' in s.m.brk,false);
 s.hitMonster('head',100,0,0,1);assert.ok(!s.drainEvents().some(e=>e.type==='break'));
 let broke=false;for(let i=0;i<40&&!broke;i++){s.m.state='idle';s.hitMonster('head',100,0,0,1);broke=s.drainEvents().some(e=>e.type==='break'&&e.part==='head');}
 assert.ok(broke);assert.equal(s.m.broke.head,true);assert.equal(s.m.broke.arms,false);
 let toppled=false;for(let i=0;i<40&&!toppled;i++){s.m.state='idle';s.hitMonster('legs',100,0,0,1);toppled=s.m.state==='topple';}
 assert.ok(toppled);
 }
 assert.deepEqual(QUESTS.map(q=>q.id),['q9','q13','q23','q10','q14','q11','q12','q1','q2','q3','q7','q27','q15','q16','q17','q18','q19','q20','q21','q22','q24','q25','q26','q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44','q45','q46','q47','q48','q49','q50','q51','q52','q53','q54','q55','q56','q57','q58','q59','q60','q61','q62','q63','q64','q65','q66','q67','q68','q69','q70','q71','q72','q73','q74']);
});
test('legacy forge tail/horn costs stay reachable; the changed ones carry heart crystals',()=>{
 // Material audit (2026-12-13): the changed ones drop their own m/u/h parts, a fang in place
 // of the tail they do not have, and a weapon blade when their arms break.
 for(const mon of ['boar','frost','ember']){
 const q=QUESTS.find(q=>q.mon===mon),a=rollLoot(q,{},()=>.1),b=rollLoot(q,{head:true,arms:true},()=>.1);
 const p={boar:'m',frost:'u',ember:'h'}[mon];assert.equal(a[p+'_horn'],1);assert.equal(a[p+'_tail'],undefined);assert.equal(a[p+'_gem'],1);
 assert.equal(Object.values(a).reduce((a,b)=>a+b,0),7);
 assert.equal(b[p+'_horn'],2);assert.equal(b[p+'_blade'],1);assert.equal(b[p+'_fang'],a[p+'_fang']);assert.equal(b[p+'_claw'],undefined);
 assert.equal(Object.values(b).reduce((a,b)=>a+b,0),9);
 }
 const w=rollLoot(QUESTS.find(q=>q.mon==='warrok'),{head:true,arms:true},()=>.1);assert.equal(w.w_claw,1);assert.equal(w.w_gem,1);
 assert.equal(UPG[2].a.b_tail,1);
});
test('changed biped contact contract rejects previous wire v3',()=>{assert.equal(VERSION, 159);assert.equal(compatible({v:3}),false);});

test('every story quest: seeded determinism, rising HP/reward budgets and save contracts',()=>{
 const budget=[[1800,400,20],[2300,650,30],[2550,770,35],[2850,900,40],[3500,1250,50],[4200,1600,60],[5800,2600,90],[7600,3600,110],[8100,4600,130],[8650,5600,150],[11550,7000,200],[12000,7600,215],[12500,8000,230],[14000,9000,260],[16000,10000,300],[17500,11000,330],[19000,12000,360],[20500,13000,390],[22000,14000,420],[24000,15500,460],[25600,16800,490],[25700,17100,505],[32000,19200,570],[32100,19400,580],[32200,19600,590],[32300,19800,600],[32400,20000,610],[32500,20200,620],[32600,20400,630],[32700,20600,640],[32800,20800,650],[32900,21000,660],[33000,21200,670],[33100,21400,680],[33200,21600,690],[33300,21800,700],[33400,22000,710],[33500,22200,720],[33600,22400,730],[33650,22600,740],[33700,22800,750],[33750,23000,760],[33800,23200,770],[33850,23400,780],[33900,23600,790],[33950,23800,800],[33960,24000,810],[33970,24200,820],[33980,24400,830],[33990,24600,840],[34000,24800,850],[34001,25000,860],[34002,25200,870],[34003,25400,880],[34004,25600,890],[34005,25800,900],[34006,26000,910],[34007,26200,920],[34008,26400,930],[34009,26600,940],[34010,26800,950],[34011,27000,960],[34012,27200,970],[34013,27300,975],[34014,27400,980],[34015,27500,985],[34016,27600,990],[34017,27800,995],[34018,28000,1000],[34019,28200,1005]];
 for(const [i,q]of QUESTS.entries())for(const weapon of ['gs','db','bow']){
 const gear={...save,weapon},bytes=JSON.stringify(gear),a=new Sim(q,gear,33129),b=new Sim(q,gear,33129);
 assert.deepEqual([a.m.maxHp,q.shards,q.gold],budget[i]);
 for(let k=0;k<360;k++){const input={p1:{moveZ:k<120?127:0,light:k%45===0,heavy:k%180===0,heavyHeld:k%180<60,dodge:k%120===90}};a.step(input);b.step(input);assert.deepEqual(a.drainEvents(),b.drainEvents());}
 assert.deepEqual(a.snapshot(),b.snapshot());assert.equal(JSON.stringify(gear),bytes);if(i<7)assert.equal(a.m.broke.head,false);
 }
});
test('actual world/guest reject previous v3 and normal plan rejects practice entry',async()=>{
 const {HostSession}=await import('../js/net/host.js'),{GuestSession}=await import('../js/net/guest.js'),{envelope}=await import('../js/net/protocol.js');
 const transport={sendState(){},sendEvent(){}},h=new HostSession({quest:QUESTS[0],roster:{a:{save},b:{save}},hunt:'h',host:'a',transport}),g=new GuestSession({quest:QUESTS[0],save,hunt:'h',host:'a',uid:'b',transport});
 assert.equal(h.receive('b',{...envelope('resync','h',1,{}),v:3}),false);assert.equal(g.receive('a',{...envelope('world','h',1,{}),v:3},0),false);
});
