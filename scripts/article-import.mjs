// Translate the author's RSS content into a small, static set of reading blocks.
// Rebuild allowed markup from parsed nodes. Never pass feed HTML to the page.
import { parseFragment } from 'parse5';

const blocks = new Map(Object.entries({
  p: 'p', h1: 'h2', h2: 'h2', h3: 'h2', h4: 'h3', h5: 'h3',
  pre: 'pre', blockquote: 'blockquote', ul: 'ul', ol: 'ol', hr: 'hr', figure: 'figure',
}));
const formatting = new Set(['strong', 'em', 'b', 'i', 'code', 's', 'sup', 'sub', 'li', 'figcaption']);
const inert = new Set(['script', 'style', 'iframe', 'template', 'svg', 'math', 'object', 'form']);
const attr = (node, key) => node.attrs?.find(a => a.name === key)?.value || '';
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const normalize = text => text.replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();

// Only reviewed images are served. Remote pixels and decorative animations
// stay on the linked Medium version.
const diagrams = new Map([
  ['1*1yVklhryx9NtEPQGS1E5CA.png', [1, 800, 500, 'Applications use system calls to reach kernel services and hardware.']],
  ['1*Ddtcn1ddSpi2TUZdZjGx9Q.png', [2, 900, 520, 'A timeline of APIs from early libraries to GraphQL and gRPC, comparing transport and contracts.']],
  ['1*4egggj3ylAtHDEA3wOAkrw.png', [3, 900, 480, 'A monolith shares one database and release pipeline. Microservices deploy separately with individual stores.']],
  ['1*lLdhyZEyhZ1xD87IbZPzgg.png', [4, 850, 450, 'Modern API interfaces simplify requests while infrastructure grows in complexity.']],
]);

function inner(node) {
  return (node.childNodes ?? []).map(child => {
    const tag = child.tagName;
    if (child.nodeName === '#text') return escape(child.value);
    if (!tag || inert.has(tag)) return '';
    if (tag === 'br') return '<br>';
    if (tag === 'img') {
      const src = attr(child, 'src');
      const diagram = diagrams.get(src.split('/').pop());
      if (!diagram) return '';
      const [id, width, height, alt] = diagram;
      return `<img src="/images/writing/api-history-${id}.png" width="${width}" height="${height}" alt="${escape(alt)}" loading="lazy">`;
    }
    const content = inner(child);
    if (tag === 'a') {
      let link;
      try { link = new URL(attr(child, 'href')); } catch { return content; }
      if (['https:', 'http:'].includes(link.protocol) && !link.username && !link.password && content.trim()) {
        return `<a href="${escape(link.href)}" rel="noreferrer">${content}</a>`;
      }
    }
    return formatting.has(tag) ? `<${tag}>${content}</${tag}>` : content;
  }).join('');
}

export function readingBlocks(raw, title) {
  const result = [];
  for (const node of parseFragment(raw).childNodes) {
    let type = blocks.get(node.tagName);
    if (!type) continue;
    const html = inner(node).trim();
    if (!html && type !== 'hr') continue;
    if (!result.length && type.startsWith('h')) {
      if (normalize(html.replace(/<[^>]+>/g, '')) === normalize(escape(title))) continue;
      if (node.tagName === 'h4') type = 'p';
    }
    result.push({ type, html });
  }
  return result;
}
