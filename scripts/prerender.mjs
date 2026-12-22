// Renders every route to static HTML after `vite build`, so crawlers and AI
// agents that don't run JavaScript still get the full page, plus per-page
// <head> tags, sitemap.xml, llms.txt and llms-full.txt.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const {
  render,
  getPageMeta,
  renderHeadTags,
  listRoutes,
  buildLlmsTxt,
  buildLlmsFullTxt,
  buildSitemap,
} = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);

const template = readFileSync(join(dist, 'index.html'), 'utf8');
if (!template.includes('<!--app-head-->') || !template.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html is missing the <!--app-head--> or empty #root marker');
}

const page = (url, body) =>
  template
    .replace('<!--app-head-->', renderHeadTags(getPageMeta(url)))
    .replace('<div id="root"></div>', `<div id="root" data-route="${url}">${body}</div>`);

const write = (file, contents) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, contents);
};

const routes = listRoutes();
for (const route of routes) {
  // /projects -> projects.html, so Netlify serves it without a trailing-slash redirect.
  const file = route === '/' ? join(dist, 'index.html') : join(dist, `${route.slice(1)}.html`);
  write(file, page(route, render(route)));
}

// Real 404 page, and an empty client-rendered shell for /go/* redirects.
write(join(dist, '404.html'), page('/404', render('/404')));
write(join(dist, 'app.html'), page('/go', ''));

const today = new Date().toISOString().slice(0, 10);
write(join(dist, 'sitemap.xml'), buildSitemap(today));
write(join(dist, 'llms.txt'), buildLlmsTxt());
write(join(dist, 'llms-full.txt'), buildLlmsFullTxt());

rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerendered ${routes.length} routes + 404, sitemap.xml, llms.txt, llms-full.txt`);
