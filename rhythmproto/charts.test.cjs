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

test('December shelves: distinct vocal releases, full songs, valid MP3 previews',()=>{
  const vm=require('node:vm');
  const tracks=vm.runInNewContext(html.slice(html.indexOf('const NEW_TRACKS'),html.indexOf('const ARCHIVE'))+';NEW_TRACKS',{},{timeout:1000});
  assert.equal(tracks.filter(t=>t.bin==='carol').length,5);
  assert.equal(tracks.filter(t=>t.bin==='vocal').length,6);
  assert.equal(tracks.filter(t=>!t.bin).length,3);
  for(const song of tracks){
    const c=JSON.parse(fs.readFileSync(file('chart-'+song.id+'.json')));
    assert.equal(Math.round(c.bpm),song.bpm,song.id);
    assert.ok(song.cue>=0&&song.cue+12<c.duration);
    if(!song.bin)continue;
    assert.ok(c.duration>=120);
    const [minutes,seconds]=song.length.split(':').map(Number);
    assert.equal(minutes*60+seconds,Math.round(c.duration));
    assert.ok(html.includes(song.id+':['),'missing sleeve '+song.id);
  }
  assert.ok(html.includes('if(ARCHIVE.every('),'original all-clear bonus stays tied to original collection');
});

test('shelf counters use the same thresholds as gameplay for every chart',()=>{
  const counts=JSON.parse(html.match(/const noteCounts=(.*);/)[1]);
  for (const id of ids){
    const c=JSON.parse(fs.readFileSync(file('chart-'+id+'.json')));
    const expected=['easy','normal','hard','expert'].map(l=>c.notes.filter(n=>n.s>=(l==='expert'?0:c.levels[l])).length);
    assert.deepEqual(counts[id],expected,id);
  }
});

test('four keys: each thumb is free for the next note, including after a hold',()=>{
  for(const id of ids){
    const chart=JSON.parse(fs.readFileSync(file('chart-'+id+'.json')));
    for(const lv of ['easy','normal','hard']){
      const free=[0,0], laneFree=[0,0,0,0];
      for(const n of chart.notes){
        if(n.s<chart.levels[lv]) continue;
        const hand=Math.floor(n.lane/2), start=Math.round(n.t*1000);
        const end=start+Math.round((n.d||0)*1000);
        assert.ok(start>=free[hand] && start>=laneFree[n.lane],
          id+' '+lv+' '+n.t+'s: thumb '+hand+' busy on lane '+n.lane);
        free[hand]=end+(n.d?180:130);
        laneFree[n.lane]=end+170;
      }
    }
  }
});
