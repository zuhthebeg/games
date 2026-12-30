// Beast Hunt — per-hunt weather and time of day (presentation only).
// Each hunt rolls one look for its arena: sky, fog, light and falling particles
// (rain, snow, ash, blowing sand, fireflies) plus lightning on storms. The pick is
// a hash of the quest id and the rolled monster size, so co-op partners (who share
// the plan's size) see the same sky. Nothing here touches the sim or the wire.
import * as THREE from 'three';

// Per-biome choices. 'clear' is listed more than once so the arena's normal
// look still comes up often.
export const WEATHER_BY_BIOME = {
  forest: ['clear', 'clear', 'rain', 'dusk', 'night'],
  snow: ['clear', 'clear', 'snowfall', 'night'],
  volcano: ['clear', 'clear', 'ash'],
  crystal: ['clear', 'clear', 'surge'],
  swamp: ['clear', 'mist', 'rain', 'night'],
  cliff: ['clear', 'clear', 'storm', 'dusk'],
  dune: ['clear', 'clear', 'sandstorm', 'dusk'],
  shore: ['clear', 'clear', 'rain', 'dusk'],
  abyss: ['clear', 'clear', 'surge'],
};

// sky: colour the sky/fog leans to (k = how far), fog: fog distance factor,
// sun/amb: light intensity factors, sunCol: sun tint, fall: particle kind,
// bolt: lightning interval [min,max] seconds.
export const WEATHER_LOOK = {
  clear: { icon: '' },
  rain: { icon: '🌧️', sky: 0x56636e, k: .7, fog: .62, sun: .42, amb: .72, sunCol: 0xc8d6e6, fall: 'rain', bolt: [14, 26] },
  storm: { icon: '⛈️', sky: 0x3e4752, k: .8, fog: .55, sun: .32, amb: .62, sunCol: 0xb8c6d8, fall: 'rain', heavy: true, bolt: [5, 11] },
  dusk: { icon: '🌇', sky: 0xe88456, k: .55, fog: .9, sun: .85, amb: .62, tint: .5, sunCol: 0xff9a58, fall: null },
  night: { icon: '🌙', sky: 0x0c1322, k: .9, fog: .58, sun: .3, amb: .26, tint: .8, sunCol: 0x8fb0ff, fall: 'fireflies' },
  snowfall: { icon: '🌨️', sky: 0xdfe7ee, k: .6, fog: .42, sun: .6, amb: .9, sunCol: 0xeef4ff, fall: 'snow' },
  ash: { icon: '🌋', sky: 0x241312, k: .6, fog: .66, sun: .72, amb: .8, sunCol: 0xff8a4a, fall: 'ash' },
  sandstorm: { icon: '🌪️', sky: 0xcf9c5c, k: .75, fog: .38, sun: .62, amb: .85, sunCol: 0xffc888, fall: 'sand' },
  mist: { icon: '🌫️', sky: 0x9aa892, k: .6, fog: .34, sun: .6, amb: .95, sunCol: 0xe8f0d8, fall: null },
  surge: { icon: '✨', sky: 0x3a1f5c, k: .45, fog: .8, sun: .9, amb: 1.1, sunCol: 0xd8c4ff, fall: 'sparks', pulse: true },
};

const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// The weather of one hunt. `force` (debug ?wx=) wins when it names a known look.
export function pickWeather(biome, questId, size, force = null) {
  if (force && WEATHER_LOOK[force]) return force;
  const list = WEATHER_BY_BIOME[biome] || ['clear'];
  return list[hashStr(`${questId}|${Math.round((Number(size) || 1) * 1000)}`) % list.length];
}

const lerpHex = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);

