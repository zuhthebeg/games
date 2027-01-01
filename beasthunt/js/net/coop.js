import {safeLobby} from './safe-lobby.js?v=20261117mt1';
import * as THREE from 'three';
import {storyRows} from '../quest-board.js?v=20270101bh412';
import {PAIR,FORGE,QUESTS,ELITE_QUESTS,questById,WTYPES,moveOf,rollSize,sizeRules,weaponLook} from 'bh/data';
import {buildHunter} from 'bh/models';
import {wornDye} from '../dye.js?v=20270101bh412';
import {profileTrophy} from '../trophy.js?v=20270101bh412';
import {petOf} from '../pets.js?v=20270101bh412';
import {t} from 'bh/i18n';
import {GuestSession} from './guest.js?v=20270101bh412';
import {SpectatorSession} from './spectator.js?v=20270101bh412';
import {WorkerHost} from './worker-host.js?v=20270101bh412';
import {attachRelay} from './transport.js?v=20261117mt1';
import {VERSION,envelope,byteLength} from './protocol.js?v=20270101bh412';

// The dialog belongs to this lobby instance so a departure removes it too.
function mountInvite(overlay, url, code) {
  const row = overlay.querySelector('.mpl-room');
  const button = document.createElement('button');
  button.id = 'bh-qr'; button.type = 'button'; button.textContent = 'QR';
  button.setAttribute('aria-label', t('qr_invite'));
  button.setAttribute('aria-haspopup', 'dialog');
  row.append(button);
  const dialog = document.createElement('dialog');
  dialog.id = 'bh-qr-sheet';
  dialog.setAttribute('aria-labelledby', 'bh-qr-heading');
  dialog.innerHTML = '<strong id="bh-qr-heading"></strong><img alt="QR" hidden><b></b><div><button class="mpl-btn sec"></button><button class="mpl-btn" autofocus></button></div>';
  dialog.querySelector('strong').textContent = t('qr_invite');
  dialog.querySelector('b').textContent = code;
  const [copy, close] = dialog.querySelectorAll('button');
  copy.textContent = t('copy_link');
  copy.onclick = () => navigator.clipboard?.writeText
    ? navigator.clipboard.writeText(url).then(() => { copy.textContent = '✓'; }, () => prompt(t('copy_link'), url))
    : prompt(t('copy_link'), url);
  close.textContent = t('close');
  close.onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog && !dialog.matches(':hover')) dialog.close(); };
  overlay.append(dialog);
  const img = dialog.querySelector('img');
  button.onclick = () => {
    copy.textContent = t('copy_link');
    if (!img.src && window.qrcode) {
      const qr = window.qrcode(0, 'M');
      qr.addData(url); qr.make();
      img.src = qr.createDataURL(9); img.hidden = false;
    }
    if (!img.src) { prompt(t('copy_link'), url); return; }
    dialog.showModal();
  };
}

