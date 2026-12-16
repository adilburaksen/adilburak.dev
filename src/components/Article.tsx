import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { AUTHOR_FULL_NAME } from '../constants';
import { Link } from '../router';
import type { Post } from '../types';
import ExternalLink from './ExternalLink';
import Tag from './Tag';
import './article.css';

export type ArticleBlock = {
  type: 'p' | 'h2' | 'h3' | 'pre' | 'blockquote' | 'ul' | 'ol' | 'hr' | 'figure';
  /** Only the sanitized inner markup produced by the article importer. */
  html: string;
};

const date = new Intl.DateTimeFormat('en-US', {
  month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});

function readingMinutes(blocks: ArticleBlock[]) {
  const words = blocks.reduce((total, { html }) => {
    const text = html.replace(/<[^>]*>|&nbsp;/g, ' ');
    return total + (text.match(/\S+/g)?.length ?? 0);
  }, 0);
  return Math.max(1, Math.ceil(words / 220));
}

export default function Article({ post, blocks }: { post: Post; blocks: ArticleBlock[] }) {
  return (
    <article className="reader" aria-labelledby="article-title">
      <header>
        <div className="reader-links">
          <Link className="text-link" to="/writing/">
            <ArrowLeft size={17} aria-hidden="true" /> All writing
          </Link>
          <ExternalLink className="text-link" href={post.externalLink} arrow="none">
            Read on Medium <ArrowUpRight size={17} aria-hidden="true" />
          </ExternalLink>
        </div>
        <h1 id="article-title">{post.title}</h1>
        <div className="reader-meta">
          <Link to="/about/" rel="author">{AUTHOR_FULL_NAME}</Link>
          <time dateTime={post.date}>{date.format(new Date(post.date))}</time>
          <span>{readingMinutes(blocks)} min read</span>
        </div>
      </header>
      <div className="reader-body">
        {blocks.map(({ type: Element, html }, index) => Element === 'hr'
          ? <hr key={index} />
          : <Element key={index} dangerouslySetInnerHTML={{ __html: html }} />
        )}
      </div>
      <footer className="reader-links">
        <Link className="text-link" to="/writing/">
          <ArrowLeft size={17} aria-hidden="true" /> All writing
        </Link>
        <div className="reader-tags">
          {post.tags.map(tag => <Tag key={tag}>{tag}</Tag>)}
        </div>
      </footer>
    </article>
  );
}
