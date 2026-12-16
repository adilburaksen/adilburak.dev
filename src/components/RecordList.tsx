import { Post } from '../types';
import RecordCard from './RecordCard';

interface RecordListProps {
  posts: Post[];
  variant: 'full' | 'compact';
}

export default function RecordList({ posts, variant }: RecordListProps) {
  return (
    <div className={variant === 'full' ? 'border-t border-subtle' : undefined}>
      {posts.map((post) => <RecordCard key={post.id} post={post} variant={variant} />)}
    </div>
  );
}
