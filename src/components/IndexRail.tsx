import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AUTHOR_ALIAS } from '../constants';
import { useDossier } from '../dossier';
import { Link, useRouter } from '../router';
import IstanbulClock from './IstanbulClock';
import SiteBrand from './SiteBrand';
import ThemeToggle from './ThemeToggle';

const HOME_INDEX = [
  ['01', 'Overview', '/#overview', 'overview'],
  ['02', 'Research', '/#research', 'research'],
  ['03', 'Field notes', '/#field-notes', 'field-notes'],
  ['04', 'Methodology', '/#methodology', 'methodology'],
  ['05', 'Netrunner', '/#netrunner', 'netrunner'],
] as const;

const PAGE_LINKS = [
  ['About', '/about/'],
  ['Writing', '/writing/'],
  ['Projects', '/projects/'],
  ['Disclosures', '/disclosures/'],
] as const;

export default function IndexRail() {
  const { path, navigate } = useRouter();
  const { inspect, paletteOpen, setPaletteOpen, toggleInspect } = useDossier();
  const home = path === '/';
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('overview');

  useEffect(() => {
    setOpen(false);
  }, [path]);

  useEffect(() => {
    if (!home) return;
    const ids = HOME_INDEX.map(([, , , id]) => id);
    const nodes = ids.map(id => document.getElementById(id)).filter((node): node is HTMLElement => !!node);
    if (!nodes.length) return;
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.15, 0.4, 0.7] },
    );
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [home]);

  function go(to: string) {
    setOpen(false);
    navigate(to);
  }

  return (
    <>
      <header className="mobile-bar">
        <SiteBrand />
        <IstanbulClock />
        <button type="button" className="rail-menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
          <span className="sr-only">{open ? 'Close index' : 'Open index'}</span>
        </button>
      </header>

      <aside className={open ? 'index-rail is-open' : 'index-rail'} aria-label="Field dossier index">
        <div className="rail-brand">
          <SiteBrand />
          <p className="eyebrow">{AUTHOR_ALIAS} · Field dossier</p>
        </div>
        <div className="rail-status">
          <p className="availability-pill"><i /> Available for work</p>
          <IstanbulClock />
        </div>

        {home ? (
          <nav className="rail-index" aria-label="Homepage sections">
            {HOME_INDEX.map(([num, label, to, id]) => (
              <a
                key={id}
                href={to}
                className={active === id ? 'is-active' : undefined}
                aria-current={active === id ? 'true' : undefined}
                onClick={event => {
                  event.preventDefault();
                  go(to);
                }}
              >
                <span>{num}</span> {label}
              </a>
            ))}
          </nav>
        ) : (
          <nav className="rail-index" aria-label="Site sections">
            <Link to="/" onClick={() => setOpen(false)}><span>00</span> Home</Link>
            {HOME_INDEX.map(([num, label, to]) => (
              <Link key={to} to={to} onClick={() => setOpen(false)}><span>{num}</span> {label}</Link>
            ))}
          </nav>
        )}

        <nav className="rail-pages" aria-label="Full pages">
          {PAGE_LINKS.map(([label, to]) => (
            <Link
              key={to}
              to={to}
              aria-current={to === path || (to === '/writing/' && path.startsWith('/writing/')) ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="rail-controls">
          <button type="button" onClick={() => { setOpen(false); setPaletteOpen(true); }} aria-expanded={paletteOpen}>
            <kbd>⌘K</kbd> Command
          </button>
          <button type="button" aria-pressed={inspect} onClick={toggleInspect}>
            INSPECT
          </button>
          <ThemeToggle />
        </div>
      </aside>
    </>
  );
}
