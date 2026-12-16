import { Link, useRouter } from '../router';

const pages = [
  ['Home', '/'],
  ['About', '/about/'],
  ['Writing', '/writing/'],
  ['Projects', '/projects/'],
  ['Disclosures', '/disclosures/'],
];

export default function CommandNavigation() {
  const { path } = useRouter();
  return (
    <nav className="navigation" aria-label="Primary">
      {pages.map(([label, to]) => (
        <Link key={to} to={to} aria-current={to === path ? 'page' : to === '/writing/' && path.startsWith(to) ? 'location' : undefined}>{label}</Link>
      ))}
    </nav>
  );
}
