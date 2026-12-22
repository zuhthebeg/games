import {GuestSession} from './guest.js?v=20261222bh224';
import {GuestReplication} from './replication.js?v=20261222bh224';
import {envelope} from './protocol.js?v=20261222bh224';
import {neutralInput} from '../sim.js?v=20261222bh224';
// A watcher outside the plan's roster. It plays the world exactly like a guest
// (monster events, replicated hunters) but owns no hunter: its local actor stays
// down and hidden, it sends no state, action, claim or cart, and it never earns a
// result. Instead of the owner suspend/resume protocol it simply asks the host for
// a fresh full snapshot whenever it falls behind (hidden tab, lost world stream).
export class SpectatorSession extends GuestSession {
  constructor({quest,save,hunt,host,uid,request}) {
    super({quest,save,seed:1,hunt,host,uid,transport:{sendState(){},sendEvent(){},isOpen:()=>true}});
    this.spectator=true;this.request=request;this.asked=null;this.out();
  }
  out() {const p=this.sim.p;Object.assign(p,{out:true,state:'dead',t:0,hp:0,x:0,z:-400,potions:0});}
  // Ask (and keep asking, about once a second) until a full snapshot initializes us.
  service(nowMs,hidden=this.hidden) {
    this.hidden=hidden;
    if(hidden){if(this.initialized)this.reset();return true;}
    if(!this.initialized){if(this.asked===null||nowMs-this.asked>=1000){this.asked=nowMs;this.request();}return true;}
    return false;
  }
  reset() {
    this.initialized=false;this.asked=null;this.pending=[];this.presentation=[];this.firstHostMs=null;
    this.rep=new GuestReplication({hunt:this.hunt,host:this.host,localId:this.uid});
  }
  suspend() {if(this.initialized)this.reset();}
  hardResync() {}
  receive(from,p,nowMs) {
    if(!p || ['resumeAnchor'].includes(p.type) || (p.type==='full' && p.payload?.hard))return false;
    if(p.type==='full' && !this.initialized && from===this.host && p.seq>this.hostSeq && p.hunt===this.hunt) return this.init(p,nowMs);
    return super.receive(from,p,nowMs);
  }
  init(p,nowMs) {
    const v=p.payload,s=this.sim;
    if(!v?.snapshot?.m || !Array.isArray(v.snapshot.projs) || !Number.isSafeInteger(v.hostTick))return false;
    this.hostSeq=p.seq;
    // Events older than this snapshot are already part of it.
    this.pending=this.pending.filter(e=>e.seq>p.seq);
    s.m=structuredClone(v.snapshot.m);s.projs=structuredClone(v.snapshot.projs);s.arrows=[];
    this.authorityCarts=Math.max(this.authorityCarts,v.snapshot.carts);s.carts=this.authorityCarts;s.time=v.snapshot.time;
    this.displayHp=s.m.hp;this.out();
    if(v.snapshot.over){this.initialized=true;this.terminal({...v.snapshot,broke:v.snapshot.m.broke});return true;}
    if(['atk','roar'].includes(s.m.state))s.receiveMonsterEvent({monster:s.m,startTick:s.m.startTick},v.hostTick);
    this.rep.clock.observe(v.hostTick,nowMs);this.firstHostMs=nowMs;this.initialized=true;
    return true;
  }
  // Same world playback as a guest; the local actor is out, so input never acts.
  tick(input,nowMs) {
    if(!this.initialized || this.sim.ended)return [];
    return super.tick(neutralInput(),nowMs);
  }
  static resyncPacket(hunt) {return envelope('resync',hunt,0,{});}
}
