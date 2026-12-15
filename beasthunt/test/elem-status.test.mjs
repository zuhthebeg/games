// Element status (2026-12-14): element hits build up on the monster and go off past a
// threshold; rank sets the grade (low/high/top) and top grade adds the sky strikes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {QUESTS,ATK,ELEM_FX,ELEM_EFFECT,elemGrade,elemEffect,elemGain} from '../js/data.js';
import {Sim} from '../js/sim.js';

const Q=QUESTS.find(q=>q.id==='q11');
function hunt(elem,rank,seed=5,network=null){
 const we=rank===1?'iron1':elem+rank,save={weapon:'gs',w:{gs:rank,db:1,bow:1,hm:1,ln:1},armor:1,we:{gs:we}};
 const s=new Sim(Q,save,seed,network);s.events=[];return s;
}
// Hit until the first proc; returns the proc event and the hit count.
// With grade, keep hitting until a proc of that grade (top grade is a roll since 2026-12-15).
function untilProc(s,max=200,grade=null){
 for(let i=0;i<max;i++){
  if(grade!=null&&s.m.hp<s.m.maxHp*.5)s.m.hp=s.m.maxHp;
  s.hitMonster('body',60,s.m.x,s.m.z,1);const e=s.events.find(e=>e.type==='proc'&&(grade==null||e.grade===grade));if(e)return {e,i};if(s.m.state==='dead')break;
  if(grade!=null&&s.events.some(e=>e.type==='proc')){s.events=[];s.m.et={};}
 }
 return {e:null};
}
const steps=(s,sec)=>{for(let i=0;i<Math.round(sec*60);i++)s.step({});};

test('grades follow the rank, and every element has three grades',()=>{
 assert.deepEqual([1,5,6,10,11,ATK.length].map(elemGrade),[1,1,2,2,3,3]);
 for(const e of ['thunder','poison','fire','ice','crystal']){assert.equal(ELEM_EFFECT[e].length,3,e);assert.ok(elemEffect(e,12));}
 assert.equal(elemEffect('raw',5),null);assert.equal(elemEffect('none',1),null);
});

test('an element weapon builds up to a proc; raw and iron never do',()=>{
 for(const [e,r] of [['raw',4],['iron',1]]){const s=hunt(e,r);assert.equal(untilProc(s,60).e,null,e);assert.equal(s.m.eb,undefined);}
 const s=hunt('poison',4),{e}=untilProc(s);assert.ok(e,'poison proc');assert.equal(e.elem,'poison');assert.equal(e.grade,1);
 assert.ok(s.m.et.poison>Math.round(s.m.maxHp*ELEM_FX.thr),'threshold grows');
});

test('weakness builds faster: a monster weak to the element procs sooner',()=>{
 const mon=Q.mon,weak=Object.entries({poison:elemGain(mon,'poison'),ice:elemGain(mon,'ice'),fire:elemGain(mon,'fire'),thunder:elemGain(mon,'thunder'),crystal:elemGain(mon,'crystal')}).sort((a,b)=>b[1]-a[1]);
 const fast=untilProc(hunt(weak[0][0],4)).i,slow=untilProc(hunt(weak.at(-1)[0],4)).i;
 if(weak[0][1]>weak.at(-1)[1])assert.ok(fast<slow,JSON.stringify({weak,fast,slow}));
});

test('thunder paralyzes; top grade drops a bolt that hits after a moment',()=>{
 const s=hunt('thunder',12),{e}=untilProc(s);assert.equal(e.grade,3);assert.equal(s.m.hold,'para');assert.equal(s.m.state,'flinch');
 assert.ok(s.m.dur>=3);assert.ok(s.m.pend?.length===1);const hp=s.m.hp;steps(s,.5);assert.ok(s.m.hp<hp-s.m.maxHp*.03,'bolt damage');assert.equal(s.m.pend,undefined);
 steps(s,3.5);assert.notEqual(s.m.state,'flinch');assert.equal(s.m.hold,undefined);
});

test('poison deals damage over time and ends',()=>{
 const s=hunt('poison',8),{e}=untilProc(s);assert.equal(e.grade,2);const hp=s.m.hp;
 s.events=[];steps(s,3.05);const ticks=s.events.filter(e=>e.type==='hit'&&e.cls==='proc el-poison');assert.ok(ticks.length>=2,ticks.length);assert.ok(s.m.hp<hp);
 steps(s,15);assert.equal(s.m.psn,undefined);
});

test('fire blasts; top grade calls a meteor',()=>{
 const s=hunt('fire',11),{e}=untilProc(s,2000,3);assert.equal(e.grade,3);const hp0=s.m.hp+1;assert.ok(e.delay>0);
 const hp=s.m.hp;steps(s,.8);assert.ok(hp-s.m.hp>=Math.round(s.m.maxHp*.07)-1,'meteor');assert.ok(hp0>hp);
});

