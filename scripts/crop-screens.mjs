// Cuts detail crops out of the real project screenshots for the layered
// "second window" in each project scene. Crops are exact regions of the
// originals, never edited. Outputs are committed; re-run after replacing a
// screenshot:  node scripts/crop-screens.mjs
import path from 'node:path';
import sharp from 'sharp';

const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../src/assets/projects');

const crops = [
  // RepoExplorer: the auto-generated execution-flow panel (right third).
  { src: 'repoexplorer-03-executionmap.png', out: 'crop-repoexplorer-flow.png', left: 1740, top: 150, width: 1120, height: 1500 },
  // RoadRakshak: registry detail — band distribution, critical-roads card,
  // and the surface / traffic / band / Road-CIBIL score columns.
  { src: 'roadrakshak-02-roadregistry.png', out: 'crop-roadrakshak-registry.png', left: 800, top: 108, width: 790, height: 780 },
];

for (const c of crops) {
  await sharp(path.join(dir, c.src))
    .extract({ left: c.left, top: c.top, width: c.width, height: c.height })
    .png({ compressionLevel: 9 })
    .toFile(path.join(dir, c.out));
  console.log('wrote', c.out, `${c.width}×${c.height}`);
}
