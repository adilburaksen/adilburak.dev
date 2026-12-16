import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { RESEARCH_POSTS } from '../constants';
import PageIntro from './PageIntro';
import RecordList from './RecordList';
import './writing.css';

export default function Writing() {
  const [query, setQuery] = useState('');
  const words = query.toLowerCase().trim().split(/\s+/);
  const matches = RESEARCH_POSTS.filter(post => {
    const content = [post.title, post.summary, post.date, ...post.tags].join(' ').toLowerCase();
    return words.every(word => content.includes(word));
  });

  return (
    <>
      <PageIntro title="Writing" meta="Notes on security, software, and life. Published on Medium." />
      <div className="archive-tools">
        <div className="post-search">
          <Search size={18} aria-hidden="true"/>
          <input value={query} onChange={event => setQuery(event.target.value)}
            type="text" aria-label="Search articles" placeholder="Search by title or topic" />
          {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={17}/></button>}
        </div>
        <span role="status">{matches.length} {matches.length === 1 ? 'article' : 'articles'}</span>
      </div>
      <RecordList posts={matches} variant="full" />
      {!matches.length && <p className="py-10 text-muted">No articles found. <button className="text-link" onClick={() => setQuery('')}>Show all writing</button></p>}
    </>
  );
}
