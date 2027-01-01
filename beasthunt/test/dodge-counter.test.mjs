// Perfect-dodge counters: different silhouettes, existing timed contact windows.
import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
import { LEGACY_QUESTS } from './legacy-quests.mjs';
const { Sim, neutralInput } = await import('../js/sim.js');
const { ATK, DMG_SCALE, WTYPES, LANCE_BASH, moveIdOf, moveOf } = await import('../js/data.js');
const { gsClipName } = await import('../js/gs-phase.js');
const { strokeId } = await import('../js/gs-flow.js');
const at = (weapon, near = false) => { const s = new Sim(LEGACY_QUESTS[0], { weapon, w: { gs: 1, db: 1, bow: 1, hm: 1, ln: 1 }, armor: 1 }, 1); s.m.think = 1000; s.p.x = 0; s.p.z = 0; s.p.yaw = 0; s.m.x = 0; s.m.z = near ? 3 : 40; s.drainEvents(); return s; };
const step = s => { s.stop = s.slow = 0; s.step({ [s.p.id]: neutralInput() }); return s.drainEvents(); };

test('greatsword counter uses the rising diagonal stroke with the original contact window', () => {
  const s = at('gs'), p = s.p; s.startCounter(0, false);
  assert.deepEqual(p.cur, WTYPES.gs.dodgeCounter); assert.ok(!p.cur.sweep); assert.equal(p.cur.sw, 'v');
  assert.deepEqual([p.cur.dur, p.cur.h0, p.cur.h1, p.cur.arc], [.95, .28, .46, 1.3]);
  assert.equal(moveIdOf(p), 'counter'); assert.deepEqual(moveOf(WTYPES.gs, 'counter'), WTYPES.gs.dodgeCounter);
  assert.equal(gsClipName(p), 'heavy'); assert.equal(p.cur.rise,true); assert.equal(strokeId(p), 3);
});

test('lance counter shield-bashes straight away; a landed bash stuns the beast once per cooldown', () => {
  const s = at('ln', true), p = s.p, m = s.m; s.startCounter(0, false);
  assert.ok(p.cur.bash && !p.cur.rollIn && p.cur.h0 <= .25, 'straight into the bash'); assert.equal(moveIdOf(p), 'counter');
  const ev = []; for (let i = 0; i < 60 && !(p.hits > 0); i++) ev.push(...step(s));
  assert.equal(m.state, 'flinch'); assert.ok(Math.abs(m.dur - LANCE_BASH.stun) < 1e-9); assert.ok(m.bashCD > s.clock);
  assert.ok(ev.some(e => e.type === 'toast' && e.key === 'bash_stun'));
  m.state = 'idle'; m.t = 0; p.state = 'idle';
  s.startCounter(0, false); for (let i = 0; i < 60 && !(p.hits > 0); i++) step(s);
  assert.ok(!(m.state === 'flinch' && m.dur >= LANCE_BASH.stun - 1e-9), 'no second stun inside the cooldown');
  assert.ok(LANCE_BASH.cd > 10);
});

test('coop host accepts the counter wire move with its own contact window', async () => {
  const { HostSession } = await import('../js/net/host.js'), { envelope } = await import('../js/net/protocol.js'), { QUESTS } = await import('../js/data.js');
  for (const w of ['gs', 'ln', 'hm', 'db','bow']) for(const id of ['counter','powerCounter']) {
    const save = weapon => ({ weapon, w: { gs: 1, db: 1, bow: 1, hm: 1, ln: 1 }, armor: 1 });
    const h = new HostSession({ quest: QUESTS[0], roster: { a: { save: save(w) }, b: { save: save('gs') } }, hunt: 'dc', host: 'b', seed: 123, transport: { sendState() {}, sendEvent() {} } });
    h.sim.m.think = 1000; h.sim.p.x = h.sim.m.x; h.sim.p.z = h.sim.m.z; let seq = 0;
    const atT = t => { while (h.sim.tick < t) h.tick(); }, send = (type, payload) => h.receive('a', envelope(type, 'dc', ++seq, { ...payload, ...(type === 'hit' ? { seq } : {}) }));
    const mv = moveOf(WTYPES[w],id);
    atT(100); assert.ok(send('hunterAction', { id: 'a', startTick: 100, state: 'atk', moveId: id }), w);
    atT(100 + Math.ceil(mv.h0 * 60)); if(id==='counter')assert.equal(send('hit',{moveId:'powerCounter',actionTick:100,hostTick:h.sim.tick,part:'head',raw:ATK[0]*DMG_SCALE*(mv.mv??mv.mv0)}),false);
    assert.ok(send('hit', { moveId: id, actionTick: 100, hostTick: 100 + Math.ceil(mv.h0 * 60), part: 'head', raw: ATK[0]*DMG_SCALE*(mv.mv??mv.mv0) }), w + ' hit');
    if (w === 'ln'||w==='gs') { h.tick(); assert.equal(h.sim.m.state, 'flinch', 'a guest bash or rising cut stuns the beast'); }
  }
});

