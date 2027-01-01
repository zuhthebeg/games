import { WTYPES, BOW_ROLL_MV, ATK, DMG_SCALE, moveOf, biteTicks, plusAtk, shellCapacity } from '../data.js?v=20270101bh411';
// Nodes a heavy tap opens with from neutral (no prior strike): GS B chop (6)
// and rising cut (3), the lance shell blast (3) (2026-12-21).
const opener=(w,node)=>w==='gs'&&(node===6||node===3)||w==='ln'&&node===3;
const finite=n=>typeof n==='number' && Number.isFinite(n);
const normal=(W,node)=>W?.light[node]||W?.combo?.moves[node];
const lane=(from,weapon)=>JSON.stringify([from,weapon]);
const interrupts=new Set(['roll','charge','guard','drink','hit','down','stun','dead']);
// 9 ticks normal grace + 6 ticks (100ms) view-tick/TCP-burst slack.
// These are playback bounds, never an arrival-time cooldown.
const CHAIN_GRACE=9, CHAIN_SLACK=6;
// Melee claims chain hit to hit: a stage that lands later in its own swing than the
// one before it (GS rising cut -> lift) may arrive up to that much later.
const spacing=a=>Math.floor((a.multi>1?(a.h1-a.h0)/(a.multi-1):a.dur*.65)*60);
// Contact-to-contact floor from one melee move to the next: the next may start at 65% of
// the first, and each lands at its own h0. A combo that steps from a slow-landing move
// into a quick one (GS 1.1s -> light) lands sooner than 65% of the first move's length,
// so take the smaller of the two floors. Bow claims carry start ticks and keep spacing().
const gap=(a,b)=>a.shot||b.shot?spacing(a):Math.min(spacing(a),Math.floor(Math.max(0,a.dur*.65-a.h0+b.h0)*60));
export class HitClaims {
  constructor(hunt=null) {
    this.hunt=hunt;this.history=[];this.sequences=new Map();this.moves=new Map();this.shots=new Map();
    this.chains=new Map();this.pending=new Map();this.observed=new Map();this.floors=new Map();
    this.actions=new Map();this.actionChains=new Map();this.actionSeq=new Map();
    this.dualCharge=new Map();this.parryStart=new Map();this.spinActions=new Map();this.magazines=new Map();this.launchSeq=new Map();this.projectiles=new Map();
    this.accepted=0;this.rejected=0;this.reasons={};this.schemaDetails={};
  }
  reset(from,tick) {
    this.spinActions.delete(from);
    for(const weapon of Object.keys(WTYPES)){const key=lane(from,weapon);this.chains.delete(key);this.pending.delete(key);this.actionChains.delete(key);}
    this.floors.set(from,Math.max(tick,this.floors.get(from)??-Infinity));
    // Cadence identities survive interruption: rolling is not a rate-limit bypass.
  }
  observe(player,sim) {
    const prev=this.observed.get(player.id);
    if(prev && (prev.weapon!==player.weapon || prev.state!==player.state && interrupts.has(player.state)))this.reset(player.id,sim.tick);
    this.observed.set(player.id,{weapon:player.weapon,state:player.state});
  }
  observeAction(from,event,seq,player,sim) {
    if(!event||event.id!==from||!Number.isSafeInteger(seq)||seq<0||seq<=(this.actionSeq.get(from)??-1)||
      !Number.isSafeInteger(event.startTick)||event.startTick>sim.tick||event.startTick<sim.tick-60)return false;
    this.actionSeq.set(from,seq);
    if(event.state==='charge' && player?.weapon==='hm' && event.moveId==='spin'){
      if(event.startTick<(this.floors.get(from)??-Infinity))return false;
      this.reset(from,event.startTick);this.spinActions.set(from,{tick:event.startTick,last:-Infinity,hits:0,spent:0});return true;
    }
    if(event.state==='roll' && player?.weapon==='bow' && event.moveId==='rollshot'){
      const key=lane(from,'bow'),previous=(this.actions.get(key)||[]).filter(a=>a.node>=0&&a.node<3&&a.move.shot).at(-1);
      if(!previous || this.actionChains.get(key)?.tick!==previous.tick || !(player.state==='atk'||player.state==='roll'&&player.ownerStateStartTick===event.startTick) || previous.tick<(this.floors.get(from)??-Infinity) || previous.usedRoll || event.startTick-previous.tick<Math.ceil(Math.max(previous.move.dur*.7,previous.move.h1)*60) || event.startTick-previous.tick>Math.ceil(previous.move.dur*60)+CHAIN_SLACK)return false;
      const actions=this.actions.get(key)||[];
      if(actions.some(a=>a.rollshot&&event.startTick-a.tick<48) || !(player.st>=WTYPES.bow.rollCost))return false;
      previous.usedRoll=true;player.st-=WTYPES.bow.rollCost;
      this.reset(from,event.startTick);actions.push({tick:event.startTick,node:-1,move:{...WTYPES.bow.rollshot,mv:BOW_ROLL_MV[previous.node]},id:'rollshot',rollshot:true,stage:previous.node+1});this.actions.set(key,actions.slice(-16));return true;
    }
    let drawTicks,replaceDraw=false;
    if(player.weapon==='kt'){
      const prior=this.parryStart.get(from);
      this.parryStart.delete(from);
      if(event.state==='guard'||event.state==='charge'){
        this.parryStart.set(from,{tick:event.startTick,state:event.state});
        this.reset(from,event.startTick);return true;
      }
      if(event.state==='atk'){
        const elapsed=event.startTick-prior?.tick;
        if(event.moveId==='riposte' && (prior?.state!=='guard'||elapsed<1||elapsed>Math.ceil(WTYPES.kt.parry.close*60)+2))return false;
        if(event.moveId==='drawCounter'){
          // A release-frame intercept can arrive directly from charge.
          // Later intercepts replace one unspent heavy in the same lane.
          if(prior?.state==='charge' && elapsed>=0)drawTicks=elapsed;
          else if(prior?.state==='draw' && elapsed>=0 && elapsed<Math.ceil(WTYPES.kt.heavy.h0*60)){
            drawTicks=prior.held;replaceDraw=true;
          }else return false;
        }
        if(event.moveId==='heavy'){
          if(prior?.state!=='charge'||elapsed<0)return false;
          drawTicks=elapsed;
        }
      }
    }
    if(player.weapon==='db' && event.state==='charge'){
      this.reset(from,event.startTick);this.dualCharge.set(from,event.startTick);return true;
    }
    if(player.weapon==='db' && !(event.state==='atk'&&event.moveId==='dance'))this.dualCharge?.delete(from);
    if(interrupts.has(event.state)){this.reset(from,event.startTick);return true;}
    if(event.state!=='atk'){if(event.state==='idle')this.spinActions.delete(from);return event.state==='idle';}
    const W=WTYPES[player.weapon],id=event.moveId;
    const node=typeof id==='string'&&/^light:[0-9]+$/.test(id)?Number(id.slice(6)):-1;
    const move=moveOf(W,id);
    if(!move)return false;
    if(id==='dance'){
      // A running flurry (2026-12-21) starts its next round as the last one ends, with no new charge.
      const start=this.dualCharge?.get(from),last=(this.actions.get(lane(from,player.weapon))||[]).at(-1),gap=last?event.startTick-last.tick:-1;
      const loop=last?.id==='dance' && gap>=Math.floor(move.dur*60)-2 && gap<=Math.ceil(move.dur*60)+CHAIN_SLACK+(move.multi||1)*2;
      if(!loop && (start==null || event.startTick-start<Math.floor(move.charge*60)-2))return false;
      this.dualCharge.delete(from);
    }
    const key=lane(from,player.weapon),tick=event.startTick;
    const actions=(this.actions.get(key)||[]).filter(a=>a.tick>=sim.tick-180);
    if(replaceDraw){
      const last=actions.at(-1);
      if(last?.id!=='heavy'||last.hits||last.tick!==this.floors.get(from))return false;
      actions.pop();
    }
    if(actions.some(a=>tick-a.tick<Math.floor(a.move.dur*.65*60)))return false;
    const prev=this.actionChains.get(key),delta=prev?tick-prev.tick:Infinity;
    if(node>0 && !opener(player.weapon,node)){
      const next=prev&&(W.combo?W.combo.next[prev.node]:[(prev.node+1)%W.light.length]);
      if(!prev||!next.includes(node)||delta<Math.floor(prev.move.dur*.65*60)||
        delta>Math.ceil(prev.move.dur*60)+biteTicks(player.weapon,prev.node)+CHAIN_GRACE+CHAIN_SLACK)return false;
    }
    if(tick<(this.floors.get(from)??-Infinity))return false;
    if(player.weapon==='ln'){
      const ammo=this.magazine(player,sim,tick).ammo;
      if(move.shell && ammo<=0 || node===7 && ammo>0)return false;
    }
    let charge=null;
    if(id==='bat'){
      charge=this.spinActions.get(from);
      if(!charge || tick-charge.tick<Math.ceil(W.heavy.spinAt*60))return false;
      const frac=Math.max(0,Math.min(1,((tick-charge.tick)/60-W.heavy.spinAt)/W.bat.spinFull));
      charge={...charge,base:W.bat.mv0+(W.bat.mv1-W.bat.mv0)*Math.pow(frac,1.3),frac};
    }
    // The lance blast spends its shell when it starts, as the sim does (2026-12-21).
    if(player.weapon==='ln' && move.blast){const m=this.magazine(player,sim,tick);m.ammo--;m.at=tick;if(!m.next)m.next=tick+180;this.magazines.set(lane(player.id,player.weapon),m);this.syncMagazine(player,sim);}
    if(id==='drawCounter'||id==='riposte'||id==='dance'||id==='heavy'||id==='heavyFull'||id==='counter'||id==='powerCounter'||id==='bat')this.reset(from,tick);
    else this.actionChains.set(key,{tick,node,move});
    // Already validated launches survive a later interruption, unlike authority
    // to START the next stage. In-flight arrows are not cancelled by rolling.
    if(player.weapon==='kt'&&id==='heavy')this.parryStart.set(from,{state:'draw',tick,held:drawTicks});
    const rated=drawTicks===undefined?move:{...move,mv:move.mv0+(move.mv1-move.mv0)*Math.pow(Math.min(1,(drawTicks+2)/(60*move.charge)),1.3)};
    actions.push({tick,node,move:rated,id,...(charge?{charge}: {})});this.actions.set(key,actions.slice(-16));return true;
  }
  // Canonical ledger advances only at reliable launches. Readbacks project it
  // to the world tick, so delayed launches cannot borrow a future recharge.
  magazine(player,sim,tick=sim.tick) {
    const cap=shellCapacity(player),key=lane(player.id,player.weapon);
    if(!this.magazines.has(key))this.magazines.set(key,{ammo:player.shellAmmo??cap,next:player.shellReloadAt>0?sim.tick+Math.round((player.shellReloadAt-sim.clock)*60):0,at:sim.tick});
    const m={...this.magazines.get(key)};
    while(m.next>0 && m.next<=tick && m.ammo<cap){m.ammo++;m.next=m.ammo<cap?m.next+180:0;}
    return m;
  }
  syncMagazine(player,sim) {
    if(player.weapon!=='ln')return;
    const m=this.magazine(player,sim);
    player.shellAmmo=m.ammo;player.shellReloadAt=m.next>0?sim.clock+(m.next-sim.tick)/60:0;
  }
  observeLaunch(from,event,seq,player,sim) {
    if(!event || !player || event.id!==from || !Number.isSafeInteger(seq) || seq<=(this.launchSeq.get(from)??-1) ||
      !Number.isSafeInteger(event.actionTick) || !Number.isSafeInteger(event.launchTick) || !Number.isSafeInteger(event.projectileId) || event.projectileId<1 ||
      event.launchTick>sim.tick || event.launchTick<sim.tick-60)return false;
    this.launchSeq.set(from,seq);
    const key=lane(from,player.weapon),actions=this.actions.get(key)||[],action=actions.find(a=>a.tick===event.actionTick&&a.id===event.moveId);
    if(!action || !(action.move.shell||action.rollshot) || action.launch || action.tick<(this.floors.get(from)??-Infinity) ||
      event.launchTick-action.tick<Math.floor(action.move.h0*60) || event.launchTick-action.tick>Math.ceil(action.move.h1*60)+CHAIN_SLACK)return false;
    const ids=this.projectiles.get(from)||[];
    if(ids.some(p=>p.id===event.projectileId))return false;
    if(action.move.shell){
      const m=this.magazine(player,sim,event.launchTick);
      if(event.launchTick<m.at || m.ammo<=0)return false;
      m.ammo--;m.at=event.launchTick;if(!m.next)m.next=event.launchTick+180;
      this.magazines.set(key,m);this.syncMagazine(player,sim);
    }
    action.launch={id:event.projectileId,tick:event.launchTick};
    this.projectiles.set(from,[...ids.filter(p=>p.tick>=sim.tick-180),{id:event.projectileId,tick:event.launchTick}].slice(-32));
    return true;
  }
  record(sim) {
    for(const p of sim.players){this.observe(p,sim);this.syncMagazine(p,sim);}
    this.history.push({tick:sim.tick,parts:(sim.hitParts?sim.hitParts():sim.mParts()).map(p=>({...p}))});
    while(this.history.length && this.history[0].tick<sim.tick-60)this.history.shift();
    for(const [key,list] of this.pending){const live=list.filter(c=>c.hostTick>=sim.tick-60);if(live.length)this.pending.set(key,live);else this.pending.delete(key);}
  }
  validate(from,c,player,sim) {
    const no=reason=>{this.rejected++;this.reasons[reason]=(this.reasons[reason]??0)+1;return {ok:false,reason};};
    if(!c || !player || player.id!==from || !Number.isSafeInteger(c.seq) || c.seq<0)return no('schema');
    if(c.seq<=(this.sequences.get(from)??-1))return no('duplicate');
    this.sequences.set(from,c.seq);this.observe(player,sim);
    const hit=this.check(from,c,player,sim);
    const key=lane(from,player.weapon);
    if(!hit.ok){
      // A newer short-flight arrow can hit before its predecessor. Retain at
      // most eight inert claims for one history window, never apply HP until
      // an accepted predecessor proves the chain. Sequence admission is ONCE.
      if(hit.reason==='chain' && player.weapon==='bow' && !interrupts.has(player.state) && c.actionTick>=(this.floors.get(from)??-Infinity)){
        const list=(this.pending.get(key)||[]).filter(p=>p.hostTick>=sim.tick-60);
        if(list.length<8)this.pending.set(key,[...list,{...c}]);
      }
      return no(hit.reason);
    }
    const ready=[];
    // Accepted predecessors, not retries from the wire, unlock inert arrows.
    let progress=true;
    while(progress){
      progress=false;
      const list=(this.pending.get(key)||[]).sort((a,b)=>a.actionTick-b.actionTick);
      this.pending.delete(key);
      for(const pending of list){
        const next=this.check(from,pending,player,sim);
        if(next.ok){ready.push(next);progress=true;}
        else if(next.reason==='chain' && pending.hostTick>=sim.tick-60)this.pending.set(key,[...(this.pending.get(key)||[]),pending]);
      }
    }
    return {...hit,ready};
  }
  check(from,c,player,sim) {
    const no=reason=>({ok:false,reason});
    if(sim.over || sim.m.state==='dead')return no('dead');
    if(!finite(c.hostTick) || c.hostTick>sim.tick || c.hostTick<sim.tick-60 ||
      !finite(c.raw) || c.raw<=0 || !finite(player.x) || !finite(player.z)) {
      const reason=!finite(c.hostTick)||!finite(c.raw)||!finite(player.x)||!finite(player.z)?'nonfinite':c.hostTick>sim.tick?'future':c.hostTick<sim.tick-60?'stale':'raw';
      this.schemaDetails[reason]=(this.schemaDetails[reason]??0)+1;return no('schema');
    }
    const W=WTYPES[player.weapon],moveId=c.moveId;
    const node=typeof moveId==='string' && /^light:[0-9]+$/.test(moveId)?Number(moveId.slice(6)):-1;
    const move=moveOf(W,moveId);
    if(!move || !Number.isInteger(player.tier) || !ATK[player.tier-1])return no('move');
    const key=lane(from,player.weapon);
    const exact=(this.actions.get(key)||[]).find(a=>a.id===moveId && a.tick===c.actionTick);
    if((moveId==='powerCounter'||moveId==='dance'||player.weapon==='kt'&&(moveId==='heavy'||moveId==='riposte'||moveId==='drawCounter'))&&!exact)return no('action');
    if(player.weapon==='ln' && node===7 && !exact)return no('ammo');
    const spin=this.spinActions.get(from),attack=plusAtk(player.tier,player.plus)*DMG_SCALE;
    let maxMv=exact?.move.mv??move.mv??move.mv1;
    if(exact && !move.shot){
      const hitstop=(move.mv??move.mv1)>1.4?7:(move.mv??move.mv1)>.6?4:2;
      const elapsed=c.hostTick-exact.tick;
      if(elapsed<Math.floor(move.h0*60)-2 || elapsed>Math.ceil(move.h1*60)+CHAIN_SLACK+(exact.hits||0)*hitstop ||
        exact.tick<(this.floors.get(from)??-Infinity) && c.hostTick>=(this.floors.get(from)??-Infinity))return no('contact');
    }
    if(moveId==='spin'){
      if(!spin || c.actionTick!==spin.tick || c.hostTick-spin.tick<102 || c.hostTick-spin.last<21 || spin.hits>=4 || player.state!=='charge')return no('spin-budget');
      const f=Math.max(0,Math.min(1,((c.hostTick-spin.tick)/60-W.heavy.spinAt)/W.bat.spinFull));
      maxMv=(W.bat.mv0+(W.bat.mv1-W.bat.mv0)*Math.pow(f,1.3))*.05;
    }
    if(moveId==='bat'){
      if(!exact?.charge)return no('spin-budget');
      maxMv=exact.charge.base-exact.charge.spent;
    }
    if((move.shell&&move.shot||moveId==='rollshot') && (!exact?.launch || exact.launch.id!==c.projectileId || c.hostTick<exact.launch.tick || c.hostTick-exact.launch.tick>45))return no('launch');
    if(c.raw>plusAtk(player.tier,player.plus)*maxMv*DMG_SCALE+.001)return no('raw');

    let frame=null;for(const h of this.history)if(h.tick<=c.hostTick)frame=h;else break;
    if(!frame)return no('history');
    // A lance dash outruns the interpolated host view: allow its travel lag.
    const reach=move.shot?70*.75+.8:move.reach+(move.dash?move.dash[1]*.2:0);
    // The two pincers share an armour pool, not a contact normal. Array
    // order otherwise makes a clean right-side bat glance off the left arm.
    const dist=p=>Math.hypot(player.x-p.x,player.z-p.z);
    const valid=p=>p.n===c.part && dist(p)<=reach+p.r+1.5;
    const part=sim.q?.mon==='crab' && c.part==='arms' ?
      frame.parts.filter(valid).sort((a,b)=>dist(a)-dist(b))[0] : frame.parts.find(valid);
    if(!part)return no('range');
    // Melee wire claims carry contact ticks; bow carries attack-start identity.
    const actionTick=move.shot?c.actionTick:c.hostTick;
    if(!finite(actionTick)||actionTick>c.hostTick||c.hostTick-actionTick>60)return no('actionTick');
    const entries=(this.moves.get(key)||[]).filter(e=>e.tick>=sim.tick-180);
    if(move.shot){
      const shots=(this.shots.get(key)||[]).filter(t=>t>=sim.tick-180);
      const gap=Math.floor(Math.min(...W.light.map(a=>a.dur),W.heavy.dur)*.65*60);
      if(shots.some(t=>Math.abs(t-actionTick)<gap))return no('interval');
    }
    // One sender+weapon lane, including heavy and all graded normal IDs.
    // Preserve the longer heavy gap as well as bow's release dedup floor.
    if(moveId!=='spin' && entries.filter(e=>e.moveId!=='spin').some(e=>exact && e.start!==undefined && e.start!==exact.tick ? (exact.tick>=e.start ? exact.tick-e.start<Math.floor(e.move.dur*.65*60) : e.start-exact.tick<Math.floor(move.dur*.65*60)) : actionTick>=e.tick?actionTick-e.tick<gap(e.move,move):e.tick-actionTick<gap(move,e.move)))return no('interval');
    const chain=(this.chains.get(key)||[]).filter(e=>e.tick>=sim.tick-180);
    const prev=chain.filter(e=>e.tick<actionTick).at(-1);
    // GS B's initial other-arm strike (3) is legal without a prior A strike.
    const gated=node>0 && !opener(player.weapon,node);
    // Existing reliable hunterAction messages also prove chains whose previous
    // attack missed. Never trust an action's stage without validating its own
    // predecessor and weapon-wide start cadence above.
    const action=exact || (this.actions.get(key)||[]).find(a=>a.node===node && (move.shot?
      Math.abs(a.tick-actionTick)<=1:
      actionTick-a.tick>=Math.floor(move.h0*60)-2 && actionTick-a.tick<=Math.ceil(move.h1*60)+CHAIN_SLACK));
    if(moveId==='rollshot' && !(action?.rollshot))return no('rollshot');
    if(action && (action.hits??0)>=(move.multi||1))return no('interval');
    if(gated&&!action){
      const next=prev && (W.combo?W.combo.next[prev.node]:[(prev.node+1)%W.light.length]);
      const delta=prev?actionTick-prev.tick:Infinity;
      if(interrupts.has(player.state)||actionTick<(this.floors.get(from)??-Infinity)||!prev||!next.includes(node)||
        delta<Math.floor(prev.move.dur*.65*60)||delta>Math.ceil(Math.max(prev.move.dur,prev.move.dur-prev.move.h0+move.h0)*60)+biteTicks(player.weapon,prev.node)+CHAIN_GRACE+CHAIN_SLACK)return no('chain');
    }
    if(action)action.hits=(action.hits??0)+1;
    if(moveId==='spin'){spin.hits++;spin.last=c.hostTick;spin.spent+=c.raw/attack;}

    if(moveId==='dance'||moveId==='heavy'||moveId==='heavyFull'||moveId==='counter'||moveId==='powerCounter'||moveId==='bat'||moveId==='drawCounter')this.reset(from,exact?.tick??actionTick);
    else if(!interrupts.has(player.state)&&actionTick>=(this.floors.get(from)??-Infinity)){
      chain.push({node,tick:actionTick,move});chain.sort((a,b)=>a.tick-b.tick);this.chains.set(key,chain.slice(-16));
    }
    entries.push({tick:actionTick,moveId,move,...(action?{start:action.tick}: {})});this.moves.set(key,entries.slice(-32));
    if(move.shot)this.shots.set(key,[...(this.shots.get(key)||[]).filter(t=>t>=sim.tick-180),actionTick].slice(-16));
    this.accepted++;return {ok:true,part:c.part,raw:c.raw,x:part.x,z:part.z,mv:c.raw/attack,moveId,actionTick:exact?.tick??c.actionTick,comboStage:action?.rollshot?(action.stage===3?4:action.stage+1):player.weapon==='gs'&&node===6?1:node===5?4:node>=3?node-1:node+1,finisher:!!move.finisher||!!action?.rollshot&&action.stage===3,...(exact?.charge?{frac:Math.pow(Math.max(0,Math.min(1,(c.raw/attack+exact.charge.spent-W.bat.mv0)/(W.bat.mv1-W.bat.mv0))),1/1.3)}: {})};
  }
}
