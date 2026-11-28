import React from 'react';
import { AUTHOR_FULL_NAME, RESEARCH_POSTS } from '../constants';
import { Link } from '../router';
import ExternalLink from './ExternalLink';
import NotFound from './NotFound';
import Tag from './Tag';

interface WritingArticleProps {
  slug: string;
}

/**
 * On-domain briefing page for a Writing archive entry. Gives search engines and
 * readers an indexable hackwith.me URL with context, tags, and adjacent posts,
 * while linking directly to the full essay on Medium.
 */
const WritingArticle: React.FC<WritingArticleProps> = ({ slug }) => {
  const index = RESEARCH_POSTS.findIndex((p) => p.id === slug);
  if (index === -1) return <NotFound />;

  const post = RESEARCH_POSTS[index];
  const newer = index > 0 ? RESEARCH_POSTS[index - 1] : null;
  const older = index < RESEARCH_POSTS.length - 1 ? RESEARCH_POSTS[index + 1] : null;

  return (
    <article className="anim-fade max-w-reading">
      <div className="mb-8 font-mono text-xs text-muted">
        <Link to="/writing/" className="transition-colors hover:text-signal">
          ← back to /writing
        </Link>
      </div>

      <header className="mb-8">
        <div className="mb-3 font-mono text-xs text-muted">
          <span className="text-signal">$</span> cat /writing/{post.id}
        </div>
        <h1 className="font-display text-[28px] font-semibold leading-[1.12] tracking-[0.01em] text-primary [text-wrap:balance] sm:text-[38px]">
          {post.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted">
          <time dateTime={post.date}>{post.date}</time>
          <span aria-hidden="true" className="text-signal">
            /
          </span>
          <span>{AUTHOR_FULL_NAME}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </div>
      </header>

      <section className="cut border border-subtle bg-surface p-5 sm:p-7">
        <h2 className="mb-3 font-mono text-[11px] font-normal uppercase tracking-[0.14em] text-muted">
          <span className="text-signal">//</span> Briefing
        </h2>
        <p className="text-[16px] leading-[1.68] text-primary/95 sm:text-[17px]">{post.summary}</p>
        <div className="mt-6 flex flex-col gap-3 border-t border-subtle pt-5 font-mono text-[13px] sm:flex-row sm:items-center sm:justify-between">
          <ExternalLink
            href={post.externalLink}
            className="inline-flex items-center justify-center rounded-control border border-signal px-[18px] py-[11px] text-signal transition-colors hover:bg-signal hover:text-canvas"
          >
            read full essay on medium
          </ExternalLink>
          <span className="text-xs text-muted">published externally on medium.com</span>
        </div>
      </section>

      {(newer || older) && (
        <nav
          aria-label="Adjacent articles"
          className="mt-12 grid grid-cols-1 gap-4 border-t border-subtle pt-6 font-mono text-xs sm:grid-cols-2"
        >
          <div>
            {newer && (
              <Link
                to={`/writing/${newer.id}/`}
                className="group block transition-colors hover:text-signal"
              >
                <div className="text-muted">← newer</div>
                <div className="mt-1 font-display text-[15px] text-primary transition-colors group-hover:text-signal">
                  {newer.title}
                </div>
              </Link>
            )}
          </div>
          <div className="sm:text-right">
            {older && (
              <Link
                to={`/writing/${older.id}/`}
                className="group block transition-colors hover:text-signal"
              >
                <div className="text-muted">older →</div>
                <div className="mt-1 font-display text-[15px] text-primary transition-colors group-hover:text-signal">
                  {older.title}
                </div>
              </Link>
            )}
          </div>
        </nav>
      )}
    </article>
  );
};

export default WritingArticle;
