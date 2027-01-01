import test from 'node:test';
import assert from 'node:assert/strict';
import {questById} from '../js/data.js';
import {Sim} from '../js/sim.js';
import {WeaponSoundView,hideContact} from '../js/weapon-sound.js';
test('normal and elite Bell Hare: real solo and claim impact sounds carry the part, not the weak accent',()=>{
  for(const id of ['q29','q29e'])for(const method of ['hitMonster','claimHit'])for(const part of ['head','body','arms','legs','tail']){
    const s=new Sim(questById(id),{weapon:'gs',w:{gs:15},armor:15},36478);
    if(method==='claimHit')s.network={role:'owner',viewTick:30};
    s.events=[];s.hitMonster(part,110,0,0,1.55,'a');
    const hits=s.events.filter(e=>e.type==='sound'&&e.name==='hitBig');
    assert.deepEqual(hits.map(e=>e.part),[part]);
    assert.deepEqual(JSON.parse(JSON.stringify(hits[0])),{type:'sound',name:'hitBig'});
    const v=new WeaponSoundView(()=>{});
    v.begin(s.events);
    assert.equal(v.hitActors.get(hits[0]),s.p.id);
    assert.ok(v.soft(s.q.mon,part));
  }
});
test('normal contact distinguishes fur from ice, armor and unclassified targets',()=>{
  assert.ok(hideContact('boxer','body'));
  for (const [mon,zone] of [['boxer','arms'],['crab','body'],['stag','head'],['bell','iv:body'],['bell',undefined],[undefined,'head']]) assert.ok(!hideContact(mon,zone));
});
test('six weapons: one soft impact per attacker/tick, not an additional generic hit',()=>{
  const logs=[],v=new WeaponSoundView((k,o)=>logs.push([k,o.pitch]));
  for(const [id,weapon] of ['gs','hm','db','kt','ln','bow'].entries()){
    const p={id,weapon,x:1,z:1};
    v.flesh(p,p,17,false,false);v.flesh(p,p,17,false,false);v.flesh(p,p,18,true,true);
    assert.deepEqual(logs.splice(0),[['hide_'+weapon,1],['hide_'+weapon,.89]]);
  }
});
