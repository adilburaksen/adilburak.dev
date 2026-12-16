/// <reference types="vite/client" />
import { RESEARCH_POSTS } from './constants';
import type { ArticleBlock } from './components/Article';
import type { Post } from './types';

// Only the selected article is downloaded by the browser. A feed item without
// a complete local copy keeps its original Medium link.
const loaders = import.meta.glob<ArticleBlock[]>('./data/articles/*.json', { import: 'default' });

export function articlePath(post: Post) {
  return `/writing/${post.id}/`;
}

export const articles = new Map(
  RESEARCH_POSTS.flatMap(post => {
    const key = `./data/articles/${post.id}.json`;
    if (!(key in loaders)) return [];
    return [[articlePath(post), { post, load: loaders[key] }] as const];
  }),
);

export function readingLink(post: Post) {
  const path = articlePath(post);
  return articles.has(path) ? path : post.externalLink;
}
