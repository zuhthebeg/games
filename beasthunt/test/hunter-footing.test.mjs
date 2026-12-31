import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
const {downView,strideAt}=await import('../js/hunter-footing.js');
const {Sim}=await import('../js/sim.js');
const {QUESTS}=await import('../js/data.js');

test('support moves back exactly by world travel; swing clears the ground and closes the loop',()=>{
  for(const run of [0,.5,1]){
    const cycle=2.9+run*1.1,stance=.275-.08*run;
    const first=strideAt(0,cycle,run);
    for(let i=0;i<=100;i++){
      const u=i/100,step=strideAt(u,cycle,run);
      if(u<stance)assert.ok(Math.abs(step.z+cycle*u-first.z)<1e-8);
      if(u>stance&&u<1)assert.ok(step.lift>0);
    }
    assert.ok(Math.abs(strideAt(1,cycle,run).z-first.z)<1e-8);
  }
});
test('downView never retimes a dive or roll and does not mutate the hunter',()=>{
  for(const state of ['roll','atk','down']){
    const p=Object.freeze({state,dv:1,t:.2});assert.equal(downView(p),p);
  }
});
for(const charm of [null,'antler'])test('down to protected get-up to vulnerable: '+charm,()=>{
  for(const weapon of ['gs','hm','bow','kt','db','ln']){
    const s=new Sim(QUESTS[0],{weapon,w:{[weapon]:1},armor:1},42),p=s.p;
    Object.assign(p,{charm,inv:0,input:{moveX:0,moveZ:0,aimYaw:0},state:'idle'});
    assert.ok(s.hurt(2,0,5,true));
    let n=0,prev=0;
    while(p.state==='down'&&n++<80){
      const t=downView(p).t;
      assert.ok(t>=prev);prev=t;
      assert.equal(s.hurt(2,0,5,true),false);
      s.updPlayer(1/60);
    }
    assert.ok(prev>1.1&&prev<=1.15);assert.equal(p.inv,.7);
    for(let i=0;i<41;i++){assert.equal(s.hurt(2,0,5,true),false);s.updPlayer(1/60);}
    s.updPlayer(1/60);assert.ok(s.hurt(2,0,5,true));
  }
});
