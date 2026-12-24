// Intruder of an elite hunt (js/intruder.js): one visit, half-way, the same on every screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
const {Sim,neutralInput}=await import('../js/sim.js');
const {QUESTS,ELITE_QUESTS,MONSTERS,PREFIX}=await import('../js/data.js');
const {INTRUDE,INTRUDERS,BEATS,pickIntruder,intruderPose,intrudeReady,clashAt,HUNTED,huntable,actMark}=await import('../js/intruder.js');
const {mapMarks}=await import('../js/minimap.js');
const {LoopbackNetwork}=await import('../js/net/transport.js');
const {HostSession}=await import('../js/net/host.js');
const {GuestSession}=await import('../js/net/guest.js');
const {SpectatorSession}=await import('../js/net/spectator.js');
const save={weapon:'gs',w:{gs:15,db:15,bow:15,hm:15,ln:15,kt:15},armor:15};
const elite=(id)=>({...ELITE_QUESTS.find(q=>q.id===id),size:1});
const {MONSTER_ACTORS}=await import('../js/monster-actor.js');
function glb(name){const b=fs.readFileSync(new URL('../assets/monsters/'+name+'.glb',import.meta.url));return {bytes:b.length,j:JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))};}
function solo(id,{seed=7,hp=.54,strike=0,until=90}={}){
  const s=new Sim(elite(id),save,seed);s.p.z=-4;s.m.hp=Math.round(s.m.maxHp*hp);
  const log={events:[],phases:[],s};
  for(let i=0;i<60*until;i++){
    s.p.inv=9;s.p.hp=s.p.maxHp;
    if(strike&&s.m.hold==='brawl'&&i%30===0)s.hitMonster('body',strike,s.m.x,s.m.z,1);
    s.step({p1:neutralInput()});log.events.push(...s.drainEvents());
    const iv=s.m.iv;if(iv){const p=intruderPose(iv,s.m);assert.ok([p.x,p.y,p.z,p.yaw].every(Number.isFinite));if(iv.e==null&&iv.t>INTRUDE.leap)assert.ok(Math.hypot(p.x,p.z)<=s.R+3,id+' inside the ground');
      const k=iv.e!=null?iv.f:iv.c!=null?'fight':'in';if(log.phases.at(-1)?.[0]!==k)log.phases.push([k,s.clock,s.m.hp]);}
    if(s.m.ivd){log.gone=s.clock;break;}
  }
  return log;
}
test('only live elite hunts get one: same region, never the quarry, light GLB with the shared clips',()=>{
  for(const q of ELITE_QUESTS)for(let seed=0;seed<12;seed++){const k=pickIntruder(q,MONSTERS[q.mon].biome,seed);assert.ok(k,q.id);assert.notEqual(k,q.mon);assert.equal(MONSTERS[k].biome,MONSTERS[q.mon].biome);}
  for(const q of QUESTS){assert.equal(pickIntruder(q,MONSTERS[q.mon].biome,1),null);assert.equal(new Sim(q,save,1).m.ivk,undefined);}
  assert.equal(pickIntruder({...elite('q1e'),arena:undefined},'forest',1),null);
  for(const [biome,list] of Object.entries(INTRUDERS))for(const k of list){
    assert.equal(MONSTERS[k].biome,biome,k);assert.ok(PREFIX[k]);const {bytes,j}=glb(MONSTER_ACTORS[k]),clips=j.animations.map(a=>a.name);
    for(const c of ['idle','walk','run','swipe','smash','rush','roar','flinch','topple'])assert.ok(clips.includes(c),k+' '+c);
    assert.ok(bytes<3e6,k+' '+bytes);assert.ok(j.meshes.reduce((n,m)=>n+m.primitives.length,0)<=25,k);assert.ok(!(j.images?.length),k+' untextured');
  }
});
test('it waits for a free quarry at half health and comes once',()=>{
  const m={ivk:'jade',state:'chase',hp:50,maxHp:100};assert.ok(intrudeReady(m));
  for(const o of [{state:'atk'},{hp:60},{hp:10},{rageQ:true},{hold:'trap'},{ivd:'jade'},{captured:true},{ivk:null}])assert.ok(!intrudeReady({...m,...o}),JSON.stringify(o));
  const s=new Sim(elite('q1e'),save,1);s.ivHold=true;s.p.z=-4;s.m.hp=s.m.maxHp*.5;for(let i=0;i<600;i++){s.p.inv=9;s.p.hp=s.p.maxHp;s.step({p1:neutralInput()});}assert.equal(s.m.iv,undefined,'solo: not before its model is loaded');
});
test('left alone the quarry wins the fight: it loses 3% of its health and stands spent',()=>{
  for(const id of ['q1e','q20e','q7e','q9e','q14e','q30e']){
    const g=solo(id),m=g.s.m,kinds=g.phases.map(p=>p[0]);assert.deepEqual(kinds,['in','fight','w'],id+kinds);
    assert.ok(g.gone,id);assert.equal(m.ivl,1);assert.equal(m.hold,undefined);
    const lost=(g.phases[1][2]-g.phases[2][2])/m.maxHp;assert.ok(Math.abs(lost-INTRUDE.ram-INTRUDE.blow)<.002,id+' '+lost);
    assert.ok(g.events.some(e=>e.type==='toast'&&e.key==='beast_tired'),id+' spent');
    assert.ok(g.phases[2][1]-g.phases[1][1]<9.2,id+' held under 9.2 s');
  }
});
test('hunters who press the quarry get it floored, hits in the fight do 20% more',()=>{
  const g=solo('q1e',{strike:400});assert.deepEqual(g.phases.map(p=>p[0]),['in','fight','l']);
  assert.ok(g.phases[2][2]<g.phases[1][2]*.95);
  const a=new Sim(elite('q1e'),save,3),b=new Sim(elite('q1e'),save,3);for(const s of [a,b])s.m.state='flinch',s.m.dur=9;b.m.hold='brawl';
  for(const s of [a,b])s.hitMonster('body',1000,0,0,1);
  assert.ok(Math.abs((b.m.maxHp-b.m.hp)/(a.m.maxHp-a.m.hp)-INTRUDE.bonus)<.01);
});
test('a quarry killed in the fight ends the hunt as usual and the intruder leaves; its material joins the win',()=>{
  const s=new Sim(elite('q1e'),save,7);s.p.z=-4;s.m.hp=s.m.maxHp*.5;
  for(let i=0;i<3000&&!(s.m.iv?.b>1);i++){s.p.inv=9;s.p.hp=s.p.maxHp;s.step({p1:neutralInput()});}
  s.hitMonster('body',1e6,0,0,1);assert.equal(s.m.state,'dead');assert.ok(s.over&&s.win);
  while(!s.ended)s.step({p1:neutralInput()});
  const r=s.result(),p=PREFIX[s.m.ivk];assert.equal(r.intruder,s.m.ivk);assert.deepEqual(r.shed,{[p+'_horn']:1,[p+'_fang']:1,[p+'_hide']:1});for(const k in r.shed)assert.ok(r.loot[k]>=1);
  assert.equal(r.quest.mon,'boar');assert.ok(r.loot.m_hide||r.loot.m_fang);assert.equal(s.m.iv?.f??'x','x');
  const plain=new Sim(elite('q1e'),save,7);plain.hitMonster('body',1e6,0,0,1);while(!plain.ended)plain.step({});assert.equal(plain.result().shed,undefined);
});
test('a topple in the fight counts for the hunters; the quarry turns back to the fight after a stagger',()=>{
  const s=new Sim(elite('q1e'),save,7);s.p.z=-4;s.m.hp=s.m.maxHp*.5;const step=()=>{s.p.inv=9;s.p.hp=s.p.maxHp;s.step({p1:neutralInput()});};
  for(let i=0;i<3000&&!(s.m.iv?.b>0);i++)step();
  s.setMon('flinch',.5);for(let i=0;i<40;i++)step();assert.equal(s.m.hold,'brawl');
  s.setMon('topple',1);for(let i=0;i<70;i++)step();assert.equal(s.m.hold,'brawl');
  while(s.m.iv.e==null)step();assert.equal(s.m.iv.f,'l');assert.equal(s.m.state,'topple');
});
test('a hunter between the beasts is hurt, one behind the quarry is not',()=>{
  for(const [side,hurt] of [[1,true],[-1,false]]){
    const s=new Sim(elite('q1e'),save,7);s.p.z=-4;s.m.hp=s.m.maxHp*.5;
    for(let i=0;i<3000&&!(s.m.iv?.b>0);i++){s.p.inv=9;s.p.hp=s.p.maxHp;s.step({p1:neutralInput()});}
    s.p.inv=0;s.p.state='idle';s.p.hp=s.p.maxHp;let hit=false;
    for(let i=0;i<60*4&&s.m.iv?.e==null&&!hit;i++){const iv=s.m.iv,k=side>0?iv.gap*.5:-5;s.p.x=s.m.x+iv.dx*k;s.p.z=s.m.z+iv.dz*k;s.p.inv=0;s.step({p1:neutralInput()});hit=s.p.hp<s.p.maxHp;}
    assert.equal(hit,hurt);
  }
});
test('minimap marks it only while it is there',()=>{
  const w={R:50,cy:0,hunters:[],mon:{x:0,z:0,yaw:0}};assert.ok(!mapMarks(w).some(m=>m.k==='iv'));assert.ok(mapMarks({...w,intruder:{x:5,z:5,yaw:1}}).some(m=>m.k==='iv'));
});
for(const peers of [2,4])test('co-op '+peers+': host, guests and a watcher see one visit, blow for blow, with one ending',()=>{
  const n=new LoopbackNetwork({delayMs:80,jitterMs:40,burstChance:.02,seed:5}),q=elite('q20e'),roster={host:{save}};let now=0,host,local;
  for(let i=1;i<peers;i++)roster['g'+i]={save};
  const wire=n.connect('host',(from,p,ch,at)=>{host.receive(from,p,at);local.receive(from,p,at);});
  const T={sendState:p=>{wire.sendState(p);local?.receive('host',p,now);},sendEvent:p=>{wire.sendEvent(p);local?.receive('host',p,now);}};
  host=new HostSession({quest:q,roster,seed:42,hunt:'h',host:'host',transport:T});
  local=new GuestSession({quest:q,save,seed:123,hunt:'h',host:'host',uid:'host',transport:{sendState:p=>{host.receive('host',p,now);wire.sendState(p);},sendEvent:p=>{host.receive('host',p,now);wire.sendEvent(p);}}});
  const guests=[local];
  for(let i=1;i<peers;i++){const uid='g'+i;let g;const t=n.connect(uid,(from,p,ch,at)=>g.receive(from,p,at));g=new GuestSession({quest:q,save,seed:100+i,hunt:'h',host:'host',uid,transport:t});guests.push(g);}
  // The watcher only joins once the fight is on.
  let watch=null;const w=n.connect('watch',(from,p,ch,at)=>watch?.receive(from,p,at));
  host.initial();host.sim.m.hp=Math.round(host.sim.m.maxHp*.54);
  const seen=guests.map(()=>({blows:0,poses:[],f:null})),ref=new Map();let hostF=null,watched=0,done=0;
  for(let tick=1;tick<=60*70;tick++){
    now=tick*1000/60;n.advance(now);host.tick();
    const hm=host.sim.m;if(hm.iv){ref.set(host.sim.tick,[intruderPose(hm.iv,hm),hm.iv.c!=null]);if(hm.iv.f)hostF=hm.iv.f;}
    if(!watch&&hm.iv?.b>1)watch=new SpectatorSession({quest:q,save,hunt:'h',host:'host',uid:'watch',request:()=>w.sendEvent(SpectatorSession.resyncPacket('h'))});
    if(watch){watch.service(now,false);watch.tick(neutralInput(),now);if(watch.sim.m.iv?.c!=null&&watch.initialized)watched++;}
    for(const [i,g] of guests.entries()){
      const p=g.sim.p;p.inv=9;p.hp=p.maxHp;const m=g.sim.m;
      // Stand near, or the beast never wakes.
      g.tick({moveZ:Math.hypot(m.x-p.x,m.z-p.z)>9?127:0,aimYaw:Math.atan2(m.x-p.x,m.z-p.z)},now);
      const iv=g.sim.m.iv;if(iv){seen[i].blows=Math.max(seen[i].blows,iv.b);if(iv.f)seen[i].f=iv.f;
        const r=ref.get(Math.round(g.sim.network.viewTick));if(r){const a=intruderPose(iv,g.sim.m);seen[i].poses.push(Math.hypot(a.x-r[0].x,a.z-r[0].z));}}
    }
    if(hm.ivd&&++done>90)break;
  }
  assert.ok(host.sim.m.ivd,'the visit ends');assert.ok(watched>30,'a late watcher sees the rest of it');
  for(const [i,g] of guests.entries()){const s=seen[i];
    assert.equal(s.blows,BEATS.length,'every blow once');assert.equal(s.f,hostF);assert.equal(g.sim.m.ivd,host.sim.m.ivk);assert.equal(g.sim.m.iv,undefined);
    s.poses.sort((a,b)=>a-b);assert.ok(s.poses.length>300);assert.ok(s.poses[Math.floor(s.poses.length*.95)]<1.2,'95% of frames within 1.2 m of the host: '+s.poses[Math.floor(s.poses.length*.95)]);
  }
});

