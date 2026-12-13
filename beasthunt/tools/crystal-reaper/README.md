# Crystal Reaper (수정낫) build

Original monster for quest q12, made entirely in code; no downloaded assets.

```bash
python -m venv /tmp/bvenv && /tmp/bvenv/bin/pip install bpy   # Blender 5.3 as a module (Python 3.13)
/tmp/bvenv/bin/python build.py ../../assets/monsters/CrystalReaper.glb --preview /tmp/reaper   # also saves reaper.blend
/tmp/bvenv/bin/python preview.py /tmp/reaper/reaper.blend /tmp/reaper/pv idle:1 swipe:20   # Cycles CPU check renders
node ../../test/monster-floor-calibrate.mjs CrystalReaper   # refresh floor supports after a rebuild
```

Pipeline: metaball sculpt → voxel remesh → Voronoi chitin grooves → decimate (~7.5k tris) → vertex colours → 28-bone rig (spine, neck/head/jaw, two scythe arms, digitigrade legs, 6-bone tail) → bone-heat skin weights (normalised, 4 influences) → rigid hard parts on bones → 13 keyframed clips → glTF with one NLA track per clip.

Breakable parts are named `BRK_<head|arms|tail>_<stub|tip|end>`; `js/monster-shards.js` hides the tips on a break, drops copies as debris and relights the stubs. Bump `GLB_V.CrystalReaper` in `js/monster-actor.js` whenever the GLB changes.
