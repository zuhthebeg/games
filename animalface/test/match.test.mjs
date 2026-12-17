import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {measure,compare,parts} from '../js/match.mjs';

const {animals,axisWeight}=JSON.parse(readFileSync(new URL('../animals.json',import.meta.url)));
const sample={raw:{eyeSize:.084,eyeSlant:.012,eyeGap:.24,faceLength:1.2,jawSharp:.21,noseWidth:.28,lipThick:.12},trust:{}};
const run=(s=sample,all=false)=>compare([s],animals,axisWeight,all,all);

test('seven independent measurements; no cheek alias or automatic gender weighting',()=>{
  assert.deepEqual(Object.keys(run().axes),Object.keys(sample.raw));
  const edited=animals.map(a=>({...a,fem:42,norm:11,axes:{...a.axes,cheek:0.7}}));
  const scores=r=>r.ranked.map(s=>[s.a.id,s.pct]);
  assert.deepEqual(scores(compare([sample],edited,axisWeight)),scores(run()));
});
test('scores depend on the photo, not the distance from #1',()=>{
  const values=new Set();
  for(const eyeSize of [.035,.054,.072,.082,.094,.10]){
    const {ranked}=run({...sample,raw:{...sample.raw,eyeSize}});
    values.add(ranked[0].pct);
    ranked.forEach(({pct,score},i)=>{
      assert.equal(pct,Math.round(score*100));
      assert(pct>=0&&pct<=100&&(!i||score<=ranked[i-1].score));
    });
  }
  assert(values.size>1);
});
test('opting into extra animals does not change any existing score',()=>{
  const basic=run(),all=run(sample,true);
  assert.equal(basic.ranked.length,25);assert.equal(all.ranked.length,38);
  assert.deepEqual(all.ranked.filter(s=>!['funny','myth'].includes(s.a.tier)),basic.ranked);
  for(const {id,best} of all.mix){
    assert(parts[id]);assert.equal(best.fits[id],Math.max(...all.ranked.map(s=>s.fits[id])));
  }
});
test('jaw opening is not lip thickness, expressions lower confidence',()=>{
  const points=Array.from({length:478},(_,i)=>({x:i/500,y:.4}));
  for(const [i,y] of [[0,.5],[13,.53],[14,.54],[17,.58]])points[i]={x:.5,y};
  const closed=measure(points);
  points[14].y+=.1;points[17].y+=.1;
  const open=measure(points,[{categoryName:'jawOpen',score:.9}]);
  assert(Math.abs(closed.raw.lipThick-open.raw.lipThick)<1e-8);
  assert(open.trust.lipThick<closed.trust.lipThick);
});
test('card exports animal artwork without the face or point cloud',()=>{
  const page=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const share=page.slice(page.indexOf('async function shareCard'),page.indexOf("$('share').onclick"));
  assert.doesNotMatch(share,/srcImg|LM_DRAW|FRONT3|drawCloud|\bAX\b/);
  assert.match(share,/mix.map/);
  assert.doesNotMatch(page,/window\.__(?:raw|lm3?|ax|pfem|front|mat)\b/);
});

test('mythical and quirky filters are independent, including local feature winners',()=>{
  for (const myth of [true,false]) for (const wild of [true,false]) {
    const {ranked,mix}=compare([sample],animals,axisWeight,wild,myth);
    assert.equal(ranked.length,25+(myth?5:0)+(wild?8:0));
    assert.equal(ranked.some(x=>x.a.id==='hyeonmu'),myth);
    for(const {best} of mix)assert(ranked.includes(best));
    for(const {fits,score} of ranked){
      for(const value of [score,...Object.values(fits)])assert(value>=0 && value<=1);
    }
  }
});
test('wide noses and downturned eyes retain differences near scale limits',()=>{
  const axes=raw=>run({...sample,raw:{...sample.raw,...raw}}).axes;
  const lo=axes({noseWidth:.327,eyeSlant:-.012}),hi=axes({noseWidth:.342,eyeSlant:-.004});
  assert(lo.noseWidth<hi.noseWidth && lo.eyeSlant<hi.eyeSlant);
});