// ---- hunted (2026-12-25, user: "난입몬스터도 공격받으면 어그로끌려서 잡을수있게하자") ----
const near=(s,x,z)=>Math.hypot(s.p.x-x,s.p.z-z);
function arrive(id,{seed=7,weapon='gs',until=(iv)=>iv.b>1}={}){
  const s=new Sim(elite(id),{...save,weapon},seed);s.p.z=-4;s.m.hp=Math.round(s.m.maxHp*.54);
  for(let i=0;i<3600&&!(s.m.iv&&until(s.m.iv));i++){s.p.inv=9;s.p.hp=s.p.maxHp;s.step({p1:neutralInput()});}
  assert.ok(s.m.iv);s.drainEvents();return s;
}
const hitIv=(s,f,part='iv_body')=>s.hitMonster(part,s.m.iv.mhp*f/1,s.p.x,s.p.z,1);
test('a hunter who hits it turns it on that hunter and the quarry is let go, spent',()=>{
  const s=arrive('q1e'),iv=s.m.iv,q=s.m.hp;assert.ok(huntable(iv));assert.equal(s.m.hold,'brawl');
  hitIv(s,.01);assert.equal(s.m.iv.act,undefined,'a graze is let pass');hitIv(s,.05);
  assert.equal(s.m.iv.act.k,'roar');assert.equal(s.m.iv.tg,'p1');assert.equal(s.m.hold,undefined);assert.ok(s.m.tired>s.clock);assert.equal(s.m.hp,q,'the quarry takes nothing from it');
  assert.ok(s.m.iv.hp<iv.mhp&&s.m.iv.hp>iv.mhp*.9);
});
test('provoked it hunts: walks, bites, slams and charges the hunter, on the ground, one tell at a time',()=>{
  const kinds=new Set();let hurt=0,early=0;
  for(const [id,far] of [['q1e',0],['q20e',12],['q9e',0]]){
    const s=arrive(id);hitIv(s,.05);let n=0,na=0,was='';
    for(let i=0;i<60*40&&s.m.iv?.act&&!s.over;i++){
      const iv=s.m.iv;iv.lh=iv.t;iv.hp=iv.mhp;const p=intruderPose(iv,s.m);assert.ok([p.x,p.y,p.z,p.yaw].every(Number.isFinite));assert.ok(Math.hypot(p.x,p.z)<s.R+1);
      if(iv.act.n!==n){n=iv.act.n;kinds.add(iv.act.k);if(iv.act.w&&(was==='atk'||was==='roar')&&iv.t<na+HUNTED.yield-.05)early++;}na=iv.na;was=s.m.state;
      // Stand still in front of it, keep away, or stay at its tail.
      const a=far?0:i%600<300?p.yaw:p.yaw+Math.PI,r=far&&i%400<300?far:2.2;if(!far||i%400<300){s.p.x=p.x+Math.sin(a)*r;s.p.z=p.z+Math.cos(a)*r;const c=Math.hypot(s.p.x,s.p.z);if(c>s.R-1){s.p.x*=(s.R-1)/c;s.p.z*=(s.R-1)/c;}}
      s.p.inv=0;s.p.state='idle';s.p.hp=s.p.maxHp;const m0=s.m.state;s.step({p1:neutralInput()});if(s.p.hp<s.p.maxHp&&m0!=='atk')hurt++;
    }
  }
  for(const k of ['run','bite','slam','charge'])assert.ok(kinds.has(k),k+' of '+[...kinds]);assert.ok(hurt>5,'it hurts');assert.equal(early,0);
});
test('its bite can be read and dodged: a wind-up of .7 s or more, a mark where it lands',()=>{
  for(const k of ['bite','slam','charge'])assert.ok(HUNTED[k].w>=.7);
  const iv={t:1,act:{k:'bite',n:1,t0:1,d:1.55,w:.75,x:0,z:0,a:0,b:0,x1:0,z1:1}},d=MONSTERS.jade;assert.ok(actMark(iv,d)&&!actMark(iv,d).on);iv.t=1.8;assert.ok(actMark(iv,d).on);iv.t=2;assert.equal(actMark(iv,d),null);
});
test('brought down: the quarry is floored, the hunt goes on and the win pays two of each',()=>{
  const s=arrive('q1e');hitIv(s,.05);for(let i=0;i<30;i++)s.step({p1:neutralInput()});hitIv(s,2);
  assert.ok(s.m.iv.dead);assert.equal(s.over,false);assert.ok(!huntable(s.m.iv));let down=false,t=0;const h=s.m.iv.hp;hitIv(s,1);assert.equal(s.m.iv.hp,h);
  while(s.m.iv&&t++<900){s.p.inv=9;s.p.hp=s.p.maxHp;s.step({p1:neutralInput()});if(s.m.state==='topple')down=true;}
  assert.ok(down);assert.equal(s.m.ivd,s.m.ivk);assert.equal(s.m.ivl,2);assert.equal(s.m.iv,undefined);
  s.hitMonster('body',1e6,0,0,1);while(!s.ended)s.step({p1:neutralInput()});const r=s.result(),p=PREFIX[s.m.ivk];assert.equal(r.felled,true);assert.deepEqual(r.shed,{[p+'_horn']:2,[p+'_fang']:2,[p+'_hide']:2});
});
test('left alone again it loses interest and goes; its small share of health keeps the hunt short',()=>{
  const s=arrive('q1e');hitIv(s,.05);const t0=s.clock;let i=0;while(s.m.iv&&i++<60*40){s.p.inv=9;s.p.hp=s.p.maxHp;s.step({p1:neutralInput()});}
  assert.equal(s.m.iv,undefined);assert.ok(s.clock-t0>HUNTED.bored&&s.clock-t0<HUNTED.bored+9,String(s.clock-t0));assert.equal(s.m.ivl,1);assert.ok(HUNTED.hp<=.08);
});
test('weapons reach the beast the camera points at: aim, blade and arrow',()=>{
  for(const weapon of ['gs','bow']){
    const s=arrive('q1e',{weapon}),iv=s.m.iv,p=intruderPose(iv,s.m),out=Math.atan2(iv.dx,iv.dz)+1.2,r=weapon==='bow'?8:3.4;
    s.p.x=p.x+Math.sin(out)*r;s.p.z=p.z+Math.cos(out)*r;const yaw=Math.atan2(p.x-s.p.x,p.z-s.p.z),q=s.m.hp;
    assert.ok(s.aimPart(s.p,yaw,.35).n.startsWith('iv_'));assert.ok(!s.aimPart(s.p,Math.atan2(s.m.x-s.p.x,s.m.z-s.p.z),.35)?.n.startsWith('iv_'));
    for(let i=0;i<90&&s.m.iv.hp===iv.mhp;i++){s.p.inv=9;s.p.hp=s.p.maxHp;s.step({p1:{...neutralInput(),aimYaw:yaw,aimPitch:.35,light:i%20===0}});}
    assert.ok(s.m.iv.hp<s.m.iv.mhp,weapon+' lands');assert.ok(s.m.hp>=q-s.m.maxHp*.04,weapon);
  }
});
for(const peers of [2,3])test('co-op '+peers+': a guest provokes it, both screens see the same hunt and the same kill',()=>{
  const n=new LoopbackNetwork({delayMs:80,jitterMs:40,burstChance:.02,seed:9}),q=elite('q20e'),roster={host:{save}};let now=0,host,local;
  for(let i=1;i<peers;i++)roster['g'+i]={save};
  const wire=n.connect('host',(from,p,ch,at)=>{host.receive(from,p,at);local.receive(from,p,at);});
  const T={sendState:p=>{wire.sendState(p);local?.receive('host',p,now);},sendEvent:p=>{wire.sendEvent(p);local?.receive('host',p,now);}};
  host=new HostSession({quest:q,roster,seed:42,hunt:'h',host:'host',transport:T});
  local=new GuestSession({quest:q,save,seed:123,hunt:'h',host:'host',uid:'host',transport:{sendState:p=>{host.receive('host',p,now);wire.sendState(p);},sendEvent:p=>{host.receive('host',p,now);wire.sendEvent(p);}}});
  const guests=[local];
  for(let i=1;i<peers;i++){const uid='g'+i;let g;const t=n.connect(uid,(from,p,ch,at)=>g.receive(from,p,at));g=new GuestSession({quest:q,save,seed:100+i,hunt:'h',host:'host',uid,transport:t});guests.push(g);}
  host.initial();host.sim.m.hp=Math.round(host.sim.m.maxHp*.54);
  const ref=new Map(),gap=guests.map(()=>[]),marks=guests.map(()=>new Set());let acts=0,done=0,shown=0,holder=null;
  for(let tick=1;tick<=60*110;tick++){
    now=tick*1000/60;n.advance(now);host.tick();
    const hm=host.sim.m;if(hm.iv?.act){ref.set(host.sim.tick,intruderPose(hm.iv,hm));acts=Math.max(acts,hm.iv.act.n);holder=hm.iv.tg;}
    for(const [i,g] of guests.entries()){
      const p=g.sim.p;p.inv=9;p.hp=p.maxHp;const m=g.sim.m,iv=m.iv,c=i===1&&iv&&huntable(iv)?g.sim.ivParts()[1]:null,t=c||m,d=Math.hypot(t.x-p.x,t.z-p.z),yaw=Math.atan2(t.x-p.x,t.z-p.z);
      // Only guest 1 fights, and only the intruder.
      for(const e of g.tick({moveZ:d>(c?3:9)?127:0,aimYaw:yaw,aimPitch:.35,light:!!c&&d<4.5&&tick%16===0},now))if(e.type==='hit'&&e.iv)shown++;
      if(iv?.act){marks[i].add(iv.act.k);const r=ref.get(Math.round(g.sim.network.viewTick));if(r){const a=intruderPose(iv,m);gap[i].push(Math.hypot(a.x-r.x,a.z-r.z));}}
    }
    if(hm.ivd&&++done>90)break;
  }
  assert.equal(host.sim.m.ivl,2,'the host counts the kill: '+JSON.stringify({acts,shown,rej:host.claims.reasons,iv:host.sim.m.iv}));assert.equal(holder,'g1');assert.ok(acts>3&&shown>3);
  for(const [i,g] of guests.entries()){
    assert.equal(g.sim.m.ivl,2);assert.equal(g.sim.m.iv,undefined);assert.equal(g.sim.m.ivd,host.sim.m.ivk);assert.ok(marks[i].has('roar')&&marks[i].has('die'),[...marks[i]].join());
    gap[i].sort((a,b)=>a-b);assert.ok(gap[i].length>100);assert.ok(gap[i][Math.floor(gap[i].length*.95)]<1.2,'95% within 1.2 m: '+gap[i][Math.floor(gap[i].length*.95)]);
  }
});

