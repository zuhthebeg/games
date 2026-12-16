// Hunt charms (2026-12-16): one slot, made once in the bag tab, small clear edges in the hunt.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const {QUESTS,lootTable,MONSTERS}=await import('../js/data.js');
const {Sim,ROOTS,BLOOM}=await import('../js/sim.js');
const C=await import('../js/charms.js');
const I=await import('../js/i18n.js');
const base={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
const Q=(id)=>QUESTS.find((q)=>q.id===id);
const wear=(id)=>({...base,chm:{own:[id],on:id}});

test('every charm costs real loot of an existing quest monster and has its words in all three languages',()=>{
 assert.equal(new Set(C.CHARMS.map(c=>c.id)).size,C.CHARMS.length);
 for(const c of C.CHARMS){const q=Q(c.q);assert.ok(q,c.id);assert.equal(q.mon,c.mon);const keys=new Set(lootTable(q).map(r=>r.k));for(const k of Object.keys(c.mats))assert.ok(keys.has(k),c.id+':'+k);}
 for(let i=0;i<3;i++){const lang=I.nextLang();for(const k of ['chm','chm_hint','chm_lock',...C.CHARMS.flatMap(c=>['chm_'+c.id,'chd_'+c.id])])assert.notEqual(I.t(k),k,lang+':'+k);}
});
test('made once from a beaten monster, worn one at a time, and sent to partners as a bare id',()=>{
 const s={shards:1000,mats:{b_fang:3,b_horn:1,v_fang:2,v_hide:2},clears:{}};assert.equal(C.makeCharm(s,'tusk'),false,'needs a win first');
 s.clears.q9={n:1};const before=JSON.stringify(s);assert.equal(C.makeCharm(s,'web'),false);assert.equal(JSON.stringify(s),before);
 assert.equal(C.makeCharm(s,'tusk'),true);assert.equal(s.shards,850);assert.deepEqual([s.mats.b_fang,s.mats.b_horn],[1,0]);assert.equal(C.wornCharm(s),'tusk');
 assert.equal(C.makeCharm(s,'tusk'),false,'only once');s.clears.q13={n:1};assert.equal(C.makeCharm(s,'web'),true);assert.equal(C.wornCharm(s),'web');assert.deepEqual(s.chm.own,['tusk','web']);
 assert.equal(C.wearCharm(s,'scythe'),false);assert.equal(C.wearCharm(s,''),true);assert.equal(C.wornCharm(s),'');assert.equal(C.wearCharm(s,'tusk'),true);
 assert.equal(C.charmOfSave({chm:{on:'tusk'}}),'tusk');assert.equal(C.charmOfSave({chm:{own:[],on:'tusk'}}),'');assert.equal(C.charmOfSave({chm:{on:'<x>'}}),'');assert.equal(C.charmOfSave({}),'');
 const coop=fs.readFileSync(new URL('../js/net/coop.js',import.meta.url),'utf8');assert.match(coop,/chm:\{on:typeof this\.save\.chm\?\.on==='string'\?this\.save\.chm\.on:''\}/);
});
test('a hunter without a charm keeps the exact same hunt',()=>{
 const q=Q('q9'),a=new Sim(q,base,4242),b=new Sim(q,{...base,chm:{own:['tusk'],on:''}},4242);
 for(let k=0;k<300;k++){const input={p1:{moveZ:k<100?127:0,light:k%40===0,heavy:k%150===0,dodge:k%90===60,sprint:k<60}};a.step(input);b.step(input);}
 assert.deepEqual(a.snapshot(),b.snapshot());assert.equal('charm' in a.p,false);
});
test('reaper charm adds max HP, also for a co-op partner from the lobby profile',()=>{
 const q=Q('q9'),a=new Sim(q,base,1),b=new Sim(q,wear('scythe'),1);assert.equal(b.p.maxHp-a.p.maxHp,C.CHARM.hp);assert.equal(b.p.hp,b.p.maxHp);
 const other=a.addPlayer('p2',{...base,chm:{on:'scythe'}});assert.equal(other.maxHp,a.p.maxHp+C.CHARM.hp);assert.equal(other.charm,'scythe');
});
test('frost mane charm spends less stamina on a roll; ember horn heals more per potion',()=>{
 const roll=(save)=>{const s=new Sim(Q('q9'),save,1);s.startRoll(0);return 100-s.p.st;};
 assert.ok(Math.abs(roll(wear('mane'))-roll(base)*C.CHARM.stamina)<1e-9);
 const heal=(save)=>{const s=new Sim(Q('q9'),save,1);s.p.hp=10;s.p.maxHp=500;for(let i=0;i<600;i++)s.step({p1:{potion:i===0}});return Math.round(s.p.hp-10);};
 // Potions heal 40% of max HP since 2026-12-16 (500 max HP: 200).
 assert.equal(heal(base),200);assert.equal(heal(wear('ember')),200*C.CHARM.potion);
});
test('storm plume charm stretches the roll window past the plain invulnerability',()=>{
 const at=(save)=>{const s=new Sim(Q('q9'),save,1);s.startRoll(0);s.p.t=.43;s.p.inv=0;const hp=s.p.hp;s.hurt(20,0,5,false);return s.p.hp<hp;};
 assert.equal(at(base),true);assert.equal(at(wear('plume')),false);
});
test('tusk charm fills part breaks faster from your own blows',()=>{
 const brk=(save)=>{const s=new Sim(Q('q9'),save,7);s.hitMonster('head',40,0,0,1);return s.m.brk.head;};
 const a=brk(base),b=brk(wear('tusk'));assert.ok(a>0);assert.ok(Math.abs(b/a-C.CHARM.brk)<.15,`${a} ${b}`);
});
function standOnRing(save,k,r){const s=new Sim(Q('q23'),save,3),m=s.m,p=s.p;m.x=0;m.z=0;m.yaw=0;p.x=0;p.z=r;p.hp=p.maxHp=1e6;s.startMonAtk(k);let snare=0;
 for(let i=0;i<400&&(m.state==='atk'||(m.zones||[]).length);i++){p.x=0;p.z=r;s.step({});snare=Math.max(snare,p.snare||0);}return {lost:1e6-p.hp,snare};}
test('web charm halves poison attacks like the moss flower ring',()=>{
 const a=standOnRing(base,'bloom',BLOOM.R).lost,b=standOnRing(wear('web'),'bloom',BLOOM.R).lost;assert.ok(a>0);assert.ok(Math.abs(b/a-C.CHARM.poison)<.1,`${a} ${b}`);
 const plain=standOnRing(wear('tusk'),'bloom',BLOOM.R).lost;assert.equal(plain,a);
});
test('mossback charm halves root binding',()=>{
 const a=standOnRing(base,'roots',8).snare,b=standOnRing(wear('antler'),'roots',8).snare;assert.ok(a>ROOTS.hold*.9,String(a));assert.ok(b<=ROOTS.hold*C.CHARM.snare+1e-9&&b>0,String(b));
});
