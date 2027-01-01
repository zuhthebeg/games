// Presentation-only R19. No simulation, save, transport or action timing writes.
import {soundVolume} from './gs-sound.js?v=20270101bh412';
// Only known soft hit zones. Hard claws, gauntlets and horns keep the weapon cue.
// A break is a distinct event; normal Bell Hare contact is never a bell strike.
const hides = {
  bell: 'head body legs arms tail', fennec: 'head body legs tail',
  glider: 'body legs arms', mandrill: 'body legs arms', boxer: 'body legs head',
  boar: 'body legs', stag: 'body legs', ram: 'body legs', mammoth: 'body legs',
  yak: 'body legs', camel: 'body legs', walrus: 'body legs', mole: 'body legs'
};
export const hasHide = mon => Object.hasOwn(hides,mon);
export const hideContact = (mon,part) => hasHide(mon) && hides[mon].split(' ').includes(part);
const supported=p=>(p?.weapon==='db'||p?.weapon==='kt')||p?.weapon==='bow';
// Swing timing (#93): the blade whoosh used to play the instant an attack started, so on a long
// wind-up (katana finish, dual-blade spins) it was heard before the blade moved. It now waits
// until SWING_LEAD s before the first contact frame; a spin (sw 'spin') whooshes again halfway
// through its hit window. A hit, a new attack or a cancel plays or drops what is still waiting.
export const hitCue=p=>({name:p.weapon+'_hit',opt:null});
export const SWING_LEAD=.05;
// One blade action, read from fields that survive replication (not object identity).
const swingSig=p=>[p.attackTick??p.startTick??'',p.combo??'',p.cur?.sw??'',p.cur?.h0??'',p.cur?.h1??''].join(':');
export function swingTimes(cur){
  const h0=Math.max(0,(cur?.h0||0)-SWING_LEAD),out=[h0];
  if(cur?.sw==='spin'&&cur.h1>cur.h0)out.push((cur.h0+cur.h1)/2-SWING_LEAD);
  return out;
}
export class WeaponSoundView {
  constructor(play){this.play=play;this.history=new Map();this.seen=new Map();this.hitActors=new Map();this.serial=0;this.wait=new Map();this.swung=new Map();}
  // Queue the whooshes of one blade action; any already due play now.
  swingAt(p,listener,key){const sig=swingSig(p);if(this.swung.get(p.id)===sig){this.due(p,listener);return;}this.swung.set(p.id,sig);const w={key,sig:swingSig(p),t0:p.t||0,at:swingTimes(p.cur)};this.wait.set(p.id,w);this.due(p,listener);}
  // Play the whooshes that are due for p; drop them once p has left that action.
  due(p,listener,flush=false){const w=this.wait.get(p?.id);if(!w)return;
    const same=p.state==='atk'&&swingSig(p)===w.sig&&(p.t||0)>=w.t0-1e-6;
    if(!same&&!flush){this.wait.delete(p.id);return;}
    while(w.at.length&&(flush||(p.t||0)>=w.at[0]-1e-6)){w.at.shift();this.emit(p.weapon+'_swing',p,listener);if(flush)break;}
    if(!w.at.length||flush)this.wait.delete(p.id);}
  // Called every frame for the local hunter (remote hunters go through update).
  tick(players,listener){for(const id of [...this.wait.keys()]){const p=players.find(q=>q.id===id);if(!p){this.wait.delete(id);this.swung.delete(id);continue;}this.due(p,listener);}}
  once(key){if(this.seen.has(key))return false;this.seen.set(key,true);if(this.seen.size>128)this.seen.delete(this.seen.keys().next().value);return true;}
  emit(name,p,listener,opt){const volume=soundVolume(p,listener);if(volume>.02)this.play(name,opt?{volume,...opt}:{volume});}
  begin(events){
    this.hitActors.clear();let actor;
    // Existing hit UI events identify the real attacking player. Consume once:
    // the later monster-death hitBig is NOT another player weapon contact.
    for(const e of events){if(e.type==='hit')actor=e.pet||e.cls?.startsWith('proc')?undefined:e.playerId;
      if(e.type==='sound'&&(e.name==='hit'||e.name==='hitBig')){if(actor!==undefined)this.hitActors.set(e,actor);actor=undefined;}}
  }
  soft(mon,part){return hideContact(mon,part);}
  flesh(p,listener,key,weak,heavy){
    if(!this.once('hit:'+p.id+':'+key))return;
    this.due(p,listener,true);
    this.emit('hide_'+p.weapon,p,listener,{pitch:heavy ? .89 : weak ? 1.04 : 1});
  }
  hit(p,listener,key){if(supported(p)&&this.once('hit:'+p.id+':'+key)){this.due(p,listener,true);const h=hitCue(p);this.emit(h.name,p,listener,h.opt);}}
  shot(p,listener,key){if(this.once('shot:'+p.id+':'+key)){this.emit('bow_release',p,listener);this.emit('bow_flight',p,listener);}}
  event(e,players,listener,tick,arrows=[],active=true){
    let p=players.find(p=>p.id===(e.playerId??this.hitActors.get(e)));
    if(!active)return supported(listener)||supported(p);
    if(e.name==='hit'||e.name==='hitBig'){
      if(supported(p)){this.hit(p,listener,tick);return true;}
      // Unknown actor (including monster death) retains the generic synth.
      if(!p&&supported(listener)){this.play(e.name);return true;}return false;
    }
    if(e.name==='swing'||e.name==='swingH'){
      // Identityless legacy sound events: unique fresh DB attack is inference,
      // not an authoritative actor ID. Ambiguous/monster-only cases stay synth.
      if(!p){const candidates=players.filter(p=>(p.weapon==='db'||p.weapon==='kt')&&p.state==='atk'&&p.t<=1/60+.001);if(candidates.length===1)p=candidates[0];}
      if((p?.weapon==='db'||p?.weapon==='kt')){
        const key='swing:'+p.id+':'+(p.attackTick??Math.round(tick-p.t*60));
        if(this.once(key)){this.swingAt(p,listener,key);return true;}
      }
      if(supported(listener)){this.play(e.name);return true;}return false;
    }
    if(e.name==='shot'){
      if(!p){const candidates=players.filter(p=>p.weapon==='bow'&&p.state==='atk'&&p.cur?.shot&&p.t>=p.cur.h0&&p.t<=p.cur.h0+1/60+.001);if(candidates.length===1)p=candidates[0];}
      if(p?.weapon==='bow'){
        const arrow=arrows.filter(a=>a.owner===p.id).at(-1);
        this.shot(p,listener,arrow?'arrow:'+arrow.id:'action:'+(p.attackTick??Math.round(tick-p.t*60)));return true;
      }
      if(supported(listener)){this.play(e.name);return true;}
    }
    return false;
  }
  update(p,listener,remote){
    if(!supported(p)||!remote)return;
    const old=this.history.get(p.id),fresh=old&&(p.state!==old.state||p.t<old.t||swingSig(p)!==old.sig);
    let key=fresh?++this.serial:old?.key;
    if(old&&p.state==='atk'){
      if((p.weapon==='db'||p.weapon==='kt')&&fresh)this.swingAt(p,listener,'remote:'+key);
      else if(p.weapon==='db'||p.weapon==='kt')this.due(p,listener);
      // One finite flight per observed shot action, never per render/hit.
      if(p.weapon==='bow'&&p.cur?.shot&&p.t>=p.cur.h0&&(fresh||old.t<p.cur.h0))this.shot(p,listener,'remote:'+key);
    }
    this.history.set(p.id,{state:p.state,t:p.t,sig:swingSig(p),key});
  }
  prune(ids){for(const id of this.history.keys())if(!ids.has(id))this.history.delete(id);for(const id of this.wait.keys())if(!ids.has(id))this.wait.delete(id);for(const id of this.swung.keys())if(!ids.has(id))this.swung.delete(id);}
  suspend(){this.history.clear();this.hitActors.clear();this.wait.clear();this.swung.clear();}
  dispose(){this.suspend();this.seen.clear();}
}
