# RAINLINE / 레인라인

A two-lap sprint through a fictional Korean city. Four computer drivers share the road with the player. The race starts under the elevated line on 한빛대로, follows the market lanterns through 청운시장, enters 달빛터널 and emerges by the gantries of 해진부두.

## Running locally

Serve the repository root over HTTP, for example with `python3 -m http.server 8080 --bind 127.0.0.1`. Open `http://127.0.0.1:8080/rainline/`. The only import outside this folder is the repository's Three.js module, which loads its sibling core module. The site needs WebGL 2, modern ES modules and a system font with Korean glyphs. All geometry, signs, materials and sound originate locally. No build step, third party art or external services.

## Driving

- Choose **출발** or press Enter. Steering uses A/D or the left/right arrows. Automatic throttle aims for 92 km/h. Hold W or Up for 102 km/h.
- Hold Space, S or Down to brake. Above 47 km/h, steer and brake together to initiate a slide. Ease off the steering or countersteer while holding the brake. The slip angle and turn curvature contribute to the meter.
- Release at 52–76% for 1.1 seconds of turbo or in the orange zone from 76% up to full for 2.25 seconds. A full meter overheats. Hard wall contact cancels the charge and kicks the kart back onto the road.
- Each split has a narrower orange **인코스** on the inside of a bend. The cyan **터보** line on the outside builds charge over distance and fires on exit. Passing a rival within a kart width plus a small clearance gives a brief burst.
- On touch devices, use the left pair of buttons to steer. Hold 드리프트 with another finger, then lift it to release. 가속 adds speed on the straights.
- Escape, P or the pause icon freezes the race. Hiding the tab pauses it too. Resume with 계속하기. The finish shows position, elapsed time, lap splits, boosts and collisions. Enter or 다시 시작 runs a fresh race. Best times use rainline.best and rainline.bestPro separately. rainline.pro and rainline.mute remember choices. Original 96-second music starts after a gesture, follows pause and mute. Select 상급 for faster rivals. On supported devices the title quality button toggles the lowfx query between 0 (reflections) and 1 (lightweight).

## Simulation

`course.js` samples a hand-laid periodic cubic curve at approximately one-metre intervals. Its length is 1,538 m. A road frame consists of centre position, right vector, heading and signed curvature. The same frame places the track, city, racing lines, barriers and minimap.

`race.js` runs at 120 Hz without the DOM or Three.js. Local yaw, grip, steering, longitudinal speed, lateral displacement and rear slip drive the kart. Partial turning assistance still lets the kart run wide. Centreline progress accounts for the actual radius of an offset line. This is an arcade model with bounded steering, no reversing, and contact impulses instead of rigid-body pileups. AI picks passing lines, brakes for curvature and adjusts pace by at most about 2 m/s based on the gap. Race time is simulated time. The frame accumulator accepts at most 150 ms per frame to avoid tunnelling and large jumps on stalled devices. Severe stalls therefore slow the race.

`main.js` owns countdown, pause, finish, input capture, timing, HUD and storage. `sound.js` mixes pitch-tracking motor harmonics, filtered tire noise, wet road hiss, rain, wind, turbo and transient cues through a Web Audio compressor. Audio starts with the start gesture.

## Rendering

- `kart.js` builds the exposed chassis, profiled tires, wheel hardware, exhaust, cooling fins, seat, driver and helmet. Rigid parts are joined by material. Wheel hubs, chassis, torso and helmet retain independent transforms. Rivals consolidate more surfaces into vertex-colored assemblies.
- `city.js` batches buildings, fascia, shop windows, rails, cables, trim, signs, lamps and route markers in 112 m sections using instanced geometry and texture atlases. Distant sections are culled. Shops and windows use generated emissive art. Some motifs repeat.
- `textures.js` generates tiled aggregate, normal and roughness data, brushed metal, paint, concrete and a lighting environment. The environment supplies highlights on PBR materials. All visible architecture is geometry. The road shader combines aggregate, patchy water, worn stripes, wet specular response and a localized brake-light pool.
- `render.js` mirrors the camera and its up vector across the horizontal road, renders the world and karts to a separate half-float target at 61% linear resolution, then projects road positions through that camera's view-projection matrix. The asphalt, contact shadows and particles are excluded from the mirror pass. Animated normal distortion, roughness taps, Fresnel and fog control reflected light.
- Thresholded, quarter-resolution two-pass bloom and a filmic color curve affect the 3D image. The Korean interface is composited after the canvas. Additive tapered light shafts and sprites approximate scattering. Instanced droplets and streaks suggest tire spray and rain. These effects use approximations, with no volumetric ray marching or full dynamic shadow maps.
- `?lowfx=1`, a coarse primary pointer, or lack of float render-target support selects the cheaper path. It uses an unsigned-byte target, procedural amber/cyan wet highlights in place of the mirror pass, reduced particle and view distances, and a smaller pixel cap. Bloom stays enabled. The renderer adjusts resolution between 56% and 100% of the initial budget using batches of 45 frame times during play.

## Director inspection and QA

`window.rainlineState()` returns a detached snapshot. It exposes mode, countdown, time, course length, lap times, rank, car states, drift, charge, laneCharge, hits, turbos, routes, input names, mute, best and renderer counters. `cars[0]` is the player. Its `s` is cumulative metres, `d` is rightward offset, `v` is m/s and `boost` is remaining seconds. Mutating the snapshot has no effect. There are no production driver, teleport or clock controls.

Run these from `rainline/` with the workspace Node and Playwright. Set `CHROMIUM` to override the local Chromium executable.

```sh
for file in *.js tests/*.js tests/*.mjs; do node --check "$file" || exit 1; done
node tests/race.test.mjs
node tests/browser.mjs desktop
node tests/browser.mjs low
node tests/browser.mjs touch
node tests/browser.mjs race
node tests/browser.mjs live
```

The test server binds loopback, serves a narrow set of local files and rejects remote page requests. Browser captures go to ignored `qa/`. Desktop and low test drift, timed release, pause, visibility and saved mute. Touch uses Chromium multi-contact events, orientation changes, small viewports and DOM bounds. Live runs with normal animation frames.

Only tests install a controlled animation clock. The browser race injects a draw-skip guard into the served test copy of the renderer to reduce software GPU work. It renders selected checkpoints and the finish. The driver in `tests/drive.js` uses steering and acceleration inputs, with no position, velocity or ranking overrides. The simulation suite also drives both routes, compares unattended runs and tests impacts, recovery, overheating, closure and long-run bounds. Software rendering and emulated touch do not measure physical phone frame rates or speaker quality.
