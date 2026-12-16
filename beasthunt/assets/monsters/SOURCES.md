# Embedded game actor sources

Approved user request 33129: Mixamo main actors and one Gobkit training projection. These are embedded game assets, not a model download/redistribution product. Raw FBX, private review server credentials and private gate keys are not included.

- Maw.glb — private user-provided Mixamo FBX, existing game-animation bake; 14,159,492 bytes; SHA256 818453466c349974994de74cbebc1eb46b129111c0bf85e97bee7a9835ab3099.
- Mutant.glb — same authorized source/bake workflow; SHA256 087043fdb8a7199c3c1eed6efb021933b18ff20e5cc6535b4466cb36c2d74f78.
- Pumpkinhulk.glb — same authorized source/bake workflow; SHA256 6c2e99ae73218a17fb6f31354b38b01d4bb1944db4bd76549f3a9cb2818b8574.
- OrcChainBrute.glb — Gobkit free pack, CC0 1.0 per existing input metadata; SHA256 00949aae1a21ab48ddb9a530a96a1c2388d129bed4495d93ec1e20d09b413d6f.

Exact existing derived GLB bytes copied without decimation, recoloring, material/texture rewriting or rig replacement. The three Mixamo rigs have respectively 64/37/66 bones and retain all thirteen original named clips. Orc retains its seven own clips. Runtime actor clones own geometry/material/skeleton/mixer; page templates own original embedded textures.

## License evidence

- Adobe official Mixamo FAQ (verified 2026-11-17): https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html — characters and animations may be used royalty-free in personal, commercial and non-profit projects, explicitly including video games. This ledger covers incorporation in this game, not standalone asset resale or a model-download product. Raw FBX remains private.
- Gobkit official free-model metadata: https://gobkit.com/api/free and gallery https://gobkit.com/freebies — the acquired OrcChainBrute metadata records CC0 1.0. License text: https://creativecommons.org/publicdomain/zero/1.0/legalcode.en . Source metadata and original model hashes were recorded during acquisition and independently checked against the copied file.

## Necessary progression compatibility

Quest IDs, save key, material IDs, forge costs, stock, HP, quest shards and wallet gold are unchanged. New main actors have no supported part-break presentation, so their former one-horn and one-tail break slots become one-horn and one-tail clear slots. This is an explicit change in accessibility, not an additional reward roll: it does not exceed the former fully-broken clear budget (5 low-rank / 7 high-rank total materials), and supplied break flags never stack another copy. Warrok loot is unchanged. Independent economy review B2 confirmed the exact trade-off: compared with an old clear breaking neither part, each affected clear now yields two more materials (LR 3 to 5; HR 5 to 7); compared with an old clear breaking both parts, the budget is identical. There is no extra loot RNG draw, stacking bonus, forge-cost change or existing-stock modification. Parent product decision on 2026-11-17 accepts this bounded accessibility increase because the approved new roster has no part-break mechanic and existing crafting materials must remain obtainable. This is not a claim that old no-break-clear yields are unchanged.

## Technical transforms

Only selected actors load. Original clip tracks are cloned without editing. After evaluation, hips are centered in the actor's ground plane using world-space axes (the original author axes differ). Sim owns leap translation; root-only floor correction uses original skinned support vertices selected from 49 poses in every original clip. No per-bone conversion. Three's updateMatrixWorld, including SkinnedMesh bind inverse maintenance, runs before skin reads; repeated paused poses are tested. This CPU proof is not a rendered/GPU or physical-phone approval.

## CrystalReaper.glb (2026-12-13)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/crystal-reaper/build.py` with Blender 5.3 as a Python module (`pip install bpy`): metaball implicit body → voxel remesh → chitin plate grooves (Voronoi) → decimate → vertex-colour shading → 28-bone armature with bone-heat automatic weights → rigid crown, scythes and tail club parented to bones with `BRK_<part>_<stub|tip|end>` names → 13 procedural clips (idle, walk, run, swipe, smash, spin, rush, leap, cast, roar, flinch, topple, dead) → glTF export. Same licence as the rest of the repository. Floor supports come from `test/monster-floor-calibrate.mjs CrystalReaper` on the body mesh only.

