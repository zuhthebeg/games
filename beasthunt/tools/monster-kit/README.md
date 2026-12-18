# Monster kit (2026-12-13 monsters)

Shared Blender 5.3 helpers for the monsters added after the Crystal Reaper. Everything is made in code; no downloaded meshes, textures or animations.

```bash
python -m venv /tmp/bvenv && /tmp/bvenv/bin/pip install bpy        # Blender 5.3 as a module
cd tools/monster-kit
/tmp/bvenv/bin/python weaver.py ../../assets/monsters/SwampWeaver.glb --preview /tmp/wv   # also saves weaver.blend
/tmp/bvenv/bin/python preview.py /tmp/wv/weaver.blend /tmp/wv/pv idle:1 web:30            # Cycles CPU check renders
node ../../test/monster-floor-calibrate.mjs SwampWeaver                                    # refresh floor supports
```

`kit.py` holds the pipeline the Crystal Reaper proved (metaball sculpt → voxel remesh → Voronoi plate grooves → decimate → vertex colours → bone-heat skin weights → rigid hard parts on bones → keyframed clips, one NLA track each → glTF). Each monster script only describes its bones, body blobs, hard parts and poses.

| Script | Monster | Quest | Body plan |
|---|---|---|---|
| `weaver.py` | Swamp Weaver (독그물) | q13 | eight-legged spider, rigid chitin legs, web/venom attacks |
| `gale.py` | Gale Wing (폭풍날개) | q14 | two-legged storm wyvern, wings of rigid blade feathers, gust/dive/feather volleys |
| `wyrm.py` | Dune Wyrm (모래굴뱀) | q15 | long sand serpent with two short spade claws, three-way crystal mandibles and a tail drill; burrows under the hunter, quakes, spits sand |
| `crab.py` | Bastion Crab (성채게) | q16 | wide six-legged shore crab with a stone fortress on its back and two big pincers; shell guard, tower mortar, sideways ram |
| `lantern.py` | Source Lantern (근원등불) | q17 | floating abyssal angler with a glowing lure, fin rays and a tail fan; lure beam (both ways below half health), prism rain, light rings |
| `moth.py` | Eclipse Moth (월식나방) | q24 | four cambered wings, feathered antennae, articulated streamers, eclipse and cross stitch |
| `scorp.py` | Sand-tail Scorpion (모래꼬리 전갈) | q27 | eight-legged desert scorpion, two pincers, a five-segment tail with an amber venom sting; sting stab with a venom puddle, sand whirlpool that drags hunters in |
| `scarab.py` | Cannon Scarab (화포 풍뎅이) | q40 | volcano beetle with an obsidian magma-veined shell, a rhinoceros horn, two spiked forelegs and a rear cannon; brood volley of eggs that land on the hunters and burst in turn, back blast behind it |

Clip names match sim attack keys (`web`, `pool`, `hop`, ...); `swipe`/`smash`/`rush` stand for bite/stomp/charge. Authored timing follows the `MA` windup/active/recover split in `js/sim.js` (`kit.phases`). Breakable parts are named `BRK_<head|arms|tail>_<stub|tip...>`; bump `GLB_V.<Name>` in `js/monster-actor.js` whenever a GLB changes.
