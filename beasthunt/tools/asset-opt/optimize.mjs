// Beasthunt asset compression (2026-12-20).
// Writes compressed COPIES of the large textured GLBs; the originals in assets/
// are never touched (other tools, tests and floor calibration read them).
//   assets/opt/<rel>    desktop: same geometry/skin/clips, textures -> WebP, same size
//   assets/opt/m/<rel>  mobile / low quality: textures also capped at 1024 px
// Then rewrites js/asset-opt.js with each source's SHA-256, so the game only
// uses a copy that was made from the current original (test/asset-opt.test.mjs).
// Usage (from beasthunt/tools/asset-opt):  npm i --no-save && node optimize.mjs
// If you replace one of these GLBs, run this again (or delete its line in js/asset-opt.js).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { textureCompress } from '@gltf-transform/functions';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BH = join(dirname(fileURLToPath(import.meta.url)), '../..');
// Only GLBs whose embedded textures dominate the download.
export const SOURCES = [
  'hunter-maria-gs.glb', 'hunter-erika-bow.glb', 'hunter-arissa-db.glb', 'warrok.glb',
  'monsters/Maw.glb', 'monsters/Mutant.glb', 'monsters/Pumpkinhulk.glb',
];
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const out = {};
for (const rel of SOURCES) {
  const src = join(BH, 'assets', rel), bytes = readFileSync(src), entry = { sha256: sha(bytes), bytes: bytes.length };
  for (const [key, dir, resize] of [['desktop', 'opt', null], ['mobile', 'opt/m', [1024, 1024]]]) {
    const doc = await io.readBinary(new Uint8Array(bytes));
    // Normal maps keep more bits than colour maps.
    await doc.transform(
      textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /^normalTexture$/, quality: 92, effort: 90, ...(resize ? { resize } : {}) }),
      textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /^(?!normalTexture$).*/, quality: 85, effort: 90, ...(resize ? { resize } : {}) }),
    );
    const file = join(BH, 'assets', dir, rel); mkdirSync(dirname(file), { recursive: true });
    const glb = await io.writeBinary(doc); writeFileSync(file, glb);
    entry[key] = glb.byteLength;
  }
  out[rel] = entry;
  console.log(rel, (entry.bytes / 1e6).toFixed(1) + 'MB ->', (entry.desktop / 1e6).toFixed(1) + 'MB /', (entry.mobile / 1e6).toFixed(1) + 'MB (mobile)');
}
const body = Object.entries(out).map(([rel, e]) => `  '${rel}': { sha256: '${e.sha256}', bytes: ${e.bytes}, desktop: ${e.desktop}, mobile: ${e.mobile} },`).join('\n');
const js = readFileSync(join(BH, 'js/asset-opt.js'), 'utf8').replace(/(\/\/ <generated>\n)[\s\S]*?(\/\/ <\/generated>)/, `$1${body}\n$2`);
writeFileSync(join(BH, 'js/asset-opt.js'), js);