## SwampWeaver.glb (2026-12-13)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/weaver.py` (shared helpers in `tools/monster-kit/kit.py`) with Blender 5.3: metaball spider body → voxel remesh → Voronoi plate grooves with chevron vertex colours → 33-bone rig (body, head, abdomen, fangs, palps, eight three-segment legs) → rigid chitin leg shells, hooked forelegs, fangs and venom-sac spikes named `BRK_<part>_<stub|tip>` → 13 clips (idle, walk, run, swipe, smash, rush, web, pool, hop, roar, flinch, topple, dead). Floor supports from `test/monster-floor-calibrate.mjs SwampWeaver` over all meshes, since the legs are rigid shells.

## GaleWing.glb (2026-12-13)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/gale.py` with Blender 5.3: metaball body (barrel torso, keel chest, long neck, drumstick thighs, tail) → voxel remesh → grooves with storm-bar vertex colours → 27-bone rig (two digitigrade legs, two wing arms of shoulder/upper arm/forearm/hand, neck, jaw, five-bone tail) → rigid bladed feathers riding the wing bones, beak, talons, gold crest, primary feathers and tail fan named `BRK_<part>_<stub|tip>` → 13 clips (idle, walk, run, swipe, spin, rush, gust, skydive, feathers, roar, flinch, topple, dead). Floor supports from `test/monster-floor-calibrate.mjs GaleWing` over all meshes.

## DuneWyrm.glb (2026-12-13)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/wyrm.py` with Blender 5.3: metaball serpent body (head, two neck and two spine segments, six tail segments) → voxel remesh → banded vertex colours with a pale belly → 19-bone rig (spine, neck, head, three mandibles, six-bone tail, two short digging arms) → rigid dorsal plates, armoured helm, brow horns, glowing eyes and throat, crystal mandibles, spade claws and tail drill named `BRK_<part>_<stub|tip>` → 13 clips (idle, walk, run, swipe, spin, rush, cast, burrow, quake, roar, flinch, topple, dead). `kit.make_rig` now hands the weights of rigid bones to their nearest skinned parent so no skin is left at rest. Floor supports from `test/monster-floor-calibrate.mjs DuneWyrm` over all meshes.

## BastionCrab.glb (2026-12-13)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/crab.py` with Blender 5.3: metaball carapace (wide flat shell, front shelf, plastron, mouth block) → voxel remesh → rust-red vertex colours with a pale belly → 32-bone rig (body, head, two eye stalks, a fortress bone, two four-bone pincers, six three-bone legs) → rigid stone fortress (hexagonal keep, side and rear towers, curtain walls, gate, glowing windows), rim thorns, eye stalks, pincer segments and fingers; eye bulbs and brow spikes, pincer fingers and teeth, and tower battlements named `BRK_<part>_<stub|tip>` → 13 clips (idle, walk, run, swipe, smash, spin, shell, mortar, scuttle, roar, flinch, topple, dead). Floor supports from `test/monster-floor-calibrate.mjs BastionCrab` over all meshes.

## SourceLantern.glb (2026-12-13)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/lantern.py` with Blender 5.3: metaball angler body (round head, wide underslung jaw, tapering tail) → voxel remesh → deep-blue vertex colours with a pale glowing belly → 22-bone rig (hips, head, jaw, four-bone lure, three-bone tail, two pectoral and two back fins, eight tendril bones) → crystal fangs, lure stalk and bulb, fin rays and tail fan; fangs and lure crystals, fin rays and tail-fan rays named `BRK_<part>_<stub|tip>` → 13 clips (idle, walk, run, swipe, spin, rush, beam, rain, nova, roar, flinch, topple, dead). The beam pose straightens the lure forward so the beam leaves from the bulb. Floor supports from `test/monster-floor-calibrate.mjs SourceLantern` over all meshes.

## MireToad.glb (2026-12-13)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/toad.py` with Blender 5.3: metaball toad body (squat torso, broad flat head, puffed throat, heavy rump) → voxel remesh → warty swamp-green vertex colours with a pale belly → 16-bone rig (hips, head, jaw, throat sac, two three-bone arms, two three-bone legs) → gold eyes, brow horns, tongue, glowing throat sac, venom claws, toes, rump and back venom glands; brow horns, claw tips and rump glands named `BRK_<part>_<stub|tip>` → 13 clips (idle, walk, run, swipe, smash, spin, tongue, flop, bubbles, roar, flinch, topple, dead). The sac bone is keyed with uniform scale so the throat swells in the bubble and roar clips (kit.py now supports `('s', k)` scale keys). Floor supports from `test/monster-floor-calibrate.mjs MireToad` over all meshes.

