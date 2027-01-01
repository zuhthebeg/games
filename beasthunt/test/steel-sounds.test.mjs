import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GSSoundView} from '../js/gs-sound.js';
import {WeaponSoundView} from '../js/weapon-sound.js';
test('Blade contact consumes only the paired GS hit and weak tag, not death or a missed swing',()=>{
 const src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
 const start=src.indexOf('  presentEvents('),brace=src.indexOf('{',start);
 let depth=1,i=brace+1;while(depth){if(src[i]==='{')depth++;if(src[i]==='}')depth--;i++;}
 const present=new Function('document','return function(events){'+src.slice(brace+1,i-1)+'}')({hidden:false});
 const p={id:1,weapon:'gs',state:'atk',t:0,x:0,z:0}, calls=[],play=(n,o)=>calls.push(n);
 const v={p,sim:{players:[p]},gsSound:new GSSoundView(play,()=>{}),weaponSound:new WeaponSoundView(play)};
 const cue=name=>({type:'sound',name});
 present.call(v,[cue('swingH')]);assert.deepEqual(calls,['gs_swing_light']);
 // Mock pairing supplied by WeaponSoundView.begin() to isolate routing from UI effects.
 v.weaponSound.begin=events=>v.weaponSound.hitActors.set(events[0],1);
 present.call(v,[cue('hitBig'),cue('weak'),cue('hitBig')]);
 assert.deepEqual(calls.slice(1),['blade_weak','gs_hit']);
 present.call(v,[cue('hit')]);assert.equal(calls.at(-1),'blade_hit');
 p.weapon='hm';present.call(v,[cue('hit')]);assert.equal(calls.at(-1),'hm_hit');
 p.weapon='ln';present.call(v,[cue('hit'),cue('weak')]);assert.equal(calls.at(-1),'ln_hit');
 for(const weapon of ['db','kt','bow']){
   p.weapon=weapon;v.sim.tick=(v.sim.tick||0)+1;calls.length=0;
   present.call(v,[cue('hit'),cue('weak')]);assert.deepEqual(calls,[weapon+'_hit']);
   v.weaponSound.begin=events=>v.weaponSound.hitActors.set(events[0],1);
 }
});
test('Carapace cue shares monster cap, 90ms wind-down and hide cancellation; no speculative blade fetch for lance',async()=>{
 const sources=[],urls=[];
 class AC{
  state='running';currentTime=10;destination={};
  createGain(){return {connect(){},disconnect(){},gain:{value:0}}}
  createBuffer(){}
  createBufferSource(){const s={connect(){},disconnect(){},playbackRate:{},start(t){this.t=t},stop(){this.stopped=true}};sources.push(s);return s;}
  async decodeAudioData(b){return b;}
 }
 globalThis.window={AudioContext:AC};
 globalThis.fetch=async url=>{urls.push(url);return {ok:true,arrayBuffer:async()=>({url,duration:.7})}};
 const a=await import('../js/audio.js?steel-test');
 a.initAudio();await a.preloadWeapon('ln');assert.equal(urls.filter(u=>u.includes('/steel/')).length,0);
 await a.preloadWeapon('gs');await a.preloadMonster('crab');await a.preloadMonster('scorp');
 assert.equal(urls.filter(u=>u.includes('/steel/')).length,3);
 assert.equal(urls.filter(u=>u.includes('/cuts/')).length,6);
 assert.ok(!urls.some(u=>u.includes('/steel/arc.ogg')));
 for(const n of ['light','b','spin'])for(const variant of [0,1]){
   assert.equal(a.sfx('gs_swing_'+n,{blade:true,variant}),'sample');
   assert.ok(sources.at(-1).buffer.url.includes('/cuts/'+n+(variant+1)+'.ogg'));
 }
 a.stopAllGS();
 for(const [mon,cue] of [['crab','bcChitin'],['scorp','scShell'],['reaper','bladeSnap'],['scarab','csClaw']]){
 assert.equal(a.beastCue(mon,cue),true);assert.equal(sources.at(-1).t,10.09);assert.match(sources.at(-1).buffer.url,/shell\.ogg/);}
 assert.equal(sources.filter(s=>!s.stopped).length,2);
 a.setAudioHidden(true);assert.ok(sources.every(s=>s.stopped));assert.equal(a.beastCue('crab','bcChitin'),false);
});
test('Hammer air on downswing, not during heave or repeated remote copies; no false contact slam',()=>{
 const cues=[],v=new GSSoundView(n=>cues.push(n),()=>{});
 const p={id:'r',weapon:'hm',attackTick:42,state:'atk',t:0,x:1,z:1};
 const update=t=>v.update({...p,t,cur:{h0:.3,sw:'h'}},p,true);
 for(const t of [0,.17,.22,.23,.28,.31])update(t);
 v.slam(p,p,2);assert.deepEqual(cues,['hm_air']);
 v.contact(p,p,false,true);assert.deepEqual(cues,['hm_air','hm_crush']);
 v.contact({...p,x:35},p,true);assert.equal(cues.length,2);
});
test('Lance: thrust, contact, successful guard and bash distinct from shield failure and greatsword',()=>{
 const cues=[],v=new GSSoundView(n=>cues.push(n),()=>{});
 const p={weapon:'ln',x:0,z:0,cur:{sw:'thrust'}};
 v.event({type:'sound',name:'swing'},p,p);v.contact(p,p,false);
 v.event({type:'guard'},p,p);v.contact({...p,cur:{bash:true}},p,true);
 v.event({type:'guard',broken:true},p,p);v.event({type:'guard'},{...p,weapon:'gs'},p);
 assert.deepEqual(cues,['ln_air','ln_hit','ln_block','ln_block','gs_guard_break','gs_guard_block']);
});
