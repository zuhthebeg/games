// Per-hunt weather: a deterministic pick per quest+size, and a scene that changes look.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const T=await import('three');
const W=await import('../js/weather.js');
const {BIOMES}=await import('../js/models.js');

test('every arena biome has a weather list that starts from its clear look', () => {
  for (const b of Object.keys(BIOMES)) { const l = W.WEATHER_BY_BIOME[b]; assert.ok(l?.includes('clear'), b); for (const id of l) assert.ok(W.WEATHER_LOOK[id], id); }
});

test('the pick is the same for the same quest and size, and varies across hunts', () => {
  assert.equal(W.pickWeather('forest', 'q9', 1.07), W.pickWeather('forest', 'q9', 1.07));
  const seen = new Set(); for (let s = .82; s <= 1.24; s += .01) seen.add(W.pickWeather('forest', 'q9', s));
  assert.ok(seen.size >= 3, [...seen].join());
  assert.equal(W.pickWeather('forest', 'q9', 1, 'night'), 'night');
  assert.equal(W.pickWeather('abyss', 'q17', 1, 'nope'), W.pickWeather('abyss', 'q17', 1));
});

const scene = (biome) => { const B = BIOMES[biome], sc = new T.Scene(); sc.background = new T.Color(B.sky); sc.fog = new T.Fog(B.sky, B.fog[0], B.fog[1]);
  const sun = new T.DirectionalLight(B.sun, 1.9), hemi = new T.HemisphereLight(B.amb[0], B.amb[1], 1.2); return { sc, sun, hemi, B }; };

test('clear leaves the arena untouched; rain darkens it, shortens the fog and adds streaks', () => {
  const a = scene('forest'), v0 = W.applyWeather(a.sc, a, a.B, 'clear');
  assert.equal(a.sc.background.getHex(), a.B.sky); assert.equal(a.sun.intensity, 1.9); assert.equal(a.sc.children.length, 0); v0.update(.1, { x: 0, z: 0 });
  const b = scene('forest'), v = W.applyWeather(b.sc, b, b.B, 'rain');
  assert.ok(b.sun.intensity < 1.9 && b.sc.fog.far < b.B.fog[1]); assert.notEqual(b.sc.background.getHex(), b.B.sky);
  const lines = b.sc.children.find(o => o.isLineSegments); assert.ok(lines);
  v.update(.1, { x: 5, z: -3 }); const p = lines.geometry.attributes.position.array; assert.ok(p.some(x => x !== 0));
  v.dispose(); assert.equal(b.sc.children.length, 0);
});

test('night adds fireflies; a storm flashes the lights and calls thunder', async () => {
  const a = scene('forest'); W.applyWeather(a.sc, a, a.B, 'night'); assert.ok(a.sc.children.some(o => o.isPoints));
  const b = scene('cliff'); let thunder = 0; const v = W.applyWeather(b.sc, b, b.B, 'storm', { thunder: () => thunder++ });
  const h0 = b.hemi.intensity; let peak = 0; for (let i = 0; i < 400; i++) { v.update(.05, { x: 0, z: 0 }); peak = Math.max(peak, b.hemi.intensity); }
  assert.ok(peak > h0 * 1.5); await new Promise(r => setTimeout(r, 1400)); assert.ok(thunder >= 1);
});

test('the hunt applies weather outside practice and shows it in the HUD', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8'), m = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(g, /pickWeather\(d\.biome, quest\.id, this\.sim\.q\.size/); assert.match(g, /this\.weather\?\.update\(dt/);
  assert.match(m, /setWeather\(biome, wx, mon\)/);
});

test('rain follows wind, not camera translation; only nearby flat ground has a wet pass',()=>{
  const a=scene('forest'),ground=new T.Mesh(new T.PlaneGeometry(),new T.MeshStandardMaterial());
  const orig=ground.material.onBeforeCompile;
  const view=W.applyWeather(a.sc,a,a.B,'rain',{ground});
  const streaks=a.sc.children.find(o=>o.isLineSegments),rings=a.sc.getObjectByName('rain-touchdown');
  assert.ok(rings?.isInstancedMesh);
  view.update(0,{x:0,z:0});const p=streaks.geometry.attributes.position.array;
  const i=Array.from({length:p.length/6},(_,k)=>6*k).find(k=>Math.abs(p[k])<24&&Math.abs(p[k+2])<24);
  const x=p[i],z=p[i+2];view.update(.1,{x:4,z:-3});
  assert.ok(Math.abs(p[i]-x+.3)<.0001&&Math.abs(p[i+2]-z+.15)<.0001);
  for(let j=0;j<60;j++)view.update(1/60,{x:0,z:0});
  assert.ok(rings.count>0&&rings.count<=32);
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <roughnessmap_fragment>\n#include <opaque_fragment>'};
  ground.material.onBeforeCompile(shader);
  let disposed=false;shader.uniforms.rainMask.value.addEventListener('dispose',()=>disposed=true);
  view.dispose();assert.ok(disposed);assert.equal(ground.material.onBeforeCompile,orig);assert.equal(a.sc.children.length,0);
});

test('low mode omits water rings, reduced motion also avoids lightning flashes',()=>{
 for(const opts of [{low:true},{reduced:true}]){
  const a=scene('cliff'),ground=new T.Mesh(new T.PlaneGeometry(),new T.MeshStandardMaterial());
  const view=W.applyWeather(a.sc,a,a.B,'storm',{ground,...opts});
  assert.equal(a.sc.getObjectByName('rain-touchdown'),undefined);
  const start=a.hemi.intensity;
  if(opts.reduced)for(let j=0;j<450;j++){view.update(.04,{x:0,z:0});assert.equal(a.hemi.intensity,start);}
  view.dispose();
 }
});

test('snow size and speed vary without camera drag or more points; reduced motion slows the fall',()=>{
 for (const low of [false,true]) {
  const run=(reduced)=>{
    const a=scene('snow'),v=W.applyWeather(a.sc,a,a.B,'snowfall',{low,reduced});
    const f=a.sc.children.find(o=>o.isPoints).geometry.attributes;
    assert.equal(f.position.count,low?405:900);
    assert.ok(f.flake.getX(2)>f.flake.getX(0));
    f.position.setXYZ(0,0,8,0); f.position.setXYZ(2,0,8,0);
    v.update(.2,{x:4,z:5});
    assert.ok(f.position.getY(2)<f.position.getY(0));
    assert.ok(Math.abs(f.position.getX(0))<.5 && Math.abs(f.position.getZ(0))<.5);
    const distance=8-f.position.getY(0); v.dispose(); return distance;
  };
  assert.ok(run(true)<run(false)*.4);
 }
});
