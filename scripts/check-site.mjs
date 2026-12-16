// Run after the production build. Read only local HTML and imported blocks.
import { strict as assert } from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
import { parse } from 'parse5';
import { readingBlocks } from './article-import.mjs';

const read = file => readFileSync(file, 'utf8');
const posts = JSON.parse(read('src/data/writing.json'));
const paths = posts.filter(p => existsSync('src/data/articles/' + p.id + '.json'))
  .map(p => '/writing/' + p.id + '/');
const pages = ['/', '/about/', '/writing/', '/projects/', '/disclosures/', ...paths];
const sitemap = [...read('dist/sitemap.xml').matchAll(/<loc>https:\/\/adilburak.dev([^<]*)<\/loc>/g)]
  .map(m => m[1]);
assert.deepEqual(sitemap.sort(), [...pages].sort());
assert.match(read('dist/robots.txt'), /Sitemap: https:\/\/adilburak.dev\/sitemap\.xml/);

function elements(node) {
  return [node, ...(node.childNodes ?? []).flatMap(elements)];
}
const attr = (el, name) => el?.attrs?.find(a => a.name === name)?.value;
const links = new Set();
for (const path of [...pages, '/netrunner/', '/404.html']) {
  const html = read('dist' + path + (path.endsWith('/') ? 'index.html' : ''));
  const nodes = elements(parse(html));
  const select = tag => nodes.filter(n => n.tagName === tag);
  const canonical = attr(select('link').find(n => attr(n, 'rel') === 'canonical'), 'href');
  const robots = select('meta').find(n => attr(n, 'name') === 'robots');
  const schema = JSON.parse(nodes.find(n => attr(n, 'id') === 'page-schema').childNodes[0].value);
  assert.equal(select('h1').length, 1, path);
  assert.equal(!!robots, !pages.includes(path), path);
  if (robots) assert.match(attr(robots, 'content'), /noindex/);
  if (pages.includes(path)) {
    assert.equal(canonical, 'https://adilburak.dev' + path);
    assert.equal(schema.url, canonical);
  }
  if (paths.includes(path)) {
    assert.equal(schema['@type'], 'BlogPosting');
    assert.equal(select('article').length, 1);
    assert.ok(select('p').length > 0);
    assert.ok(select('a').some(n => attr(n, 'href') === schema.sameAs));
  }
  if (path === '/writing/') {
    for (const slug of paths) assert.ok(select('a').some(n => attr(n, 'href') === slug), slug);
  }
  for (const img of select('img')) assert.notEqual(attr(img, 'alt'), undefined);
  for (const node of nodes) {
    const link = attr(node, 'src') || attr(node, 'href');
    if (link?.startsWith('/')) links.add(link.split(/[?#]/)[0]);
  }
}
for (const link of links) assert.ok(existsSync('dist' + link + (link.endsWith('/') ? 'index.html' : '')), link);
const sample = '<h3>Example</h3><h3>Notes</h3><p>Read <em>this</em>.</p><img src="https://example.org/pixel">';
assert.deepEqual(readingBlocks(sample, 'Example'), [
  { type: 'h2', html: 'Notes' }, { type: 'p', html: 'Read <em>this</em>.' },
]);
console.log(`Verified ${pages.length} indexable pages, Netrunner, 404, ${paths.length} articles and ${links.size} local references.`);