test('ice slows; top grade freezes in place',()=>{
 const s=hunt('ice',6),{e}=untilProc(s);assert.equal(e.grade,2);assert.ok(s.m.slw.f<1);assert.equal(s.m.hold,undefined);
 const t=hunt('ice',13);assert.ok(untilProc(t,2000,3).e);assert.equal(t.m.hold,'freeze');assert.equal(t.m.state,'flinch');const x=t.m.x,z=t.m.z;steps(t,2);assert.equal(t.m.x,x);assert.equal(t.m.z,z);
});

test('crystal makes parts break easier; top grade spikes fill the break meters',()=>{
 const s=hunt('crystal',5);untilProc(s);assert.ok(s.m.cry.f>1);
 const t=hunt('crystal',12);assert.ok(untilProc(t,2000,3).e);const before=t.m.brk.head;steps(t,.4);assert.ok(t.m.brk.head>before||t.m.broke.head);
});

test('procs are deterministic and survive a snapshot',()=>{
 const a=hunt('fire',12,9),b=hunt('fire',12,9);untilProc(a);untilProc(b);const snap=a.snapshot();
 steps(a,1);const c=hunt('fire',12,9);c.restore(snap);steps(c,1);steps(b,1);assert.equal(a.m.hp,b.m.hp);assert.equal(a.m.hp,c.m.hp);
});

test('co-op: the host builds the guest hunter\'s element; the guest\'s own sim does not',()=>{
 const host=new Sim(Q,{weapon:'gs',w:{gs:1,db:1,bow:1,hm:1,ln:1},armor:1},3,{role:'world',partySize:2});host.players[0].id='a';
 host.addPlayer('b',{weapon:'gs',w:{gs:12,db:1,bow:1,hm:1,ln:1},armor:1,we:{gs:'thunder12'}});host.activeId='b';host.events=[];
 const {e}=untilProc(host);assert.ok(e);assert.equal(e.playerId,'b');
 const guest=new Sim(Q,{weapon:'gs',w:{gs:12,db:1,bow:1,hm:1,ln:1},armor:1,we:{gs:'thunder12'}},3,{role:'owner',localId:'p1'});guest.events=[];
 for(let i=0;i<60;i++)guest.hitMonster('body',60,0,0,1);assert.equal(guest.m.eb,undefined);
});

test('co-op wire: the host sends procs as events and the guest shows them',async()=>{
 const {GuestSession}=await import('../js/net/guest.js'),{HostSession}=await import('../js/net/host.js');
 const sa={weapon:'gs',w:{gs:1,db:1,bow:1,hm:1,ln:1},armor:1},sb={weapon:'gs',w:{gs:12,db:1,bow:1,hm:1,ln:1},armor:1,we:{gs:'fire12'}},out=[];
 const h=new HostSession({quest:Q,roster:{a:{save:sa},b:{save:sb}},hunt:'h',host:'a',transport:{sendState:p=>out.push(p),sendEvent:p=>out.push(p)}});
 const g=new GuestSession({quest:Q,save:sb,hunt:'h',host:'a',uid:'b',transport:{sendState(){},sendEvent(){}}});
 h.initial();assert.equal(g.receive('a',out.shift(),0),true);
 const s=h.sim;s.activeId='b';s.events=[];untilProc(s);h.flush();
 const pk=out.find(p=>p.type==='proc');assert.ok(pk,'proc event sent');assert.equal(pk.payload.elem,'fire');assert.ok(pk.payload.grade>=2);
 assert.equal(g.receive('a',pk,10),true);assert.equal(g.pending.at(-1).type,'proc');
 assert.equal(g.receive('a',{...pk,seq:pk.seq+1,payload:{...pk.payload,elem:'raw'}},10),false,'bad element rejected');
});

test('big top-grade effects are a rare roll, more likely with plus but never most of the time',()=>{
 const rate=(plus)=>{const s=hunt('fire',15,11);if(plus)s.p.plus=plus;let n=0,big=0;
  for(let i=0;i<4000&&n<300;i++){if(s.m.hp<s.m.maxHp*.5)s.m.hp=s.m.maxHp;s.hitMonster('body',60,s.m.x,s.m.z,1);for(const e of s.events)if(e.type==='proc'){n++;if(e.grade===3)big++;}if(s.events.length){s.events=[];s.m.et={};}}
  return big/n;};
 const a=rate(0),b=rate(10);assert.ok(a>.05&&a<.3,'base '+a);assert.ok(b>a&&b<.5,'+10 '+b);
});
