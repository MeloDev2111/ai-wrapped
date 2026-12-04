// Exporta una imagen PNG por historia (útil para publicar como carrusel o revisar).
import {bundle} from '@remotion/bundler';
import {getCompositions, renderStill} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const only = process.argv[2];
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const comps = (await getCompositions(serveUrl)).filter((c) => !['AIWrapped', 'Teaser'].includes(c.id) && (!only || c.id.includes(only)));
fs.mkdirSync('out/images/stories-9x16', {recursive: true});
fs.mkdirSync('out/images/feed-4x5', {recursive: true});
for (const c of comps) {
  const output = c.id.startsWith('card-') ? `out/images/feed-4x5/${c.id}.png` : `out/images/stories-9x16/${c.id}.png`;
  await renderStill({composition: c, serveUrl, output, frame: c.id.startsWith('card-') ? 60 : c.durationInFrames - 20, inputProps: c.defaultProps});
  console.log('✓', output);
}
