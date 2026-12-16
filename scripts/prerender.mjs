// Post-build: statically render every route to its own HTML document with the
// correct route context and per-route <head> metadata, so crawlers, social
// previews, and no-JS fetchers get real content and the client can hydrate.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';

const serverEntry = resolve('dist-ssr/entry-server.js');
const templatePath = resolve('dist/index.html');

const { render, PRERENDER_ROUTES, NOT_FOUND_OUT } = await import(pathToFileURL(serverEntry).href);

const template = readFileSync(templatePath, 'utf8');
const manifest = JSON.parse(readFileSync(resolve('dist/.vite/manifest.json'), 'utf8'));
if (!template.includes('<div id="root"></div>')) {
  throw new Error('prerender: <div id="root"></div> not found in dist/index.html');
}

const escapeAttr = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function applyMeta(html, meta) {
  const t = escapeAttr(meta.title);
  const d = escapeAttr(meta.description);
  const c = escapeAttr(meta.canonical);
  const ogType = escapeAttr(meta.ogType || 'website');
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${t}</title>`)
    .replace(/<meta name="description" content="[\s\S]*?"\s*\/?>/, () => `<meta name="description" content="${d}" />`)
    .replace(/<link rel="canonical" href="[\s\S]*?"\s*\/?>/, () => `<link rel="canonical" href="${c}" />`)
    .replace(/<meta property="og:type" content="[\s\S]*?"\s*\/?>/, () => `<meta property="og:type" content="${ogType}" />`)
    .replace(/<meta property="og:url" content="[\s\S]*?"\s*\/?>/, () => `<meta property="og:url" content="${c}" />`)
    .replace(/<meta property="og:title" content="[\s\S]*?"\s*\/?>/, () => `<meta property="og:title" content="${t}" />`)
    .replace(/<meta property="og:description" content="[\s\S]*?"\s*\/?>/, () => `<meta property="og:description" content="${d}" />`)
    .replace(/<meta name="twitter:title" content="[\s\S]*?"\s*\/?>/, () => `<meta name="twitter:title" content="${t}" />`)
    .replace(/<meta name="twitter:description" content="[\s\S]*?"\s*\/?>/, () => `<meta name="twitter:description" content="${d}" />`);

  if (!meta.index) {
    out = out.replace(/<title>/, '<meta name="robots" content="noindex, follow" />\n    <title>');
  }
  return out;
}

const sitemapEntries = [];
const targets = [...PRERENDER_ROUTES, NOT_FOUND_OUT];
for (const { path, out } of targets) {
  const { html, meta } = await render(path);
  let doc = template.replace('<div id="root"></div>', () => `<div id="root">${html}</div>`);
  doc = applyMeta(doc, meta);
  // Give direct article/room visits their route styles before hydration.
  const entries = meta.ogType === 'article'
    ? ['src/components/Article.tsx', 'src/data/articles/' + path.split('/')[2] + '.json']
    : path === '/netrunner/' ? ['src/netrunner/Netrunner.tsx'] : [];
  const resources = entries.map(name => {
    const chunk = manifest[name];
    if (!chunk) throw new Error('Missing entry: ' + name);
    return [
      ...(chunk.css || []).map(file => '<link rel="stylesheet" href="/' + file + '">'),
      '<link rel="modulepreload" href="/' + chunk.file + '">',
    ].join('\n');
  });
  const schema = JSON.stringify(meta.schema ?? {}).replaceAll('<', '\\u003c');
  doc = doc.replace('</head>', () => resources.join('\n') +
    '\n<script type="application/ld+json" id="page-schema">' + schema + '</script>\n</head>');
  const dest = resolve('dist', out);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, doc);
  if (meta.index) {
    const priority = path === '/' ? '1.0' : path.startsWith('/writing/') && path !== '/writing/' ? '0.7' : path === '/projects/' ? '0.7' : '0.8';
    sitemapEntries.push(`  <url>\n    <loc>${escapeAttr(meta.canonical)}</loc>\n    <priority>${priority}</priority>\n  </url>`);
  }
  console.log(`prerender: ${path} → dist/${out} (${html.length} bytes, "${meta.title}")`);
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.join('\n')}\n</urlset>\n`;
writeFileSync(resolve('dist', 'sitemap.xml'), sitemapXml);
console.log(`prerender: generated dist/sitemap.xml (${sitemapEntries.length} URLs)`);
