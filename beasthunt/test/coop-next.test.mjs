import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {QUESTS,questById} from '../js/data.js';
import {VERSION} from '../js/net/protocol.js';

// The co-op adapter in a sandbox: no DOM beyond what the after-hunt flow touches.
function make(uid,host='a',players=['a','b','c']){
  const src=readFileSync(new URL('../js/net/coop.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export class Coop','class Coop')+'\nthis.Coop=Coop;';
  const rt=[],ready=[],starts=[],els=new Map();
  const el=id=>{const e={id,style:{},children:[],append(...c){this.children.push(...c);},replaceChildren(){this.children=[];},remove(){els.delete(id);}};return e;};
  const document={body:{append(e){els.set(e.id,e);}},getElementById:id=>els.get(id)||null,querySelector:()=>null,createElement:()=>el(Math.random()+'')};
  const ctx={VERSION,QUESTS,questById,Map,Set,Object,Math,JSON,Date,structuredClone,Uint32Array,rollSize:()=>1,petOf:()=>null,t:k=>k,performance:{now:()=>ctx.now},now:0,document,sessionStorage:{removeItem(){},setItem(){},getItem(){return null;}},
    crypto:{randomUUID:()=>'id-'+(++ctx.n),getRandomValues:a=>a},n:0,setTimeout:()=>0,console};
  vm.createContext(ctx);vm.runInContext(src,ctx);
  const c=Object.create(ctx.Coop.prototype);
  Object.assign(c,{uid,done:new Set(),offer:null,offerSeen:null,accepted:null,autoJoin:false,kicked:new Set(),profiles:new Map(),remotes:new Map(),actions:new Map(),watch:false,save:{},
    roster:{hostUser:host,players:players.map(user=>({user,ready:false}))},start:()=>{},leave:()=>{},quest:()=>QUESTS[0].id});
  c.lobby={_ws:{_ws:{readyState:1,send:m=>ready.push(JSON.parse(m).ready)},sendRt:d=>rt.push(d),start:cfg=>starts.push(cfg)},_setStatus(){},_syncLobby(){},goToWaitingRoom(){},_hideLobby(){},_hideResult(){},_iAmReady:false};
  c.decorate=()=>{};c.stop=()=>{c.owner=null;};
  return {c,ctx,rt,ready,starts,els};
}

test('a finished hunt is never begun again, even when the host still holds its plan',()=>{
  const {c}=make('b');let began=0;c.start=()=>began++;
  c.plan={id:'p1'};c.owner={sim:{over:true}};c.ended();
  c.plan=null;c.owner=null;
  c.begin({v:VERSION,id:'p1',host:'a',quest:QUESTS[0].id,roster:{a:{},b:{}},size:1});
  assert.equal(began,0);
});

test('a guest answers the host offer; the host starts by itself once everyone accepted',()=>{
  const host=make('a'),g=make('b');host.els.set('mpl-lobby',{});
  host.c.propose(QUESTS[1].id);assert.equal(host.c.offer.quest,QUESTS[1].id);
  g.c.offered(host.c.offer);assert.ok(g.els.get('bh-offer'),'offer card shown');
  g.c.answer(true);assert.equal(g.c.accepted,host.c.offer.id);assert.equal(g.ready.at(-1),true);
  // c has not answered yet: no start.
  host.c.profiles.set('b',g.c.profile());host.c.roster.players[1].ready=true;
  host.c.autoStart();host.ctx.now=5000;host.c.autoStart();assert.equal(host.starts.length,0);
  // c declines: it watches, so the rest may go.
  host.c.profiles.set('c',{v:VERSION,watch:true});
  host.c.autoStart();assert.equal(host.starts.length,0,'short countdown first');
  host.ctx.now=7000;host.c.autoStart();assert.equal(host.starts.length,1);
});

test('declining sits out one hunt; a spectator joins the next one without a ready step',()=>{
  const g=make('c');g.c.setWatch=function(on){this.watch=on;};
  g.c.offered({id:'o1',quest:QUESTS[0].id});g.c.answer(false);assert.equal(g.c.watch,true);
  g.c.plan={id:'p2'};g.c.owner={spectator:true,sim:{over:true}};g.c.ended();
  assert.equal(g.c.watch,false);assert.equal(g.c.autoJoin,true);assert.equal(g.ready.at(-1),true);
  g.c.owner=null;g.c.offered({id:'o2',quest:QUESTS[0].id});
  assert.equal(g.c.accepted,'o2');assert.equal(g.els.has('bh-offer'),true,'only the short accepted note');
});

test('the host takes itself and up to three ready hunters; the rest watch that hunt',()=>{
  const h=make('a','a',['a','b','c','d','e','f']);
  let plan;h.c.ws={sendAction:a=>plan=a.plan};h.c.begin=()=>{};h.c.selectedQuest=QUESTS[0].id;
  for(const u of ['a','b','c','d','e','f'])h.c.profiles.set(u,{v:VERSION,save:{}});
  for(const p of h.c.roster.players)p.ready=p.user!=='c';
  h.c.started();
  assert.equal(Object.keys(plan.roster).join(),'a,b,d,e');
});

test('the host can send someone out, again if they come back',()=>{
  const h=make('a');h.c.kick('b');assert.equal(JSON.stringify(h.rt.at(-1)),'{"bhKick":"b"}');
  h.c.kick('a');assert.equal(h.rt.length,1,'not the host itself');
  const g=make('b');let closed=0;g.c.close=()=>closed++;g.c.kickedOut();assert.equal(closed,1);
});
