const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const file=name=>path.join(__dirname,name);
const html=fs.readFileSync(file('index.html'),'utf8');
const ids=[...html.slice(html.indexOf('const NEW_TRACKS'),html.indexOf('let curLv')).matchAll(/id:'([a-z0-9]+)'/g)].map(m=>m[1]);
test('new tracks and original save keys stay distinct',()=>{
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual(ids.slice(-20),Array.from({length:20},(_,i)=>String(i+1).padStart(2,'0')));
});
for(const id of ids)test('assets and chart: '+id,()=>{
  const c=JSON.parse(fs.readFileSync(file('chart-'+id+'.json')));
  const archived=/^\d+$/.test(id);
  const prefix=archived?(Number(id)<=3?'kpop-test-':'kpop-'):'';
  assert.equal(c.audio,prefix+id+'.mp3');
  for(const src of [c.audio,...c.bgs])assert.ok(fs.statSync(file(src)).size>0,src);
  if(archived)return;
  assert.equal(c.leadIn,0);
  assert.ok(c.beats.every((b,i)=>b>=0&&b<c.duration&&(!i||b>c.beats[i-1])));
  let count=0;
  for(const lv of ['easy','normal','hard','expert']){
    const expert=lv==='expert', lanes=expert?6:4;
    const notes=c.notes.filter(n=>n.s>=(expert?0:c.levels[lv]));
    assert.ok(notes.length>count,lv); count=notes.length;
    const end=Array(lanes).fill(0);
    let last=0;
    for(const n of notes){
      const lane=expert?n.l6:n.lane;
      assert.ok(Number.isInteger(lane)&&lane>=0&&lane<lanes);
      assert.ok(n.t-last>=.119&&n.t-end[lane]>=.17,lv+' at '+n.t);
      last=n.t;end[lane]=n.t+(n.d||0);
      assert.ok(end[lane]<c.duration);
    }
    assert.ok(end.every(t=>t>0));
  }
});
