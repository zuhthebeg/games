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
    assert.equal(v.surface(s.q.mon,part),'hide');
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
    v.impact('hide',p,p,17,false,false);v.impact('hide',p,p,17,false,false);v.impact('hide',p,p,18,true,true);
    assert.deepEqual(logs.splice(0),[['hide_'+weapon,1],['hide_'+weapon,.89]]);
  }
});
import {MONSTERS,QUESTS} from '../js/data.js';
import {surfaceOf,surfaces,banksFor} from '../js/weapon-sound.js';
test('all huntable targets: every real zone has a bank preloaded by that target',()=>{
  const used=new Set();
  for(const q of QUESTS)for(const part of Object.keys(MONSTERS[q.mon].parts)){
    const mat=surfaceOf(q.mon,part);
    assert.ok(surfaces.includes(mat),q.mon+' '+part);
    assert.ok(banksFor(q.mon).includes(mat));
    used.add(mat);
  }
  assert.equal(used.size,surfaces.length);
});
test('special contacts stay separate, including a shield and the closed claw',()=>{
  const q=QUESTS.find(q=>q.mon==='crab');
  const v=new WeaponSoundView(()=>{});
  for(const [weapon,id,open,special] of [['gs','powerCounter',false,true],['ln','powerCounter',false,true],['ln','counter',false,true],['gs','light:0',false,true],['gs','light:0',true,false],['db','light:1',false,false],['hm','light:0',false,false]]){
    const s=new Sim(q,{weapon,w:{[weapon]:5},armor:15},36483);
    Object.assign(s.m,{x:0,z:0,yaw:0,state:'idle',pry:open?1:0});
    Object.assign(s.p,{x:3,z:0});
    s.events=[];s.hitMonster('arms',10,2,1,1,id);
    const e=s.events.find(e=>e.type==='sound'&&e.name==='hit');
    assert.equal(e.part,special?undefined:'arms');
    assert.equal(v.remoteSurface('crab',s.m,s.p,{part:'arms',moveId:id}),special?null:'shell');
  }
});