// A world-locked, mipmapped wetness mask. No reflection camera: only the
// colour of the sky at grazing angles and a roughness response to direct light.
function wetSoil(ground, sky, heavy, low) {
  const mat = ground.material, size = low ? 64 : 128;
  const bytes = new Uint8Array(size * size * 4);
  for (let j=0; j<size; j++) for (let i=0; i<size; i++) {
    const x=i*2*Math.PI/size, z=j*2*Math.PI/size;
    const hills=.41*Math.sin(x*2+Math.cos(z*3))+.28*Math.sin(3*z+Math.sin(3*x))+
      .18*Math.sin(x*6-z*5)+.13*Math.cos(x*9+z*8)+.075*Math.sin(18*x+15*z);
    const k=4*(j*size+i);
    bytes[k]=Math.round(255*THREE.MathUtils.smoothstep(hills,heavy?.12:.21,.46));
    bytes[k+1]=Math.round(125+60*Math.sin(z*16+2*Math.cos(x*4))+42*Math.cos(29*z+x*12));
    bytes[k+3]=255;
  }
  const mask=new THREE.DataTexture(bytes,size,size);
  mask.wrapS=mask.wrapT=THREE.RepeatWrapping;mask.generateMipmaps=true;
  mask.minFilter=THREE.LinearMipmapLinearFilter;mask.magFilter=THREE.LinearFilter;mask.needsUpdate=true;
  const previous=mat.onBeforeCompile, cacheKey=mat.customProgramCacheKey;
  mat.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    shader.uniforms.rainMask={value:mask};
    shader.uniforms.rainSky={value:sky};
    shader.vertexShader='varying vec2 wetUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwetUV = position.xz * .067;');
    shader.fragmentShader='varying vec2 wetUV; uniform sampler2D rainMask; uniform vec3 rainSky;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        vec2 pool = texture2D(rainMask, wetUV).rg;
        float basin = 1. - smoothstep(2.25,2.98,length(wetUV));
        float wet = basin * pool.r * (.48 + .52 * pool.g);
        roughnessFactor = mix(.88,.32,wet);
        diffuseColor.rgb *= .81 - .32 * wet;`)
      .replace('#include <opaque_fragment>',`
        float glance = 1. - max(dot(normal, normalize(vViewPosition)),0.);
        outgoingLight = mix(outgoingLight, rainSky, wet * (.09 + .55*glance*glance));
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey=()=> 'bh-rain-soil-1';
  mat.needsUpdate=true;
  return ()=>{mask.dispose();mat.onBeforeCompile=previous;mat.customProgramCacheKey=cacheKey;mat.needsUpdate=true;};
}

