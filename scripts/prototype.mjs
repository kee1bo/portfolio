// Writes journeys/350ms/index.html: the landing journey as one self-contained file.
// Run with: node scripts/prototype.mjs (needs esbuild, which Vite already brings).
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const at = p => new URL(p, import.meta.url);
const { outputFiles } = await build({ entryPoints: [at('prototype-main.js').pathname], bundle: true, write: false, format: 'iife', target: 'es2021' });
const font = readFileSync(at('../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')).toString('base64');
const html = readFileSync(at('prototype.html'), 'utf8')
  .replace('{{FONT}}', () => font)
  .replace('{{SCRIPT}}', () => outputFiles[0].text.replace(/<\/script/g, '<\\/script'));
writeFileSync(at('../journeys/350ms/index.html'), html);
