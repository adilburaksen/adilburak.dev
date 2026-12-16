import { Writable } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import App from './App';
import { getMeta, RouteMeta } from './seo';
import { NOT_FOUND_PATH, ROUTES } from './router';
import { articles } from './articles';

export const PRERENDER_ROUTES = [...ROUTES, ...articles.keys()].map(path => ({
  path, out: path.slice(1) + 'index.html',
}));

export const NOT_FOUND_OUT = { path: NOT_FOUND_PATH, out: '404.html' };

export interface RenderResult {
  html: string;
  meta: RouteMeta;
}

// Wait for the selected, lazy-loaded route before writing the document.
// Search engines and readers without JavaScript get the complete article.
export function render(path: string): Promise<RenderResult> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const output = new Writable({
      write(chunk, _encoding, done) { chunks.push(chunk); done(); },
    });
    output.once('error', reject);
    output.once('finish', () => resolve({
      html: Buffer.concat(chunks).toString('utf8'), meta: getMeta(path),
    }));
    const stream = renderToPipeableStream(<App initialPath={path} />, {
      onAllReady() { stream.pipe(output); },
      onError: reject,
    });
  });
}