// Game-local adapter: the shared lobby/socket remain unmodified.
export class Coop {
  constructor({save,quest,start,leave,pair=false,equip,weaknessLabels}) {
    this.pair=pair;this.equip=equip;
    Object.assign(this,{save,quest,start,leave,weaknessLabels});
    this.profiles=new Map();this.actions=new Map();this.remotes=new Map();
    this.roster={players:[]};this.owner=null;this.world=null;this.plan=null;
    this.bytes=0;this.since=performance.now();this.frames=[];
    this.uid=sessionStorage.getItem('bh_uid') || crypto.randomUUID();sessionStorage.setItem('bh_uid',this.uid);
    // Spectate only: this tab joins the room but never enters a hunt's roster.
    this.watch=new URLSearchParams(location.search).get('watch')==='1'||sessionStorage.getItem('bh_watch')==='1';this.watchId=null;
    // After a hunt: hunts already finished here (never begun again), the host's offer of the
    // next hunt, this tab's answer to it, and members the host sent out of the room.
    this.done=new Set();this.offer=null;this.offerSeen=null;this.accepted=null;this.autoJoin=false;this.kicked=new Set();
    this.onWatchKey=e=>{if(!this.watching||e.repeat)return;if(e.key==='ArrowRight'||e.key==='e'||e.key==='E')this.cycleWatch(1);else if(e.key==='ArrowLeft'||e.key==='q'||e.key==='Q')this.cycleWatch(-1);};
    addEventListener('keydown',this.onWatchKey);
    this.lobby=safeLobby(new MultiplayerLobby({localInvite:mountInvite,gameType:'beasthunt',gameName:'BEAST HUNT',minPlayers:2,maxPlayers:4,
      room:new URLSearchParams(location.search).get('room')||sessionStorage.getItem('bh_room')||undefined,
      workerBase:'wss://relay-do-poc.zuhejbeg.workers.dev',userId:this.uid,getPlayerData:()=>this.profile(),
      onLeave:()=>this.close(),onLocal:()=>this.close(),
      onGameEvent:(type,e)=>{if(type==='event')this.event(e);}}));
    this.timer=setInterval(()=>this.service(),200);
  }
  profile(){return {v:VERSION,...(this.isHost() && this.selectedQuest ? {target:this.pair?'pair':this.selectedQuest}:{}),watch:this.watch,acc:this.accepted,save:{weapon:this.save.weapon,w:{...this.save.w},we:{...this.save.we},armor:this.save.armor,dye:this.save.dye,tro:{on:typeof this.save.tro?.on==='string'?this.save.tro.on:''},chm:{on:typeof this.save.chm?.on==='string'?this.save.chm.on:''},wp:structuredClone(this.save.wp||{}),ap:this.save.ap|0,...(this.save.res?{res:{...this.save.res}}:{}),...(typeof this.save.meal==='string'?{meal:this.save.meal}:{}),...this.petLoadout()}};}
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
        if(data?.bhHello){this.profiles.set(from,data.bhHello);if(from===this.roster.hostUser)this.hostTarget(data.bhHello.target);this.decorate();
          if(this.uid===this.roster.hostUser&&this.kicked?.has(from))ws.sendRt({bhKick:from});
          // Only a hunt still running is handed to a newcomer; a finished one is never begun again.
          else if(this.plan&&this.uid===this.plan.host&&this.owner&&!this.owner.sim?.over)ws.sendRt({bhPlan:this.plan,to:from});}
        if(data?.bhOffer && from===this.roster.hostUser)this.offered(data.bhOffer);
        if(data?.bhKick===this.uid && from===this.roster.hostUser){this.kickedOut();return;}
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
    if(this.uid===this.roster.hostUser && this.offer && !this.owner && performance.now()-(this.offerSent||0)>1000){this.offerSent=performance.now();ws.sendRt({bhOffer:this.offer});}
    this.autoStart();
    this.decorate();
    if(this.owner && ws._ws?.readyState>=2)this.lostHost();
    this.announceModelReady();
  }
  changeGear(k,id){
    const s=this.save,n=FORGE[id];
    if(this.owner||this.locked||this.watch||(!this.isHost()&&this.lobby._iAmReady)||
       !Object.hasOwn(WTYPES,k)||!n||!s.wo?.[k]?.includes(id))return false;
    s.weapon=k;s.we[k]=id;s.w[k]=n.rank;
    this.equip?.();this.autoAt=0;
    const profile=this.profile();this.profiles.set(this.uid,profile);
    this.lobby._ws?.sendRt({bhHello:profile});
    return true;
  }
  // Only the host chooses the quest. Resolve IDs against our own catalog,
  // even when the guest has not unlocked the monster or uses another language.
  // The co-op catalog is independent of both players' solo progress and gear.
  lobbyChoices(){
    return [
      {id:'pair',label:t('pair')+' · '+PAIR.map(id=>t('mon_'+questById(id).mon)).join(' → ')},
      ...[...QUESTS,...ELITE_QUESTS].map(q=>({
        id:q.id,label:this.targetName(q)+' · '+this.weakness(q)+' · '+t('ch'+q.ch)
      }))
    ];
  }
  lobbyTargets(){
    const id=this.isHost() ? (this.pair?'pair':this.selectedQuest) : this.profiles.get(this.roster.hostUser)?.target;
    return (id==='pair'?PAIR:[id]).map(questById).filter(Boolean);
  }
  targetName(q){return (q.elite?t('elite_pre'):'')+t('mon_'+q.mon);}
  weakness(q){
    const tags=this.weaknessLabels?.(q.mon);
    return tags?.length ? t('qi_elem')+' · '+tags.join('  ') : '';
  }
  filterMenu(card,pick){
    if(!this.save?.clears)return;
    let button=card.querySelector('#bh-unhunted');
    if(!this.isHost()){if(button)button.hidden=true;return;}
    const pending=storyRows('unhunted',QUESTS,this.save?.clears||{});
    if(!button){
      button=document.createElement('button');button.id='bh-unhunted';button.type='button';
      button.onclick=()=>{
        if(!this.isHost())return;
        this.unhunted=!this.unhunted;
        const list=storyRows('unhunted',QUESTS,this.save?.clears||{});
        if(this.unhunted && list.length && (this.pair||!list.some(q=>q.id===this.selectedQuest)))this.choose(list[0].id);
        else this.decorate();
      };
      card.querySelector('#bh-target').before(button);
    }
    if(!pending.length || this.pair || !pending.some(q=>q.id===this.selectedQuest))this.unhunted=false;
    button.hidden=false;button.disabled=!pending.length;
    const label=t('board_unhunted')+' '+pending.length;
    if(button.textContent!==label)button.textContent=label;
    button.setAttribute('aria-pressed',String(!!this.unhunted));
    const key=this.unhunted?pending.map(q=>q.id).join(':'):'all';
    if(pick.dataset.filter===key)return;
    pick.dataset.filter=key;
    const ids=new Set(pending.map(q=>q.id));
    const choices=this.lobbyChoices().filter(c=>!this.unhunted || ids.has(c.id));
    pick.replaceChildren(...choices.map(c=>new Option(c.label,c.id)));
    pick.value=this.pair?'pair':this.selectedQuest;
  }
  targetMenu(card,pick){
    let box=card.querySelector('#bh-target');
    if(!box){
      box=document.createElement('div');box.id='bh-target';
      const summary=document.createElement('div');summary.id='bh-target-info';
      summary.setAttribute('aria-live','polite');
      pick.before(box);box.append(summary,pick);
    }
    const list=this.lobbyTargets(),key=list.map(q=>q.id).join(':');
    box.hidden=!list.length && !this.isHost();
    box.classList.toggle('host',this.isHost());
    const summary=box.firstElementChild;
    // Lobby heartbeats must not replace focused controls or repeatedly announce the same hunt.
    if(summary.dataset.target===key)return;
    summary.dataset.target=key;summary.replaceChildren();
    for(const q of list){
      const row=document.createElement('div'),name=document.createElement('b'),weak=document.createElement('span');
      name.textContent=this.targetName(q);weak.textContent=this.weakness(q);
      row.append(name,weak);summary.append(row);
    }
    if(!list.length)summary.textContent=t('tab_quest');
  }
  gearMenu(card){
    let menu=card.querySelector('#bh-loadout');
    if(!menu){
      menu=document.createElement('select');menu.id='bh-loadout';
      menu.setAttribute('aria-label',t('equipment_pick'));
      for(const k of Object.keys(WTYPES)){
        const group=document.createElement('optgroup');group.label=t('w_'+k);
        const owned=(this.save.wo?.[k]||[]).filter(id=>FORGE[id]).slice().sort((a,b)=>FORGE[b].rank-FORGE[a].rank);
        for(const id of owned){
          const n=FORGE[id],o=document.createElement('option'),plus=this.save.wp?.[k]?.[id];
          o.value=k+':'+id;
          o.textContent=t('w_'+k)+' · '+(n.src?t('m_'+n.src):t('t_iron'))+' '+(n.elem==='none'?'':t('el_'+n.elem))+(plus?' +'+plus:'');
          group.append(o);
        }
        if(owned.length)menu.append(group);
      }
      menu.onchange=()=>{this.changeGear(...menu.value.split(':'));this.decorate();};
      card.querySelector('.mpl-room').after(menu);
    }
    menu.value=this.save.weapon+':'+this.save.we?.[this.save.weapon];
    menu.hidden=this.watch;
    menu.disabled=!!(this.owner||this.locked||this.autoAt||(!this.isHost()&&this.lobby._iAmReady));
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
    const rows=card.querySelectorAll('#mpl-list .mpl-pl'),amHost=this.roster.hostUser===this.uid;this.roster.players.forEach((p,i)=>{const row=rows[i],tag=row?.querySelector('.mpl-ready');if(tag&&this.profiles.get(p.user)?.watch){tag.textContent=t('watch_tag');tag.className='mpl-ready';}
      // The host may send anyone else out of the room.
      if(row&&amHost&&p.user!==this.uid&&!row.querySelector('.bh-kick')){const k=document.createElement('button');k.className='bh-kick';k.textContent=t('kick');k.style.cssText='margin-left:6px;padding:3px 8px;border:0;border-radius:8px;background:#5a2632;color:#ffd0d8;font-size:.68rem;font-weight:700;cursor:pointer';k.onclick=()=>this.kick(p.user);row.append(k);}});
    card.querySelector('#mpl-start').textContent=t('begin');
    const hint=card.querySelector(':scope > .mpl-mini');if(hint)hint.hidden=true;
    for(const e of card.querySelectorAll('.mpl-ready'))if(e.classList.contains('on')||e.classList.contains('off'))e.textContent=t(e.classList.contains('on')?'ready':'waiting');
    for(const e of card.querySelectorAll('.mpl-host'))e.textContent=' 👑'+t('host');
    if(this.locked){card.querySelector('#mpl-ready').disabled=true;card.querySelector('#mpl-start').disabled=true;this.status('hunt_locked');return;}
    card.querySelector('#mpl-solo-start').hidden=true;
    if(this.save?.wo)this.gearMenu(card);
    // Quest selection is visible only to the host; guests may join any quest.
    let pick=card.querySelector('#bh-quest');
    if(!pick){pick=document.createElement('select');pick.id='bh-quest';pick.setAttribute('aria-label',t('tab_quest'));
      for(const {id,label} of this.lobbyChoices()){
        const option=document.createElement('option');
        option.value=id;option.textContent=label;pick.append(option);
      }
      pick.value=this.pair?'pair':this.selectedQuest||this.quest();
      this.selectedQuest=this.pair?PAIR[0]:pick.value;
      pick.onchange=()=>{
        if(!this.isHost())return;
        this.pair=pick.value==='pair';this.selectedQuest=this.pair?PAIR[0]:pick.value;
        // After a hunt a new pick only shows the monster; the party is asked when the host presses start.
        this.choose(this.selectedQuest,this.pair);
      };card.querySelector('.mpl-room').after(pick);}
    pick.hidden=this.roster.hostUser!==this.uid;if(this.selectedQuest)pick.value=this.pair?'pair':this.selectedQuest;
    this.targetMenu(card,pick);this.filterMenu(card,pick);
    const compatible=this.roster.players.every(p=>this.profiles.get(p.user)?.v===VERSION);
    const hunters=this.hunters(),watchers=this.roster.players.length-hunters.length;
    this.hookStart();const start=card.querySelector('#mpl-start');start.disabled=!(compatible && this.roster.hostUser===this.uid && hunters.length>=2 && (this.done?.size || hunters.filter(p=>p.user!==this.uid).every(p=>p.ready)));if(compatible)this.lobby._setStatus(this.offerNote&&amHost?t(this.offerNote):t('party')+': '+Math.min(4,hunters.length)+'/4'+(watchers||hunters.length>4?' · '+t('watch_tag')+' '+(watchers+Math.max(0,hunters.length-4)):''));if(!compatible){start.disabled=true;this.status(this.roster.players.some(p=>this.profiles.has(p.user)&&this.profiles.get(p.user).v!==VERSION)?'version_mismatch':'connecting');}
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
    // The host and up to three ready hunters go; anyone else in the room watches this hunt.
    const players=this.hunters().filter(p=>p.user===this.roster.hostUser||p.ready).sort((a,b)=>(b.user===this.roster.hostUser)-(a.user===this.roster.hostUser)).slice(0,4);
    this.offer=null;this.offerNote=null;this.autoAt=0;
    if(players.length<2 || players.length>4 || players.some(p=>this.profiles.get(p.user)?.v!==VERSION)){this.status('version_mismatch');this.lobby.goToWaitingRoom();return;}
    const roster=Object.fromEntries(players.map(p=>[p.user,{name:p.nick||p.user,save:this.profiles.get(p.user).save}]));
    const plan={v:VERSION,id:crypto.randomUUID(),host:this.uid,paired:!!this.pair,quest:this.selectedQuest||this.quest(),roster,seed:crypto.getRandomValues(new Uint32Array(1))[0],size:rollSize(Math.random(),Math.random())};
    this.ws.sendAction({type:'BH_BEGIN',from:this.uid,plan,__snapshot:plan});this.begin(plan);
  }
  event(e){
    const a=e?.data;
    if(a?.type==='BH_BEGIN' && a.from===this.roster.hostUser)this.begin(a.plan);
    if(a?.type==='__resync' && a.__snapshot){if(!this.roster.hostUser)this.pendingPlan=a.__snapshot;else if(a.__snapshot.host===this.roster.hostUser)this.begin(a.__snapshot);}
  }
  begin(plan){
    if(plan?.v!==VERSION){this.status('version_mismatch');return;}
    if(plan.host!==this.roster.hostUser || this.plan?.id===plan.id || this.done?.has(plan.id))return;
    // Not in this hunt's roster (spectate only, or arrived after it began): watch it.
    if(!Object.hasOwn(plan.roster,this.uid)){this.spectate(plan);return;}
    let quest=questById(plan.quest);if(!quest)return;
    this.nextRound();
    // Every hunter's sim and view take the plan's one monster size.
    quest={...quest,size:sizeRules(plan.size).size};
    this.stop();this.plan=plan;this.waitSince=performance.now();this.actions.clear();this.frames=[];
    this.owner=new GuestSession({quest,save:this.save,seed:crypto.getRandomValues(new Uint32Array(1))[0],hunt:plan.id,host:plan.host,uid:this.uid,
      transport:{sendState:p=>this.send(p,'state'),sendEvent:p=>this.send(p,'event'),isOpen:()=>this.lobby._ws?._ws?.readyState===1}});
    // A terminal full after refresh reuses settled loot before Sim.result can roll.
    try {const stored=sessionStorage.getItem('bh_reward:'+plan.id);if(stored&&stored!=='1')this.owner.sim.cachedResult=JSON.parse(stored).result;}catch(_) { /* legacy or unavailable storage */ }
    this.owner.seq=Date.now()*1000;
    this.owner.paired=!!plan.paired;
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
    this.nextRound();
    quest={...quest,size:sizeRules(plan.size).size};
    this.stop();this.plan=plan;this.locked=false;this.actions.clear();this.frames=[];
    this.owner=new SpectatorSession({quest,save:this.save,hunt:plan.id,host:plan.host,uid:this.uid,
      request:()=>this.relay?.sendState(SpectatorSession.resyncPacket(plan.id))});
    this.owner.paired=!!plan.paired;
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
      if(!r){const s=this.plan.roster[id].save,H=buildHunter(s.weapon,weaponLook(s,s.weapon),s.armor,wornDye(s),profileTrophy(s));h.scene.add(H.root);
        const label=document.createElement('span');label.className='hunter-name';label.textContent=this.plan.roster[id].name;document.getElementById('names').append(label);
        r={H,label};this.remotes.set(id,r);}
      const a=this.actions.get(id)?.filter(a=>a.payload.startTick<=view).at(-1)?.payload;
      const start=a&&a.startTick<=view&&a.state===p.state?a.startTick:p.startTick;
      p.t=Math.max(0,(view-start)/60);p.walk=view/60*6;p.moving=r.last&&Math.hypot(p.x-r.last.x,p.z-r.last.z)>.0001?1:0;p.inv=0;p.clv=Math.min(3,p.t/(WTYPES[p.weapon].dance?.charge||WTYPES[p.weapon].heavy.charge||1)*3);
      const W=WTYPES[p.weapon];p.cur=moveOf(W,a?.moveId);if(a?.moveId==='dance')p.combo=-3;else if(a?.moveId==='bat')p.combo=-2;else if(a?.moveId==='heavy'||a?.moveId==='heavyFull'||(a?.moveId==='counter'||a?.moveId==='powerCounter')||a?.moveId==='riposte'||a?.moveId==='drawCounter')p.combo=-1;else if(/^light:[0-9]+$/.test(a?.moveId||''))p.combo=Number(a.moveId.slice(6));
      if((a?.moveId==='counter'||a?.moveId==='powerCounter')&&p.state==='atk'){p.counter=true;if(p.weapon==='hm')p.frac=1;}
      if(a?.moveId==='rollshot'&&p.state==='roll')p.rollShot={yaw:a.shotYaw,stage:3};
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
  waiting(){
    this.stop();this.plan=null;this.lobby.goToWaitingRoom();
    // Someone who already said yes to the host's next hunt (or a spectator joining it) stays ready.
    const ready=this.watch||this.autoJoin||!!(this.accepted&&this.accepted===this.offerSeen?.id);if(!this.isHost())this.setReady(ready);
    if(this.offerSeen&&!ready)this.showOffer();this.decorate();
  }
  setReady(on){this.lobby._iAmReady=on;const ws=this.lobby._ws?._ws;if(ws?.readyState===1)ws.send(JSON.stringify({type:'ready',ready:on}));this.lobby._syncLobby?.();}
  isHost(){return !!this.roster.hostUser&&this.roster.hostUser===this.uid;}
  // A hunt ended here (result shown). Spectators join the next hunt without a ready step;
  // a hunter's old ready flag is cleared so the next hunt waits for an answer.
  ended(){
    if(this.plan?.id)this.done.add(this.plan.id);
    if(this.owner?.spectator||this.watch){this.autoJoin=true;this.watch=false;sessionStorage.removeItem('bh_watch');this.profiles.set(this.uid,this.profile());this.setReady(true);}
    else if(!this.isHost())this.setReady(false);
    if(this.offerSeen&&this.offerSeen.id!==this.accepted)this.offered(this.offerSeen,true);
  }
  // Host: offer the party the next hunt. A new pick replaces the old offer and asks again.
  propose(quest,pair=false){
    if(!this.isHost())return;
    this.pair=pair;this.selectedQuest=quest;this.offer={id:crypto.randomUUID().slice(0,8),quest,...(pair?{pair:true}:{})};this.offerSent=0;this.autoAt=0;this.offerNote='offer_sent';
    const pick=document.getElementById('bh-quest');if(pick)pick.value=quest;this.decorate();
  }
  pickNext(){if(this.isHost()){this.offer=null;this.autoAt=0;this.offerNote='offer_pick';this.decorate();}}
  // Host: choosing a monster only shows it to the party (guests can still change gear);
  // nothing is asked until the host presses start.
  choose(quest,pair=false){
    if(!this.isHost())return;
    this.pair=pair;this.selectedQuest=quest;this.offer=null;this.autoAt=0;this.offerNote=this.done?.size?'offer_pick':null;
    const pick=document.getElementById?.('bh-quest');if(pick)pick.value=pair?'pair':quest;
    this.profiles.set(this.uid,this.profile());this.lobby._ws?.sendRt({bhHello:this.profile()});this.decorate();
  }
  // Host pressed start. Before any hunt, or when every hunter is already ready, it starts as usual;
  // after a hunt it first sends the offer, and the hunt starts once everyone accepts.
  startPressed(){
    if(!this.isHost()||!this.done?.size)return true;
    const others=this.hunters().filter(p=>p.user!==this.uid);
    if(!this.offer&&others.length&&others.every(p=>p.ready))return true;
    if(this.offer&&this.offer.quest===this.selectedQuest&&!!this.offer.pair===!!this.pair)this.offerSent=0;
    else this.propose(this.selectedQuest,this.pair);
    return false;
  }
  hookStart(){
    if(this.startHooked||typeof document==='undefined'||!document.addEventListener)return;this.startHooked=true;
    document.addEventListener('click',e=>{if(e.target?.closest?.('#mpl-start')&&!this.startPressed()){e.preventDefault();e.stopImmediatePropagation();}},true);
  }
  // Guest: the host picked another monster after offering one; that offer, and a yes to it, no longer stand.
  hostTarget(target){
    const o=this.offerSeen;if(this.isHost()||!o||!target||target===(o.pair?'pair':o.quest))return;
    if(this.accepted===o.id&&!this.watch&&!this.autoJoin)this.setReady(false);
    this.offerSeen=null;this.accepted=null;this.hideOffer();
  }
  // Host: once every hunter in the room has said yes to the offer, the hunt starts by itself.
  autoStart(){
    if(!this.offer||!this.isHost()||this.owner||!document.getElementById?.('mpl-lobby'))return;
    const others=this.hunters().filter(p=>p.user!==this.uid);
    const all=others.length>=1&&others.every(p=>p.ready&&this.profiles.get(p.user)?.acc===this.offer.id);
    if(!all){if(this.autoAt){this.autoAt=0;this.offerNote='offer_sent';}return;}
    const now=performance.now();if(!this.autoAt){this.autoAt=now+1500;this.offerNote='offer_go';return;}
    if(now>=this.autoAt){this.autoAt=0;this.offerNote=null;this.lobby._setStatus?.(t('offer_go'));this.lobby._ws?.start({fillAI:false});}
  }
  // Guest: the host offered the next hunt.
  offered(o,again){
    if(!o||typeof o.id!=='string'||!questById(o.quest))return;
    if(this.owner&&!this.owner.sim?.over)return;
    if(!again&&this.offerSeen?.id===o.id)return;
    this.offerSeen=o;
    if(this.autoJoin){this.answer(true);return;}
    if(this.accepted!==o.id)this.showOffer();
  }
  answer(yes){
    const o=this.offerSeen;if(!o)return;this.hideOffer();
    if(yes){this.accepted=o.id;if(this.watch){this.watch=false;sessionStorage.removeItem('bh_watch');}this.profiles.set(this.uid,this.profile());this.lobby._ws?.sendRt({bhHello:this.profile()});this.setReady(true);this.showOffer(true);}
    else{this.accepted=null;this.setWatch(true);}
    this.decorate();
  }
  showOffer(waiting){
    const o=this.offerSeen;if(!o||typeof document==='undefined'||!document.body)return;
    let el=document.getElementById('bh-offer');
    if(!el){el=document.createElement('div');el.id='bh-offer';el.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99995;width:min(92vw,360px);background:#161d2c;border:1px solid #36507a;border-radius:16px;padding:14px 16px;color:#eef;font-family:system-ui,sans-serif;box-shadow:0 10px 32px rgba(0,0,0,.55);text-align:center';document.body.append(el);}
    const q=questById(o.quest);el.replaceChildren();
    const h=document.createElement('div');h.style.cssText='font-size:.78rem;color:#9fb0cc;margin-bottom:4px';h.textContent=t(waiting?'offer_waiting':'offer_title');
    const name=document.createElement('div');name.style.cssText='font-size:1.15rem;font-weight:800;color:#ffd76a;margin-bottom:10px';name.style.whiteSpace='pre-line';
    name.textContent=(o.pair===true && q.id===PAIR[0]?PAIR.map(questById):[q]).map(mon=>[this.targetName(mon),this.weakness(mon)].filter(Boolean).join(' · ')).join('\n');
    el.append(h,name);
    if(waiting){setTimeout(()=>{if(document.getElementById('bh-offer')===el&&this.accepted===o.id)el.remove();},2600);return;}
    const row=document.createElement('div');row.style.cssText='display:flex;gap:8px';
    for(const [key,yes] of [['offer_accept',true],['offer_decline',false]]){const b=document.createElement('button');b.textContent=t(key);b.style.cssText='flex:1;padding:12px;border:0;border-radius:11px;font-weight:800;font-size:.95rem;cursor:pointer;'+(yes?'background:#23c552;color:#06210f':'background:#27324a;color:#cdd8ef');b.onclick=()=>this.answer(yes);row.append(b);}
    el.append(row);
  }
  // A new hunt began: the last offer and its answers are spent.
  nextRound(){this.hideOffer();this.offerSeen=null;this.accepted=null;this.autoJoin=false;}
  hideOffer(){if(typeof document!=='undefined')document.getElementById?.('bh-offer')?.remove();}
  kick(user){
    if(!this.isHost()||user===this.uid)return;
    this.kicked.add(user);this.lobby._ws?.sendRt({bhKick:user});this.lobby._setStatus(t('kicked_sent'));
  }
  kickedOut(){
    this.hideOffer();this.close();
    const n=document.createElement('div');n.textContent=t('kicked');n.style.cssText='position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:99996;background:#5a2632;color:#fff;padding:10px 16px;border-radius:12px;font-family:system-ui,sans-serif;font-weight:700';document.body.append(n);setTimeout(()=>n.remove(),4000);
  }
  close(){this.hideOffer();sessionStorage.removeItem('bh_room');clearInterval(this.timer);removeEventListener('keydown',this.onWatchKey);this.stop();this.relay?.close();this.ws?.leave();this.lobby._hideLobby();this.lobby._hideModeSelect();this.lobby._hideResult();this.leave();}
}