test('in a party its aggro is its own and does not stick to the bow at the back',()=>{
  const s=arrive('q1e',{weapon:'gs'});s.addPlayer('p2',{...save,weapon:'bow'});const [a,b]=s.players;const inp={p1:neutralInput(),p2:neutralInput()},held={p1:0,p2:0};
  s.activeId='p2';hitIv(s,.05);assert.equal(s.m.iv.tg,'p2','the one who hit it');const th=[a.threat,b.threat];
  for(let i=0;i<60*24&&s.m.iv?.act&&!s.over;i++){
    const iv=s.m.iv,p=intruderPose(iv,s.m);iv.hp=iv.mhp;iv.sg=0;for(const h of s.players){h.inv=9;h.hp=h.maxHp;h.state='idle';}
    a.x=p.x+2.5;a.z=p.z;const l=Math.hypot(p.x,p.z)||1;b.x=p.x-p.x/l*16;b.z=p.z-p.z/l*16;
    if(i%30===0){s.activeId='p1';s.hitMonster('iv_body',iv.mhp*.01,p.x,p.z,1);}if(i%30===15){s.activeId='p2';s.hitMonster('iv_body',iv.mhp*.012,p.x,p.z,1);}
    held[s.m.iv.tg]++;s.step(inp);
  }
  assert.ok(held.p1>held.p2,JSON.stringify(held));assert.ok(held.p2>0);assert.deepEqual([a.threat,b.threat],th,'the quarry does not count those blows');
});
