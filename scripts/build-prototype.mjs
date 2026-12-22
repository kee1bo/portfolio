// Bundles the hall engine (src/hall) into one self-contained page:
// journeys/mirrors/index.html. Run it after changing the engine.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const here = new URL('../journeys/mirrors/', import.meta.url).pathname;
const raw = {
  name: 'raw',
  setup(b) {
    b.onResolve({ filter: /\?raw$/ }, a => ({ path: resolve(dirname(a.importer), a.path.slice(0, -4)), namespace: 'raw' }));
    b.onLoad({ filter: /.*/, namespace: 'raw' }, a => ({ contents: readFileSync(a.path, 'utf8'), loader: 'text' }));
  },
};
const { outputFiles } = await build({
  entryPoints: [`${here}source/main.js`], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, plugins: [raw],
});
const script = outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const font = readFileSync(new URL('../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2', import.meta.url)).toString('base64');
const face = `<style>@font-face{font-family:'Geist Variable';font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,${font}) format('woff2')}</style>`;
const page = readFileSync(`${here}source/page.html`, 'utf8').replace('<style>', () => `${face}\n<style>`).replace('<!--script-->', () => `<script>${script}</script>`);
writeFileSync(`${here}index.html`, page);
console.log(`journeys/mirrors/index.html, ${Math.round(page.length / 1024)} KB`);