// One bounded batch. The rings stay at the actual touchdown, even on a camera pan.
function rainRings(scene,objs){
  const limit=32,geo=new THREE.RingGeometry(.76,1,12).rotateX(-Math.PI/2);
  const mesh=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({
    color:0xa4cedf,transparent:true,opacity:.34,depthWrite:false,fog:true
  }),limit);
  mesh.name='rain-touchdown';mesh.frustumCulled=false;mesh.count=0;mesh.renderOrder=-2;
  scene.add(mesh);objs.push(mesh);
  const drops=Array.from({length:limit},()=>({age:1})),matrix=new THREE.Matrix4();
  let cursor=0;
  return {
    add(x,z){const d=drops[cursor++%limit];d.x=x;d.z=z;d.age=0;},
    step(dt){
      mesh.count=0;
      for(const d of drops){
        d.age+=dt;if(d.age>=.28)continue;
        const r=.045+.57*d.age;
        matrix.makeScale(r,1,r).setPosition(d.x,.012,d.z);
        mesh.setMatrixAt(mesh.count++,matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
  };
}

// Applies `id` to a built hunt scene and returns { id, update(dt, camPos), dispose }.
// lights = { sun, hemi } as created by the Hunt; base = arena.B (biome palette).
export function applyWeather(scene, lights, base, id, { low = false, thunder = null, ground = null, reduced = false } = {}) {
  const L = WEATHER_LOOK[id] || WEATHER_LOOK.clear, objs = [];
  let dry = null, rings = null;
  const view = { id, update() {}, dispose() { dry?.(); dry=null; for (const o of objs) { scene.remove(o); if(o.isInstancedMesh)o.dispose(); o.geometry?.dispose(); o.material?.dispose(); } } };
  if (id === 'clear' || !L.sky) return view;
  const sky = lerpHex(base.sky, L.sky, L.k);
  scene.background = sky.clone(); scene.fog.color.copy(sky);
  scene.fog.near = base.fog[0] * L.fog; scene.fog.far = base.fog[1] * L.fog;
  lights.sun.intensity *= L.sun; lights.sun.color.lerp(new THREE.Color(L.sunCol), .7);
  lights.hemi.intensity *= L.amb; lights.hemi.color.lerp(sky, L.tint ?? .35); lights.hemi.groundColor.lerp(sky, (L.tint ?? .35) * .6);
  const sun0 = lights.sun.intensity, hemi0 = lights.hemi.intensity;

  if (ground && L.fall==='rain') {
    dry=wetSoil(ground,scene.background,L.heavy,low);
    if(!low && !reduced) rings=rainRings(scene,objs);
  }
  // Falling particles live in a box that follows the camera.
  const BOX = 34, TOP = 22;
  let fall = null;
  if (L.fall === 'rain' || L.fall === 'sand') {
    const rain = L.fall === 'rain', n = Math.round((rain ? (L.heavy ? 1500 : 1000) : 900) * (low ? .45 : 1));
    const pos = new Float32Array(n * 6), seed = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { seed[i * 3] = (Math.random() - .5) * BOX * 2; seed[i * 3 + 1] = Math.random() * TOP; seed[i * 3 + 2] = (Math.random() - .5) * BOX * 2; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.LineBasicMaterial({ color: rain ? 0xc6dcec : 0xe8c890, transparent: true, opacity: rain ? (reduced ? .18 : L.heavy ? .41 : .35) : .5, depthWrite: false, fog: true });
    const lines = new THREE.LineSegments(g, m); lines.frustumCulled = false; scene.add(lines); objs.push(lines);
    // rain falls fast and slightly slanted; sand blows sideways and low.
    const v = rain ? new THREE.Vector3(-3, -26, -1.5) : new THREE.Vector3(24, -1.2, 7), len = rain ? .045 : .06;
    fall = { rain, n, seed, g, v, len, top: rain ? TOP : 6 };
  } else if (L.fall) {
    const kind = L.fall, n = Math.round(({ snow: 900, ash: 600, fireflies: 90, sparks: 260 })[kind] * (low ? .45 : 1));
    const snow = kind === 'snow', box = snow ? 23 : BOX, ceiling = snow ? 16 : TOP;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * box * 2; pos[i * 3 + 1] = Math.random() * ceiling; pos[i * 3 + 2] = (Math.random() - .5) * box * 2; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const col = { snow: 0xffffff, ash: 0x8a8480, fireflies: 0xd8ff6a, sparks: 0xc8a8ff }[kind];
    const glow = kind === 'fireflies' || kind === 'sparks';
    const m = new THREE.PointsMaterial({ color: col, size: { snow: .2, ash: .16, fireflies: .4, sparks: .2 }[kind], transparent: true, opacity: glow ? .95 : .9, depthWrite: false, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !glow });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', 'gl_PointSize = min(gl_PointSize, 10.0);\n#include <fog_vertex>');
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_particle_fragment>', '#include <map_particle_fragment>\nfloat wxR = length(gl_PointCoord * 2. - 1.); if (wxR > 1.) discard; diffuseColor.a *= 1. - wxR * wxR;');
    };
    m.customProgramCacheKey = () => 'weather-soft-points';
    if (snow) {
      // Scale and terminal speed share a weight. Fade near the lens and at
      // the volume edges to hide wrapping, rather than adding another layer.
      const flakes = Float32Array.from({length:n}, (_, i) => (i * 47 % 101) / 100);
      g.setAttribute('flake', new THREE.BufferAttribute(flakes, 1));
      m.opacity = reduced ? .48 : .92;
      const soft = m.onBeforeCompile;
      m.onBeforeCompile = sh => {
        soft(sh);
        sh.vertexShader = 'attribute float flake; varying float veil;\n' + sh.vertexShader.replace('#include <fog_vertex>', `
          gl_PointSize = min(gl_PointSize * (.48 + .75 * flake), 8.);
          veil = smoothstep(.9, 3.6, -mvPosition.z) * (.58 + .42 * flake)
            * (1. - smoothstep(18., 23., length(cameraPosition.xz - position.xz)))
            * smoothstep(0., .65, position.y) * (1. - smoothstep(14., 16., position.y));
          #include <fog_vertex>`);
        sh.fragmentShader = 'varying float veil;\n' + sh.fragmentShader.replace('#include <map_particle_fragment>',
          '#include <map_particle_fragment>\ndiffuseColor.a *= veil;');
      };
      m.customProgramCacheKey = () => 'weather-snow-depth';
    }
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts); objs.push(pts);
    const v = { snow: [1.2, -2.6, .4], ash: [.6, -.9, .3], fireflies: [0, 0, 0], sparks: [0, 1.1, 0] }[kind];
    fall = { kind, n, g, m, v, box, top: kind === 'fireflies' ? 4 : ceiling };
  }

  let t = 0, nextBolt = L.bolt && !reduced ? L.bolt[0] * .5 + Math.random() * 3 : Infinity, flash = 0;
  view.update = (dt, cam) => {
    t += dt;
    if (fall) {
      const a = fall.g.attributes.position, cx = cam?.x || 0, cz = cam?.z || 0;
      if (fall.seed) {
        // Rebase the rain volume only at its boundaries; don't glue rain to the camera.
        const dx=fall.rain?cx-(fall.cx??cx):0, dz=fall.rain?cz-(fall.cz??cz):0;
        fall.cx=cx;fall.cz=cz;
        const step=fall.rain&&reduced ? dt*.38 : dt;
        const { n, seed, v, len, top } = fall;
        for (let i = 0; i < n; i++) {
          let x = seed[i * 3] + v.x * step-dx, y = seed[i * 3 + 1] + v.y * step, z = seed[i * 3 + 2] + v.z * step-dz;
          if (rings && y<0) {
            const px=cx+x-v.x*y/v.y, pz=cz+z-v.z*y/v.y;
            if(px*px+pz*pz<49*49 && x*x+z*z<13*13) rings.add(px,pz);
          }
          if (Math.abs(x)>3*BOX) x%=2*BOX;
          if (Math.abs(z)>3*BOX) z%=2*BOX;
          if (y < 0) y += top; if (y > top) y -= top;
          if (x > BOX) x -= BOX * 2; if (x < -BOX) x += BOX * 2; if (z > BOX) z -= BOX * 2; if (z < -BOX) z += BOX * 2;
          seed[i * 3] = x; seed[i * 3 + 1] = y; seed[i * 3 + 2] = z;
          const j = i * 6; a.array[j] = cx + x; a.array[j + 1] = y; a.array[j + 2] = cz + z;
          a.array[j + 3] = cx + x - v.x * len; a.array[j + 4] = y - v.y * len; a.array[j + 5] = cz + z - v.z * len;
        }
      } else {
        const { n, v, top, kind, box } = fall, p = a.array;
        const snow = kind === 'snow', step = snow && reduced ? dt * .32 : dt;
        const gust = snow && !reduced ? Math.pow(Math.max(0, Math.sin(t * 1.07)), 4) : 0;
        for (let i = 0; i < n; i++) {
          const j = i * 3, w = Math.sin(t * (kind === 'fireflies' ? .9 : .6) + i * 1.7);
          let x = p[j] - cx, y = p[j + 1], z = p[j + 2] - cz;
          if (snow) {
            const weight = fall.g.attributes.flake.array[i];
            x += (.72 + (1.2 - weight * .55) * (gust * 3.1 + w * .72)) * step;
            y -= (1.12 + 1.83 * weight) * step;
            z += (.26 + Math.cos(t * .91 + i) * .56 + gust * .68) * step;
          } else {
            x += (v[0] + w * (kind === 'fireflies' ? .8 : .35)) * dt; y += (v[1] + (kind === 'fireflies' ? Math.cos(t * .7 + i) * .4 : 0)) * dt; z += (v[2] + Math.cos(t * .5 + i) * .3) * dt;
          }
          if (kind === 'fireflies') { if (y < .4) y = .4; if (y > top) y = top; }
          else { if (y < 0) y += top; if (y > top) y -= top; }
          if (x > box) x -= box * 2; if (x < -box) x += box * 2; if (z > box) z -= box * 2; if (z < -box) z += box * 2;
          p[j] = cx + x; p[j + 1] = y; p[j + 2] = cz + z;
        }
        if (kind === 'fireflies') fall.m.opacity = .55 + .4 * Math.sin(t * 2.3);
      }
      rings?.step(dt);
      a.needsUpdate = true;
    }
    // Lightning: a white flash on sky and lights, thunder a moment later.
    if (t >= nextBolt) {
      flash = 1; nextBolt = t + L.bolt[0] + Math.random() * (L.bolt[1] - L.bolt[0]);
      if (thunder) setTimeout(() => thunder(), 350 + Math.random() * 900);
    }
    if (L.pulse) flash = Math.max(flash, Math.pow(Math.max(0, Math.sin(t * .55)), 18) * .5);
    if (flash > 0) {
      const k = Math.min(1, flash);
      scene.background.copy(sky).lerp(L.pulse ? new THREE.Color(0x9a6aff) : new THREE.Color(0xe8f0ff), k * .7);
      scene.fog.color.copy(scene.background);
      lights.hemi.intensity = hemi0 * (1 + k * (L.pulse ? 1.2 : 2.6)); lights.sun.intensity = sun0 * (1 + k * (L.pulse ? .4 : 1.4));
      flash = L.pulse && !L.bolt ? 0 : Math.max(0, flash - dt * (flash > .6 ? 9 : 3.2));
      if (flash === 0 && !L.pulse) { scene.background.copy(sky); scene.fog.color.copy(sky); lights.hemi.intensity = hemi0; lights.sun.intensity = sun0; }
    }
  };
  return view;
}
