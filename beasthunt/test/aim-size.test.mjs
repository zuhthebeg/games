import test from 'node:test';import assert from 'node:assert/strict';
import {Sim,SWING_BAND,ARROW} from '../js/sim.js';
import {QUESTS,WTYPES,SIZE,rollSize,sizeRules,sizeClass} from '../js/data.js';
import {VERSION} from '../js/net/protocol.js';
const save=weapon=>({weapon,w:{gs:1,db:1,bow:1,hm:1,ln:1},armor:1});
const quest=id=>QUESTS.find(q=>q.id===id);
// A hunter facing the monster, standing just outside its nearest part.
function facing(s,turn=0){const m=s.m,p=s.p,R=s.def.dims.bw*s.def.scale+2.6;p.x=m.x+Math.sin(m.yaw)*R;p.z=m.z+Math.cos(m.yaw)*R;p.yaw=Math.atan2(m.x-p.x,m.z-p.z)+turn;return p;}

test('a swing only reaches parts whose height band overlaps its own band',()=>{
 const s=new Sim(quest('q3'),save('db'),3);facing(s);const head=s.partBand('head'),legs=s.partBand('legs');
 assert.ok(head[0]>SWING_BAND.h[1],'a tall head sits above a horizontal slash');
 assert.ok(legs[0]<SWING_BAND.h[1],'legs sit inside a horizontal slash');
 s.mParts=()=>[{n:'head',x:s.p.x+Math.sin(s.p.yaw)*.8,z:s.p.z+Math.cos(s.p.yaw)*.8,r:1},{n:'legs',x:s.p.x+Math.sin(s.p.yaw)*1.6,z:s.p.z+Math.cos(s.p.yaw)*1.6,r:1}];
 let part;s.hitMonster=n=>part=n;s.meleeHit(WTYPES.db.light[0]);assert.equal(part,'legs');
 part=null;s.meleeHit(WTYPES.gs.light[0]);assert.equal(part,'head','an overhead chop reaches the nearer, higher head');
});
test('the camera picks the aimed part, and looking away from the monster picks none',()=>{
 const s=new Sim(quest('q2'),save('gs'),5),p=facing(s),parts=s.mParts(),seen=new Set(),toM=Math.atan2(s.m.x-p.x,s.m.z-p.z);
 for(let d=-1.2;d<=1.2;d+=.05){const n=s.aimPart(p,toM+d)?.n;if(n)seen.add(n);}
 assert.ok(seen.size>=3,'sweeping the camera across the monster aims at several parts: '+[...seen]);
 assert.equal(s.aimPart(p,p.yaw+Math.PI),null);
 const c=parts.find(c=>c.n==='head'),yaw=Math.atan2(c.x-p.x,c.z-p.z);p.input={aimYaw:yaw};assert.equal(s.aimPart(p).n,'head');
 assert.ok(Math.abs(s.aimYawAt(p)-yaw)<1e-9,'a locked attack turns to the aimed part');
});
function arrows(frac,counter=false,seed=11){const s=new Sim(quest('q1'),save('bow'),seed),p=facing(s);p.frac=frac;if(counter)p.counter=true;const out=[];for(let i=0;i<40;i++){s.arrows.length=0;s.fireArrow();out.push(s.arrows[0]);}return out;}
const spread=list=>{const ys=list.map(a=>a.yaw);return Math.max(...ys)-Math.min(...ys);};
test('arrows wander on a quick shot, fly truer on a full draw, exact on a counter, and replay from the seed',()=>{
 const quick=spread(arrows(0)),full=spread(arrows(1)),counter=spread(arrows(1,true));
 assert.ok(quick>full*2&&full>counter,`spread quick ${quick} full ${full} counter ${counter}`);
 assert.ok(quick<=ARROW.spread*2+1e-9);
 assert.deepEqual(arrows(0,false,4),arrows(0,false,4));
 for(const a of arrows(0))assert.ok(Number.isFinite(a.vy)&&a.y===ARROW.y);
});
test('size rolls stay in range with rare small and king monsters',()=>{
 let mini=0,king=0;for(let i=0;i<4000;i++){const s=rollSize(Math.random(),Math.random());assert.ok(s>=SIZE.min&&s<=SIZE.max);if(sizeClass(s)==='mini')mini++;if(sizeClass(s)==='king')king++;}
 assert.ok(mini>100&&mini<500&&king>100&&king<500,`mini ${mini} king ${king}`);
 assert.deepEqual(sizeRules(undefined),{size:1,hp:1,dmg:1});assert.equal(sizeRules(9).size,SIZE.max);
});
test('a bigger monster is bigger, tougher and hits harder; size 1 is unchanged',()=>{
 const q=quest('q2'),a=new Sim(q,save('gs'),2),b=new Sim({...q,size:1.2},save('gs'),2),c=new Sim({...q,size:1},save('gs'),2);
 assert.ok(Math.abs(b.def.scale/a.def.scale-1.2)<1e-9);assert.ok(b.m.hp>a.m.hp);const {q:_a,...sa}=a.snapshot(),{q:_c,...sc}=c.snapshot();assert.deepEqual(sc,sa);
 assert.ok(b.mParts().find(p=>p.n==='body').r>a.mParts().find(p=>p.n==='body').r);
});
test('co-op wire carries the plan size under a new protocol version',()=>{assert.equal(VERSION, 122);});
test('camera pitch picks the height: level aims at the head, looking down aims at the legs',()=>{
 const s=new Sim(quest('q2'),save('gs'),5),p=facing(s),toM=Math.atan2(s.m.x-p.x,s.m.z-p.z);
 assert.equal(s.aimPart(p,toM,.08).n,'head');assert.equal(s.aimPart(p,toM,.75).n,'legs');
 p.input={aimYaw:toM,aimPitch:.75};let part;s.hitMonster=n=>part=n;
 s.p.yaw=s.aimYawAt(p);s.meleeHit(WTYPES.gs.light[0]);assert.equal(part,'legs','a locked overhead lands on the aimed legs');
});
