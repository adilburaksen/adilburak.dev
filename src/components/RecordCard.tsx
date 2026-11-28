import React from 'react';
import { Post } from '../types';
import ExternalLink from './ExternalLink';
import Tag from './Tag';

interface RecordCardProps {
  post: Post;
  /** `full` = archive row with summary + chips; `compact` = Home recent list. */
  variant: 'full' | 'compact';
}

const titleHover =
  'transition-[box-shadow] group-hover:[box-shadow:inset_0_-1px_0_var(--signal)]';
const arrowClass = 'text-signal opacity-50 transition-opacity group-hover:opacity-100';

/** Writing record. Links directly to the external essay on Medium. */
const RecordCard: React.FC<RecordCardProps> = ({ post, variant }) => {
  if (variant === 'compact') {
    const tagLine = post.tags.join(' · ');
    return (
      <article className="group border-b border-subtle py-4">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1.5 sm:grid sm:grid-cols-[110px_1fr_auto] sm:gap-6">
          <span className="font-mono text-[11.5px] text-muted transition-colors group-hover:text-signal sm:text-xs">
            {post.date}
          </span>
          <h3 className="order-3 m-0 w-full font-display text-[18px] font-normal leading-[1.3] text-primary sm:order-2 sm:w-auto sm:text-[19px]">
            <ExternalLink
              href={post.externalLink}
              className={`text-primary ${titleHover}`}
              arrowClassName={`text-[11px] ${arrowClass}`}
            >
              {post.title}
            </ExternalLink>
          </h3>
          <span className="order-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted sm:order-3 sm:text-[10.5px]">
            {tagLine}
          </span>
        </div>
      </article>
    );
  }

  return (
    <article className="group grid gap-2 border-b border-subtle py-7 sm:grid-cols-[130px_1fr] sm:gap-8">
      <span className="font-mono text-xs text-muted transition-colors group-hover:text-signal sm:pt-1">
        {post.date}
      </span>
      <div className="max-w-reading">
        <h2 className="m-0 font-display text-[22px] font-normal leading-[1.3] text-primary">
          <ExternalLink
            href={post.externalLink}
            className={`text-primary ${titleHover}`}
            arrowClassName={`text-xs ${arrowClass}`}
          >
            {post.title}
          </ExternalLink>
        </h2>
        <p className="mb-3 mt-2.5 text-[15px] leading-[1.6] text-muted">{post.summary}</p>
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </div>
      </div>
    </article>
  );
};

export default RecordCard;