test('special counters only connect within reach, without added dodge immunity',()=>{
  for(const strong of [false,true]) for(const weapon of ['hm','db','gs','ln']){
    const s=at(weapon), p=s.p; p.inv=0;
    s.startCounter(0,false,strong);
    assert.equal(moveIdOf(p),strong?'powerCounter':'counter');
    assert.equal(p.inv,0);
    for(let i=0;i<105;i++){
      assert.ok(!step(s).some(e=>e.type==='counterContact'));
      assert.ok(Math.hypot(p.x,p.z)<9);
    }
    assert.equal(s.m.hp,s.m.maxHp);assert.ok(!s.m.bashCD);
  }
});
test('greatsword lift and shield bash spend the same stun window',()=>{
  for(const strong of [false,true]) for(const weapon of ['gs','ln']){
    const s=at(weapon,true),m=s.m;s.startCounter(0,false,strong);
    const ev=[];for(let i=0;i<52&&!s.p.hits;i++)ev.push(...step(s));
    assert.equal(ev.filter(e=>e.type==='counterContact'&&e.weapon===weapon).length,1);
    assert.equal(m.state,'flinch');assert.equal(m.dur,LANCE_BASH.stun);
    const other=at(weapon==='gs'?'ln':'gs',true);
    other.m.bashCD=m.bashCD;
    other.startCounter(0,false,!strong);
    for(let i=0;i<52&&!other.p.hits;i++)step(other);
    assert.ok(other.p.hits>0);
    assert.equal(other.m.bashCD,m.bashCD);
    assert.ok(other.m.state!=='flinch'||other.m.dur<LANCE_BASH.stun);
  }
});
test('orbital blades follow a bounded curved path and use five real contacts; hammer lands once',()=>{
  for(const strong of [false,true]) for(const weapon of ['db','hm']){
    const s=at(weapon,true),p=s.p; s.startCounter(0,false,strong);
    const hits=[]; let far=0;
    for(let i=0;i<95;i++){
      hits.push(...step(s).filter(e=>e.type==='counterContact'));
      far=Math.max(far,Math.abs(p.x));
    }
    assert.equal(hits.length,weapon==='db'?5:1);
    if(weapon==='db')assert.ok(far>1);
  }
});
test('elite pincer hunt: near versus out-of-range perfect dodges at four angles',async()=>{
  const {questById}=await import('../js/data.js');
  for (const strong of [false,true]) for (const weapon of ['gs','hm','db','ln']) for (const angle of [0,1.57,3.14,-1.57]) for (const r of [4,26]){
    const s=new Sim(questById('q16e'),{weapon,w:{gs:1,hm:1,db:1,ln:1},armor:1},37);
    const m=s.m,p=s.p;Object.assign(m,{x:0,z:0,yaw:Math.PI,state:'chase'});s.updMon=()=>{};
    Object.assign(p,{x:-Math.sin(angle)*r,z:-Math.cos(angle)*r,yaw:angle});
    s.perfectDodge(m.x,m.z);s.step({[p.id]:{...neutralInput(),light:!strong,heavy:strong}});
    assert.ok(p.counter);
    const contacts=[];for(let i=0;i<98;i++)contacts.push(...step(s).filter(e=>e.type==='counterContact'));
    if(r===4){assert.ok(contacts.length>0,weapon+':'+angle);assert.ok(m.hp<m.maxHp);}
    else{assert.equal(contacts.length,0);assert.equal(m.hp,m.maxHp);assert.ok(!m.bashCD);}
  }
});

test('matched counter hits on the same part have 20% more raw force, not twice the hits',()=>{
  for(const weapon of ['hm','gs','ln','db','bow']){
    function play(power){
      const s=at(weapon,true),hits=[];
      s.updMon=()=>{};s.random=()=>.5;
      const deal=s.hitMonster.bind(s);
      s.hitMonster=(part,raw,...args)=>{
        const hp=s.m.hp;
        deal(part,raw,...args);
        hits.push([part,raw,hp-s.m.hp]);
      };
      s.startCounter(0,false,power);
      for(let t=0;t<110;t++)step(s);
      return hits;
    }
    const a=play(false),b=play(true);
    assert.equal(a.length,weapon==='db'?5:1,weapon);
    assert.equal(b.length,a.length,weapon);
    for(let i=0;i<b.length;i++){
      assert.ok(Math.abs(b[i][1]/a[i][1]-1.2)<1e-8,weapon);
      if(b[i][0]===a[i][0])assert.ok(Math.abs(b[i][2]-1.2*a[i][2])<=1.1,weapon);
    }
  }
});

test('lance counter: prepaid aerial shell hits once or misses cleanly, never a delayed thrust',()=>{
  for(const close of [true,false]){
    const s=at('ln',close),p=s.p;
    s.updMon=()=>{};p.shellAmmo=0;
    s.startCounter(0,false,true);
    assert.ok(p.cur.sky&&!p.cur.bash);
    const events=[];
    for(let i=0;i<90;i++){
      events.push(...step(s));
      if(i===31&&!close)s.m.z=p.z+2;
    }
    assert.equal(events.filter(e=>e.type==='skyShot').length,1);
    assert.equal(events.filter(e=>e.type==='sound'&&e.name==='cannon').length,1);
    assert.equal(events.filter(e=>e.type==='counterContact').length,+close);
    assert.equal(s.m.hp<s.m.maxHp,close);
    assert.equal(p.shellAmmo,0);
  }
});
test('heavy greatsword winds all the way round before one broad-face stun',()=>{
  const s=at('gs',true);s.startCounter(0,false,true);
  assert.ok(s.p.cur.flatSpin && !s.p.cur.rise);assert.equal(strokeId(s.p),1);
  for(let i=0;i<32;i++)step(s);
  assert.equal(s.m.hp,s.m.maxHp);
  const e=[];
  for(let i=0;i<12;i++)e.push(...step(s));
  assert.equal(e.filter(x=>x.type==='counterContact'&&x.power).length,1);
  assert.equal(s.m.state,'flinch');
});
