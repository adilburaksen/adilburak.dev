import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Post } from '../types';
import { Link } from '../router';
import { readingLink } from '../articles';
import Tag from './Tag';

const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' });

export default function RecordCard({ post, variant }: { post: Post; variant: 'full' | 'compact' }) {
  const compact = variant === 'compact';
  const href = readingLink(post);
  const local = href !== post.externalLink;
  const Arrow = local ? ArrowRight : ArrowUpRight;
  const Heading = compact ? 'h3' : 'h2';
  return (
    <article className={`post post-${variant}`}>
      <time dateTime={post.date}>{date.format(new Date(post.date))}</time>
      <div>
        <Heading>
          {local ? <Link to={href}>{post.title}</Link> : <a href={href} rel="noopener noreferrer" target="_blank">
            {post.title}<span className="sr-only"> (opens on Medium)</span>
          </a>}
        </Heading>
        {!compact && <p>{post.summary}</p>}
      </div>
      <div className="topics">
        {(compact ? post.tags.slice(0, 2) : post.tags).map((tag) => <Tag key={tag}>{tag}</Tag>)}
      </div>
      <Arrow className="post-arrow" size={20} aria-hidden="true"/>
    </article>
  );
}