import vm from 'node:vm';
test('each enabled animal has a localized name and description',()=>{
  const context={window:{},document:{documentElement:{}},location:{pathname:'/animalface/',search:'?lang=ko'}};
  vm.runInNewContext(readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8'),context);
  const i=context.window.AF_I18N;
  for (const l of ['ko','tw','ja','en']) {
    i.setLang(l);
    for (const {id} of animals){
      const {name,desc}=i.animal(id);
      assert(name&&desc,l+':'+id);
      if(l!=='ko') assert.doesNotMatch(name+desc,/[가-힣]/,l+':'+id);
    }
  }
});

import {recommendation,signatures} from '../js/match.mjs';
import {anchorBoxes} from '../js/morph.mjs';
test('all animal masks have finite in-bounds eyes, mouth and nose targets',()=>{
  for(const a of animals){
    const anchors=anchorBoxes(a.boxes,a.id);
    assert(anchors.flat().every(x=>x>=0&&x<=1),a.id);
    assert(anchors[0][0]<anchors[1][0] && anchors[0][1]<anchors[2][1],a.id);
  }
});
test('3D preview emphasizes relevant features without mutating the match',()=>{
  const {ranked}=run(sample,true);
  const ids=ranked.map(x=>x.a.id);
  for (const [id,traits] of Object.entries(signatures)){
    const target=ranked.find(x=>x.a.id===id).target;
    const equal=ranked.map(x=>({...x,score:.8}));
    assert.equal(recommendation(target,equal),id);
    assert(traits.length>=2);
  }
  assert.deepEqual(ids,ranked.map(x=>x.a.id));
});

import {profiles} from '../js/profiles.mjs';
import {template,record} from '../js/morph.mjs';
test('each of the 38 species has its own relief and feature weights',()=>{
  assert.equal(animals.length,38);
  const cells=new Set();
  for(const {id} of animals){
    const {file,col,line,cols,rows,eyes,nose,mouth}=profiles[id];
    assert(col<cols && line<rows);
    cells.add([file,col,line].join('/'));
    assert(eyes[0]<nose[0]&&nose[0]<eyes[1]&&eyes[2]<nose[1]&&nose[1]<mouth[1],id);
    assert([...eyes,...nose,...mouth].every(n=>n>0&&n<724));
    assert(signatures[id].every(k=>k in sample.raw));
  }
  assert.equal(cells.size,38);
});
test('coarse share template discards precise measurements and photo metadata',()=>{
  const axes=Object.fromEntries(Object.keys(sample.raw).map(k=>[k,.45]));
  const a=template(axes);
  assert.deepEqual(a,template({...axes,eyeGap:.47,image:'private',landmarks:[1]}));
  assert.notDeepEqual(a,template({...axes,eyeGap:.9}));
  assert.equal(a.groups.length,3);
});
test('recorder refuses private or unbranded scenes before capture',async()=>{
  await assert.rejects(record({draw(){throw Error('leak')}}),/Private playback/);
});

import {faceClip} from '../js/morph.mjs';
test('face video requires explicit consent before processing any photo',()=>{
  for(const value of [undefined,null,false,0,1,'true',{}]){
    assert.throws(()=>faceClip(value),/Face consent required/);
  }
});

import {families,variants,breedPick,familyOf} from '../js/profiles.mjs';
test('breed gallery extends the 38 matches without duplicate candidates',()=>{
  const ids=[...animals,...variants].map(a=>a.id).sort();
  assert.equal(new Set(ids).size,42);
  assert.deepEqual(Object.keys(profiles).sort(),ids);
  for(const [family,forms] of Object.entries(families)){
    for(const id of forms)assert.equal(familyOf(id),family);
    assert(forms.slice(1).includes(breedPick(family,run().axes)));
  }
  for(const a of variants){
    assert(anchorBoxes(a.boxes,a.id).flat().every(n=>n>0&&n<1));
    assert(!run(sample,true).ranked.some(r=>r.a.id===a.id));
  }
});