## StormPangolin.glb (2026-12-13)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/pangolin.py` with Blender 5.3: a long low body covered in overlapping bmesh shingle plates (slate blue with glowing yellow edges), a pointed snout with a crest of crackling plates, two digging forearms with three claws each and a heavy plated tail → 20-bone rig (hips, chest, neck, head, four tail bones, two three-bone arms, two three-bone legs); crest plates, claws and tail plates named `BRK_<part>_<stub|tip>` → 13 clips (idle, walk, run, swipe, smash, spin, roll, bolts, chain, roar, flinch, topple, dead). The roll clip curls the body into a ball and spins the hips. Floor supports from `test/monster-floor-calibrate.mjs StormPangolin` over all meshes.

## FrostTusk.glb (2026-12-13)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/mammoth.py` with Blender 5.3: metaball mammoth body (high shoulder hump, domed head, ear flaps, column legs) → voxel remesh → shaggy brown vertex colours with frosted tips → 22-bone rig (hips, chest, neck, head, four-bone trunk, two tail bones, two three-bone arms, two three-bone legs) → a single-sided bmesh fur coat of jagged strips round the body, curved ivory tusks with ice tips, frost shards on the hump, beard and nails; tusk tips, knee ice and tail ice named `BRK_<part>_<stub|tip>` → 13 clips (idle, walk, run, swipe, smash, spin, trunk, stampede, blizzard, roar, flinch, topple, dead). Floor supports from `test/monster-floor-calibrate.mjs FrostTusk` over all meshes.

## MagmaHydra.glb (2026-12-13)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/hydra.py` with Blender 5.3: metaball crouched serpent body with three long necks rising from the chest (centre neck tallest), horned heads with open jaws → voxel remesh → dark basalt vertex colours with glowing magma plates, eyes and throat glow → 33-bone rig (hips, chest, three three-bone necks with head and jaw each, four tail bones, two three-bone front arms, two three-bone legs) → fangs, head horns, front talons and tail spikes, named `BRK_<part>_<stub|tip>` → 13 clips (idle, walk, run, swipe, smash, spin, fan, lunge, geyser, roar, flinch, topple, dead). Floor supports from `test/monster-floor-calibrate.mjs MagmaHydra` over all meshes.

## PrismColossus.glb (2026-12-14)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/golem.py` with Blender 5.3: upright faceted stone biped (decimated, flat shaded, dark grooved stone vertex colours) with violet and pale crystal growths, a glowing heart crystal and three floating orbs → 21-bone rig (hips, spine, chest, head, two four-bone arms with scalable hands, two three-bone legs, three orbs) → crown crystals, knuckle crystals and back cluster, named `BRK_<part>_<stub|tip>` → 13 clips (idle, walk, run, swipe, smash, spin, cage, fist, orbit, roar, flinch, topple, dead). Floor supports from `test/monster-floor-calibrate.mjs PrismColossus` over all meshes.

## MossStag.glb (2026-12-16)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/stag.py` with Blender 5.3: metaball deer body with a long neck, slim legs and a short tail → voxel remesh → bark-brown and moss-green vertex colours → 18-bone rig (hips, chest, neck, head, two tail bones, two three-bone front legs, two three-bone hind legs) → mossy antler tines with flower buds, bark plates on the forelegs and the tail tuft, named `BRK_<part>_<stub|tip>` → 14 clips (idle, walk, run, swipe, smash, spin, rush, leap, roots, bloom, roar, flinch, topple, dead). Floor supports from `test/monster-floor-calibrate.mjs MossStag` over all meshes.

## EclipseMoth.glb (2026-12-16)

Original mesh, vertex colors, rig and animation made for Beast Hunt in Blender 5.3
with `tools/monster-kit/moth.py` and the shared kit. No third-party textures or mesh.

## DuneScorpion.glb (2026-12-16)

Original art made for this game, no third-party mesh, texture or animation. Built headless by `tools/monster-kit/scorp.py` with Blender 5.3: metaball scorpion body (head shield, three belly plates, underside) → voxel remesh → sand and umber vertex colours → 41-bone rig (hips, chest, head, five tail bones and a sting bone, two four-bone pincers, eight three-bone legs) → rigid hard parts (spine crests, eye cluster, fangs, brow spikes, pincer fingers, leg segments, tail segments, amber venom bulb and barb) → 13 keyframed clips. A low-poly draft for the Astra hand-off; part names, clips, size and floor point are in the script header.
