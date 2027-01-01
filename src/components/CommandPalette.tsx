import { useEffect, useMemo, useRef, useState } from 'react';
import { RESEARCH_POSTS } from '../constants';
import { readingLink } from '../articles';
import { useDossier } from '../dossier';
import { useRouter } from '../router';

const STATIC_ITEMS = [
  { id: 'overview', label: '01 Overview', hint: 'Homepage', to: '/#overview' },
  { id: 'research', label: '02 Research', hint: 'Homepage', to: '/#research' },
  { id: 'notes', label: '03 Field notes', hint: 'Homepage', to: '/#field-notes' },
  { id: 'methodology', label: '04 Methodology', hint: 'Homepage', to: '/#methodology' },
  { id: 'netrunner-section', label: '05 Netrunner', hint: 'Homepage', to: '/#netrunner' },
  { id: 'home', label: 'Home', hint: 'Route', to: '/' },
  { id: 'about', label: 'About', hint: 'Route', to: '/about/' },
  { id: 'writing', label: 'Writing', hint: 'Route', to: '/writing/' },
  { id: 'projects', label: 'Projects', hint: 'Route', to: '/projects/' },
  { id: 'disclosures', label: 'Disclosures', hint: 'Route', to: '/disclosures/' },
  { id: 'netrunner', label: 'Launch Netrunner', hint: 'Route', to: '/netrunner/' },
] as const;

export default function CommandPalette() {
  const { paletteOpen, setPaletteOpen, toggleInspect, toggleTheme } = useDossier();
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo(() => {
    const articles = RESEARCH_POSTS.map(post => ({
      id: post.id,
      label: post.title,
      hint: 'Article',
      to: readingLink(post),
    }));
    const actions = [
      { id: 'theme', label: 'Toggle dark / light', hint: 'Action', to: 'action:theme' },
      { id: 'inspect', label: 'Toggle INSPECT', hint: 'Action', to: 'action:inspect' },
    ];
    const all = [...STATIC_ITEMS, ...articles, ...actions];
    const term = query.trim().toLowerCase();
    return term ? all.filter(item => `${item.label} ${item.hint}`.toLowerCase().includes(term)) : all;
  }, [query]);

  useEffect(() => {
    if (!paletteOpen) return;
    setQuery('');
    setActive(0);
    inputRef.current?.focus();
  }, [paletteOpen]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  if (!paletteOpen) return null;

  function run(to: string) {
    setPaletteOpen(false);
    if (to === 'action:theme') toggleTheme();
    else if (to === 'action:inspect') toggleInspect();
    else if (to.startsWith('http')) window.open(to, '_blank', 'noopener,noreferrer');
    else navigate(to);
  }

  return (
    <div className="palette-backdrop" onClick={() => setPaletteOpen(false)}>
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={event => event.stopPropagation()}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Jump to a section, route, or article"
          aria-label="Filter commands"
          onKeyDown={event => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActive(index => Math.min(index + 1, items.length - 1));
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActive(index => Math.max(index - 1, 0));
            } else if (event.key === 'Enter' && items[active]) {
              event.preventDefault();
              run(items[active].to);
            }
          }}
        />
        <ul role="listbox" aria-label="Commands">
          {items.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                role="option"
                aria-selected={index === active}
                className={index === active ? 'is-active' : undefined}
                onMouseEnter={() => setActive(index)}
                onClick={() => run(item.to)}
              >
                <span>{item.label}</span>
                <em>{item.hint}</em>
              </button>
            </li>
          ))}
          {!items.length && <li className="palette-empty">No matching commands</li>}
        </ul>
      </div>
    </div>
  );
}
