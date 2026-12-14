import test from 'node:test';
import assert from 'node:assert/strict';
import {VERSION} from '../js/net/protocol.js';
import {LoopbackNetwork} from '../js/net/transport.js';
import {HostSession} from '../js/net/host.js';
import {GuestSession} from '../js/net/guest.js';
import {SpectatorSession} from '../js/net/spectator.js';
import {QUESTS,POTIONS} from '../js/data.js';
import {Sim} from '../js/sim.js';
const save={weapon:'gs',w:{gs:5,db:5,bow:5},armor:5};

test('a watcher outside the roster joins mid-hunt, follows the world and sends nothing',()=>{
  let now=0,host;const n=new LoopbackNetwork({seed:7,delayMs:40,jitterMs:10});
  const hostWire=n.connect('a',(from,p)=>host.receive(from,p,now));
  host=new HostSession({quest:QUESTS[0],roster:{a:{save},b:{save}},seed:3,hunt:'h',host:'a',transport:hostWire});
  let guest;const gw=n.connect('b',(from,p,ch,at)=>guest.receive(from,p,at));
  guest=new GuestSession({quest:QUESTS[0],save,seed:5,hunt:'h',host:'a',uid:'b',transport:gw});
  host.initial();
  let spec=null,sent=0;
  for(let tick=1;tick<=60*20;tick++){
    now=tick*1000/60;n.advance(now);host.tick();
    guest.tick({moveZ:tick%120<60?127:0,light:tick%30===0},now);
    if(tick===60*5){
      // Arrives five seconds in; its only packet is the resync request.
      let w;const sw=n.connect('w',(from,p,ch,at)=>spec.receive(from,p,at));w=sw;
      spec=new SpectatorSession({quest:QUESTS[0],save,hunt:'h',host:'a',uid:'w',request:()=>{sent++;w.sendState(SpectatorSession.resyncPacket('h'));}});
    }
    if(spec){spec.service(now,false);spec.tick({light:true,moveZ:127,potion:true},now);}
  }
  assert.ok(sent>=1 && sent<=3,'asked for a snapshot '+sent+' times');
  assert.equal(spec.initialized,true);
  assert.equal(spec.sim.p.state,'dead');assert.equal(spec.sim.p.out,true);
  assert.ok(spec.rep.hunters.has('b'),'replicates the hunters');
  assert.ok(Math.abs(spec.rep.world.tick-host.sim.tick)<30,'world stream is live');
  assert.deepEqual([...host.sim.players.map(p=>p.id)],['a','b'],'the world never adds the watcher');
  assert.equal(host.claims.accepted+host.claims.rejected>=0,true);
});

test('host answers watcher resyncs at most once a second and ignores anything else from them',()=>{
  const sent=[],host=new HostSession({quest:QUESTS[0],roster:{a:{save},b:{save}},hunt:'h',host:'a',transport:{sendState:()=>{},sendEvent:p=>sent.push(p)}});
  const resync={v:VERSION,type:'resync',hunt:'h',seq:0,payload:{}};
  assert.equal(host.receive('w',resync),true);assert.equal(host.receive('w',resync),false);
  for(let i=0;i<60;i++)host.tick();
  assert.equal(host.receive('w',resync),true);
  assert.equal(sent.filter(p=>p.type==='full').length,2);
  assert.equal(host.receive('w',{v:VERSION,type:'cart',hunt:'h',seq:1,payload:{cart:1}}),false);
  assert.equal(host.sim.carts,0);
});

test('solo: respawn refills potions, three faints still fail',()=>{
  const s=new Sim(QUESTS[0],save,9);
  const p=s.p;p.potions=1;
  for(let i=0;i<3;i++){p.inv=0;p.dodgeSafe=0;p.state='idle';p.hp=1;s.hurt(999,p.x+1,p.z,true);assert.equal(p.state,'dead');
    if(i<2){for(let k=0;k<160;k++)s.step({});assert.equal(p.state,'idle');assert.equal(p.potions,POTIONS);p.potions=2;}}
  assert.equal(s.over,true);assert.equal(s.win,false);
});

test('coop: a faint inside the owner step counts once toward the third-faint rule',()=>{
  const sent=[],g=new GuestSession({quest:QUESTS[0],save,seed:5,hunt:'h',host:'a',uid:'b',transport:{sendState(){},sendEvent:p=>sent.push(p),isOpen:()=>true}});
  const s=g.sim;
  // Second party faint, raised by the sim itself (local count already world+1).
  g.authorityCarts=1;s.carts=1;s.p.hp=1;s.p.inv=0;s.p.state='idle';s.hurt(999,s.p.x+1,s.p.z,true);
  for(const e of s.drainEvents())if(e.type==='cart')g.ownCart();
  assert.equal(s.p.out,undefined,'second faint respawns');
  g.authorityCarts=2;s.carts=2;s.p.hp=1;s.p.inv=0;s.p.state='idle';s.hurt(999,s.p.x+1,s.p.z,true);
  for(const e of s.drainEvents())if(e.type==='cart')g.ownCart();
  assert.equal(s.p.out,true,'third faint stays down');
  assert.equal(sent.filter(p=>p.type==='cart').length,2);
});
