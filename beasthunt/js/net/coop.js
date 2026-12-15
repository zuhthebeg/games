import {safeLobby} from './safe-lobby.js?v=20261117mt1';
import * as THREE from 'three';
import {QUESTS,ELITE_QUESTS,questById,eliteOpen,WTYPES,questOpen,moveOf,rollSize,sizeRules,weaponLook} from 'bh/data';
import {buildHunter} from 'bh/models';
import {wornDye} from '../dye.js?v=20261215bh66';
import {petOf} from '../pets.js?v=20261215bh66';
import {t} from 'bh/i18n';
import {GuestSession} from './guest.js?v=20261215bh66';
import {SpectatorSession} from './spectator.js?v=20261215bh66';
import {WorkerHost} from './worker-host.js?v=20261215bh66';
import {attachRelay} from './transport.js?v=20261117mt1';
import {VERSION,envelope,byteLength} from './protocol.js?v=20261215bh66';

// Game-local adapter: the shared lobby/socket remain unmodified.
export class Coop {
  constructor({save,quest,start,leave}) {
    Object.assign(this,{save,quest,start,leave});
    this.profiles=new Map();this.actions=new Map();this.remotes=new Map();
    this.roster={players:[]};this.owner=null;this.world=null;this.plan=null;
    this.bytes=0;this.since=performance.now();this.frames=[];
    this.uid=sessionStorage.getItem('bh_uid') || crypto.randomUUID();sessionStorage.setItem('bh_uid',this.uid);
    // Spectate only: this tab joins the room but never enters a hunt's roster.
    this.watch=new URLSearchParams(location.search).get('watch')==='1'||sessionStorage.getItem('bh_watch')==='1';this.watchId=null;
    this.onWatchKey=e=>{if(!this.watching||e.repeat)return;if(e.key==='ArrowRight'||e.key==='e'||e.key==='E')this.cycleWatch(1);else if(e.key==='ArrowLeft'||e.key==='q'||e.key==='Q')this.cycleWatch(-1);};
    addEventListener('keydown',this.onWatchKey);
    this.lobby=safeLobby(new MultiplayerLobby({gameType:'beasthunt',gameName:'BEAST HUNT',minPlayers:2,maxPlayers:4,
      room:new URLSearchParams(location.search).get('room')||sessionStorage.getItem('bh_room')||undefined,
      workerBase:'wss://relay-do-poc.zuhejbeg.workers.dev',userId:this.uid,getPlayerData:()=>this.profile(),
      onLeave:()=>this.close(),onLocal:()=>this.close(),
      onGameEvent:(type,e)=>{if(type==='event')this.event(e);}}));
    this.timer=setInterval(()=>this.service(),200);
  }
  profile(){return {v:VERSION,watch:this.watch,save:{weapon:this.save.weapon,w:{...this.save.w},we:{...this.save.we},armor:this.save.armor,dye:this.save.dye,wp:structuredClone(this.save.wp||{}),ap:this.save.ap|0,...this.petLoadout()}};}
  // The equipped pet goes along (2026-12-15); only an unlocked one, with its experience.
  petLoadout(){const p=petOf(this.save);return p?{pet:p.kind,pets:{[p.kind]:this.save.pets?.[p.kind]|0}}:{};}
  status(key){this.lobby._setStatus(t(key));}
  // Room members who will hunt; spectate-only members never join a roster.
  hunters(){return this.roster.players.filter(p=>!this.profiles.get(p.user)?.watch);}
  setWatch(on){
    this.watch=on;if(on)sessionStorage.setItem('bh_watch','1');else sessionStorage.removeItem('bh_watch');
    // A watcher is always ready, so it never holds up the host's start.
    this.lobby._iAmReady=on;const ws=this.lobby._ws?._ws;if(ws?.readyState===1)ws.send(JSON.stringify({type:'ready',ready:on}));
    this.profiles.set(this.uid,this.profile());this.lobby._ws?.sendRt({bhHello:this.profile()});this.lobby._syncLobby();this.decorate();
  }
  service(){
    const ws=this.lobby._ws;
    if(this.ws && ws!==this.ws && this.owner && !this.owner.initialized)this.lostHost();
    if(ws && ws!==this.ws){
      this.locked=false;this.relay?.close();this.ws=ws;sessionStorage.setItem('bh_room',this.lobby.room);
      this.relay=attachRelay(ws,{uid:this.uid,onPacket:(from,p,channel)=>this.packet(from,p,channel),
        onStarted:()=>this.started(),onRoster:d=>this.rosterChanged(d)});
      // Lobby's generic opponent-left modal is not appropriate for a PvE party.
      const prior=ws.onEvent;ws.onEvent=e=>{if(e?.type==='opponent_left')return;prior?.(e);};
      ws.onRoomClosed=()=>this.lostHost();
      const rt=ws.onRt;ws.onRt=(from,data)=>{
        if(data?.bhHello){this.profiles.set(from,data.bhHello);this.decorate();if(this.plan&&this.uid===this.plan.host)ws.sendRt({bhPlan:this.plan,to:from});}
        if(data?.bhPlan && data.to===this.uid && from===this.roster.hostUser)this.begin(data.bhPlan);
        if(data?.bhPing && this.uid===this.roster.hostUser)ws.sendRt({bhPong:data.bhPing,to:from});
        if(data?.bhPong && data.to===this.uid && from===this.roster.hostUser)this.rtt=Math.max(0,performance.now()-data.bhPong);
        rt?.(from,data);
      };
      this.rosterChanged(this.lobby._roster);
    }
    if(!ws){if(this.ws){sessionStorage.removeItem('bh_room');this.relay?.close();this.ws=null;}this.decorate();return;}
    if(!this.owner){this.profiles.set(this.uid,this.profile());ws.sendRt({bhHello:this.profile()});}
    if(this.uid!==this.roster.hostUser && (!this.lastPing || performance.now()-this.lastPing>1000)){this.lastPing=performance.now();ws.sendRt({bhPing:this.lastPing});}
    this.decorate();
    if(this.owner && ws._ws?.readyState>=2)this.lostHost();
    this.announceModelReady();
  }
  decorate(){
    const mode=document.querySelector('#mpl-mode');if(mode){
      mode.querySelector('.mpl-sub').textContent=t('coop');
      for(const [id,key] of [['mpl-solo','solo'],['mpl-quick','quick'],['mpl-create','create_room'],['mpl-join','join_room'],['mpl-mode-leave','close']]){const el=mode.querySelector('#'+id);if(el)el.textContent=t(key);}
      const input=mode.querySelector('#mpl-code');if(input)input.placeholder=t('room');
      const title=mode.querySelector('.mpl-card > .mpl-mini');if(title)title.textContent=t('rooms');
    }
    const card=document.querySelector('#mpl-lobby .mpl-card');if(!card)return;
    // The host runs the world, so it always hunts.
    if(this.watch && this.roster.hostUser===this.uid){this.setWatch(false);return;}
    card.querySelector('.mpl-sub').textContent=t('coop');
    card.querySelector('.mpl-room .mpl-mini').textContent=t('room');card.querySelector('#mpl-copy').textContent=t('copy_link');
    card.querySelector('#mpl-leave').textContent=t('leave');card.querySelector('#mpl-ready').textContent=t(this.lobby._iAmReady?'ready_cancel':'ready');
    let watch=card.querySelector('#bh-watch');
    if(!watch){watch=document.createElement('button');watch.id='bh-watch';watch.className='mpl-btn sec';watch.onclick=()=>this.setWatch(!this.watch);card.querySelector('#mpl-leave').before(watch);}
    watch.textContent=t(this.watch?'watch_play':'watch_only');watch.hidden=this.roster.hostUser===this.uid;
    card.querySelector('#mpl-ready').hidden=this.watch;
    const rows=card.querySelectorAll('#mpl-list .mpl-pl');this.roster.players.forEach((p,i)=>{const tag=rows[i]?.querySelector('.mpl-ready');if(tag&&this.profiles.get(p.user)?.watch){tag.textContent=t('watch_tag');tag.className='mpl-ready';}});
    card.querySelector('#mpl-start').textContent=t('begin');
    const hint=card.querySelector(':scope > .mpl-mini');if(hint)hint.hidden=true;
    for(const e of card.querySelectorAll('.mpl-ready'))if(e.classList.contains('on')||e.classList.contains('off'))e.textContent=t(e.classList.contains('on')?'ready':'waiting');
    for(const e of card.querySelectorAll('.mpl-host'))e.textContent=' 👑'+t('host');
    if(this.locked){card.querySelector('#mpl-ready').disabled=true;card.querySelector('#mpl-start').disabled=true;this.status('hunt_locked');return;}
    card.querySelector('#mpl-solo-start').hidden=true;
    // Quest selection is visible only to the host; guests may join any quest.
    let pick=card.querySelector('#bh-quest');
    if(!pick){pick=document.createElement('select');pick.id='bh-quest';pick.setAttribute('aria-label',t('tab_quest'));
      for(const q of [...QUESTS,...ELITE_QUESTS]){if(q.elite?!eliteOpen(q,this.save.clears):!questOpen(q,this.save.clears))continue;const o=document.createElement('option');o.value=q.id;o.textContent=(q.elite?t('elite_pre'):'')+t('mon_'+q.mon)+' · '+t('ch'+q.ch);pick.append(o);}pick.value=this.quest();this.selectedQuest=pick.value;pick.onchange=()=>{this.selectedQuest=pick.value;};card.querySelector('.mpl-room').after(pick);}
    pick.hidden=this.roster.hostUser!==this.uid;
    const compatible=this.roster.players.every(p=>this.profiles.get(p.user)?.v===VERSION);
    const hunters=this.hunters(),watchers=this.roster.players.length-hunters.length;
    const start=card.querySelector('#mpl-start');start.disabled=!(compatible && this.roster.hostUser===this.uid && hunters.length>=2 && hunters.length<=4 && hunters.filter(p=>p.user!==this.uid).every(p=>p.ready));if(compatible)this.lobby._setStatus(t('party')+': '+hunters.length+'/4'+(watchers?' · '+t('watch_tag')+' '+watchers:''));if(!compatible){start.disabled=true;this.status(this.roster.players.some(p=>this.profiles.has(p.user)&&this.profiles.get(p.user).v!==VERSION)?'version_mismatch':'connecting');}
  }
  rosterChanged(d){
    this.roster=d;
    if(this.pendingPlan && d.hostUser){const plan=this.pendingPlan;this.pendingPlan=null;this.begin(plan);}
    if(this.owner && (d.hostUser!==this.plan.host || !d.players.some(p=>p.user===this.plan.host)))this.lostHost();
    const ids=new Set(d.players.map(p=>p.user));
    if(this.owner && !this.owner.initialized && (!ids.has(this.uid) ||
      d.players.filter(p=>Object.hasOwn(this.plan.roster,p.user)).length<2))this.lostHost();
    for(const [id,r] of this.remotes)if(!ids.has(id)){r.H.root.removeFromParent();r.H.root.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());});r.label.remove();this.remotes.delete(id);this.owner?.rep.hunters.delete(id);}
    this.startLoadedWorld();
    if(this.world)this.world.worker.postMessage({type:'roster',ids:[...ids]});
    this.decorate();
  }
  started(){
    if(this.roster.hostUser!==this.uid)return;
    const players=this.hunters();
    if(players.length<2 || players.length>4 || players.some(p=>this.profiles.get(p.user)?.v!==VERSION)){this.status('version_mismatch');this.lobby.goToWaitingRoom();return;}
    const roster=Object.fromEntries(players.map(p=>[p.user,{name:p.nick||p.user,save:this.profiles.get(p.user).save}]));
    const plan={v:VERSION,id:crypto.randomUUID(),host:this.uid,quest:this.selectedQuest||this.quest(),roster,seed:crypto.getRandomValues(new Uint32Array(1))[0],size:rollSize(Math.random(),Math.random())};
    this.ws.sendAction({type:'BH_BEGIN',from:this.uid,plan,__snapshot:plan});this.begin(plan);
  }
  event(e){
    const a=e?.data;
    if(a?.type==='BH_BEGIN' && a.from===this.roster.hostUser)this.begin(a.plan);
    if(a?.type==='__resync' && a.__snapshot){if(!this.roster.hostUser)this.pendingPlan=a.__snapshot;else if(a.__snapshot.host===this.roster.hostUser)this.begin(a.__snapshot);}
  }
  begin(plan){
    if(plan?.v!==VERSION){this.status('version_mismatch');return;}
    if(plan.host!==this.roster.hostUser || this.plan?.id===plan.id)return;
    // Not in this hunt's roster (spectate only, or arrived after it began): watch it.
    if(!Object.hasOwn(plan.roster,this.uid)){this.spectate(plan);return;}
    let quest=questById(plan.quest);if(!quest)return;
    // Every hunter's sim and view take the plan's one monster size.
    quest={...quest,size:sizeRules(plan.size).size};
    this.stop();this.plan=plan;this.waitSince=performance.now();this.actions.clear();this.frames=[];
    this.owner=new GuestSession({quest,save:this.save,seed:crypto.getRandomValues(new Uint32Array(1))[0],hunt:plan.id,host:plan.host,uid:this.uid,
      transport:{sendState:p=>this.send(p,'state'),sendEvent:p=>this.send(p,'event'),isOpen:()=>this.lobby._ws?._ws?.readyState===1}});
    // A terminal full after refresh reuses settled loot before Sim.result can roll.
    try {const stored=sessionStorage.getItem('bh_reward:'+plan.id);if(stored&&stored!=='1')this.owner.sim.cachedResult=JSON.parse(stored).result;}catch(_) { /* legacy or unavailable storage */ }
    this.owner.seq=Date.now()*1000;
    this.owner.render=(h,dt)=>this.render(h,dt);
    this.modelIsReady=false;this.modelsReady=new Set();this.worldOptions=this.uid===plan.host?{quest,roster:plan.roster,seed:plan.seed,hunt:plan.id,host:plan.host}:null;
    /* Authority is not spawned until every current participant has its actor. */
    this.worldPackets=(p,channel)=>{
      this.packet(this.uid,p);this.bytes+=byteLength(p);
      if(channel==='state')this.relay.sendState(p);else this.relay.sendEvent(p,{final:p.type==='end'});
    };
    this.lobby._hideLobby();this.lobby._hideResult();this.start(plan.quest,this.owner);
    this.send(envelope('resync',plan.id,0,{}),'state');
  }
  spectate(plan){
    let quest=questById(plan.quest);if(!quest)return;
    quest={...quest,size:sizeRules(plan.size).size};
    this.stop();this.plan=plan;this.locked=false;this.actions.clear();this.frames=[];
    this.owner=new SpectatorSession({quest,save:this.save,hunt:plan.id,host:plan.host,uid:this.uid,
      request:()=>this.relay?.sendState(SpectatorSession.resyncPacket(plan.id))});
    this.owner.render=(h,dt)=>this.render(h,dt);
    this.lobby._hideLobby();this.lobby._hideResult();this.start(plan.quest,this.owner);
  }
  loadingConnected(){
    return !!(this.owner && !this.owner.disconnected && !this.owner.sim?.over && this.ws &&
      this.lobby._ws===this.ws && this.ws._ws?.readyState===1);
  }
  modelReady(session){
    if(!this.plan || session!==this.owner || session.spectator || !this.loadingConnected())return;
    this.modelIsReady=true;this.announceModelReady();
  }
  announceModelReady(){
    // rt authenticates the sender; reliable BH_EVENT.from is only nominal.
    // Retry on the existing 200ms cadence until authority confirms readiness.
    if(!this.modelIsReady || !this.loadingConnected() || this.owner.initialized || this.owner.spectator || !this.plan)return;
    const packet=envelope('modelReady',this.plan.id,0,{});
    // Only this actual local model callback may mark our own actor ready.
    this.modelsReady?.add(this.uid);this.startLoadedWorld();this.relay.sendState(packet);
  }
  startLoadedWorld(){
    if(this.world || !this.worldOptions || !this.modelsReady || !this.modelIsReady || !this.loadingConnected() ||
      this.uid!==this.plan.host || this.roster.hostUser!==this.plan.host)return;
    const ids=this.roster.players.map(p=>p.user).filter(id=>Object.hasOwn(this.plan.roster,id));
    if(ids.length<2){this.lostHost();return;}
    if(!ids.every(id=>this.modelsReady.has(id)))return;
    const roster=Object.fromEntries(ids.map(id=>[id,this.worldOptions.roster[id]]));
    this.world=new WorkerHost({...this.worldOptions,roster},this.worldPackets);
  }
  send(p,channel){
    this.bytes+=byteLength(p);this.world?.receive(this.uid,p);
    if(channel==='state')this.relay.sendState(p);else this.relay.sendEvent(p);
  }
  packet(from,p,channel){
    if(!p)return;
    if(p.type==='modelReady'){
      if(channel==='state' && this.loadingConnected() && this.plan && p.v===VERSION && p.hunt===this.plan.id && p.seq===0 && Object.hasOwn(this.plan.roster,from)){
        this.modelsReady?.add(from);this.startLoadedWorld();
      }return;
    }
    this.world?.receive(from,p);
    if(!this.owner || !Object.hasOwn(this.plan.roster,from))return;
    if(p.type==='hunterAction' && p.hunt===this.plan.id && p.v===VERSION && p.payload.id===from){
      if(!Number.isFinite(p.payload.startTick))return;const list=this.actions.get(from)||[];if(!list.length||p.seq>list.at(-1).seq){list.push(p);if(list.length>32)list.shift();this.actions.set(from,list);}
    }
    this.owner.receive(from,p,performance.now());
  }
  lostHost(){if(this.owner&&!this.owner.sim.over){this.modelIsReady=false;this.worldOptions=null;this.owner.initialized=true;this.owner.disconnected=true;const end=this.owner.pending.find(p=>p.type==='end')?.payload;if(end){this.owner.sim.time=end.time;this.owner.sim.carts=end.carts;this.owner.sim.m.broke={...end.broke};}this.owner.sim.finish(end?.win??false,0);}}
  render(h,dt){
    const o=this.owner,view=o.rep.clock.playTick;
    const hud=document.getElementById('party');hud.hidden=false;
    // A spectator has no hunter of its own; a hunter out of the hunt still lists.
    const rows=o.spectator?[]:[{id:this.uid,...h.p}],targets=[];
    for(const [id,b] of o.rep.hunters){
      if(!this.roster.players.some(p=>p.user===id))continue;
      const p=b.sample(view);if(!p)continue;
      let r=this.remotes.get(id);
      if(!r){const s=this.plan.roster[id].save,H=buildHunter(s.weapon,weaponLook(s,s.weapon),s.armor,wornDye(s));h.scene.add(H.root);
        const label=document.createElement('span');label.className='hunter-name';label.textContent=this.plan.roster[id].name;document.getElementById('names').append(label);
        r={H,label};this.remotes.set(id,r);}
      const a=this.actions.get(id)?.filter(a=>a.payload.startTick<=view).at(-1)?.payload;
      const start=a&&a.startTick<=view&&a.state===p.state?a.startTick:p.startTick;
      p.t=Math.max(0,(view-start)/60);p.walk=view/60*6;p.moving=r.last&&Math.hypot(p.x-r.last.x,p.z-r.last.z)>.0001?1:0;p.inv=0;p.clv=Math.min(3,p.t/(WTYPES[p.weapon].heavy.charge||1)*3);
      const W=WTYPES[p.weapon];p.cur=moveOf(W,a?.moveId);if(a?.moveId==='bat')p.combo=-2;else if(a?.moveId==='heavy')p.combo=-1;
      if(!p.cur)p.cur=W.light[0];
      h.syncHunter(p,r.H,dt,r);r.last={x:p.x,z:p.z};rows.push({id,...p});targets.push({id,x:p.x,z:p.z,dead:p.state==='dead'});
      const ndc=new THREE.Vector3(p.x,2.6,p.z).project(h.cam);r.label.hidden=ndc.z>1||Math.abs(ndc.x)>1||Math.abs(ndc.y)>1;
      r.label.style.left=(ndc.x*.5+.5)*h.r.domElement.clientWidth+'px';r.label.style.top=(-ndc.y*.5+.5)*h.r.domElement.clientHeight+'px';
    }
    this.updateWatch(h,!!(o.spectator||h.p.out),targets);
    // textContent prevents roster nicknames from becoming HTML.
    hud.replaceChildren();for(const p of rows){const row=document.createElement('div'),name=document.createElement('span'),bar=document.createElement('meter');name.textContent=this.plan.roster[p.id]?.name||p.id;bar.max=p.maxHp;bar.value=p.hp;row.append(name,bar);hud.append(row);}
    document.getElementById('latency').textContent=o.recovery?.phase==='hard'?t('syncing'):(o.disconnected||o.recovery)?t('connecting'):Math.round(this.uid===this.plan.host?0:(this.rtt||0))+' ms';
    this.frames.push({at:performance.now(),x:h.G.root.position.x,z:h.G.root.position.z,state:h.m.state,dt,fixedSteps:h.fixedSteps,visible:h.G.root.visible,hostTick:o.rep.world?.tick,playTick:view,ownerTick:h.sim.tick,phase:h.m.ak,attackTime:h.m.t,eventSeq:o.hostSeq,epoch:o.epoch,recovery:o.recovery?.phase??null,ownerCorrections:o.positionCorrections});if(this.frames.length>36000)this.frames.shift();
  }
  // Spectating: the camera follows one of the hunters, switched with the bar's
  // arrows or ←/→ (Q/E). Prefers someone still standing.
  updateWatch(h,on,targets){
    const bar=document.getElementById('watchBar');
    if(!on){if(this.watching)this.endWatch(h);return;}
    if(!this.watching){
      this.watching=true;document.body.classList.add('watching');if(bar)bar.hidden=false;
      if(!this.owner?.spectator)h.ui?.toast?.('watch_out','bad');
      const prev=document.getElementById('watchPrev'),next=document.getElementById('watchNext');
      if(prev)prev.onclick=()=>this.cycleWatch(-1);if(next)next.onclick=()=>this.cycleWatch(1);
    }
    this.watchTargets=targets;
    let cur=targets.find(q=>q.id===this.watchId);
    if(!cur || cur.dead && !this.watchPinned)cur=targets.find(q=>!q.dead)||cur||targets[0];
    if(cur && cur.id!==this.watchId){this.watchId=cur.id;this.watchPinned=false;}
    h.watch=cur?{x:cur.x,z:cur.z}:null;
    if(bar){document.getElementById('watchLabel').textContent=t('watching')+' · '+t('watch_keys');document.getElementById('watchName').textContent=cur?this.plan.roster[cur.id]?.name||cur.id:'…';}
  }
  cycleWatch(dir){
    const list=this.watchTargets||[];if(!list.length)return;
    const i=list.findIndex(q=>q.id===this.watchId);
    this.watchId=list[(i+dir+list.length)%list.length].id;this.watchPinned=true;
  }
  endWatch(h){
    this.watching=false;this.watchId=null;this.watchPinned=false;this.watchTargets=[];
    document.body?.classList.remove('watching');const bar=document.getElementById?.('watchBar');if(bar)bar.hidden=true;
    if(h)h.watch=null;
  }
  stop(){this.endWatch(null);this.modelIsReady=false;this.worldOptions=null;this.modelsReady=null;this.worldPackets=null;this.world?.close();this.world=null;this.owner=null;for(const r of this.remotes.values())r.label.remove();this.remotes.clear();document.getElementById('party').hidden=true;document.getElementById('latency').textContent='';}
  waiting(){this.stop();this.plan=null;this.lobby.goToWaitingRoom();this.decorate();}
  close(){sessionStorage.removeItem('bh_room');clearInterval(this.timer);removeEventListener('keydown',this.onWatchKey);this.stop();this.relay?.close();this.ws?.leave();this.lobby._hideLobby();this.lobby._hideModeSelect();this.lobby._hideResult();this.leave();}
}
