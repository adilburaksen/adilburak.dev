import { Link } from '../router';
import { eye, letters, cursor } from '../brand';

export default function SiteBrand({ className = 'brand' }: { className?: string }) {
  return (
    <Link to="/" className={className} aria-label="0racLe · adilburak.dev home">
      <svg viewBox="0 -4 72 72" width="40" height="40" fill="currentColor" aria-hidden="true">
        <path d={eye.bracket} />
        <path transform="rotate(180 36 32)" d={eye.bracket} />
        <g fill="var(--logo-accent)">
          <path fillRule="evenodd" d={eye.iris} />
          <path d={eye.slash} />
        </g>
      </svg>
      <svg viewBox="0 0 207 36" width="138" height="24" fill="currentColor" fillRule="evenodd" aria-hidden="true">
        {letters.map(([x, shape]) => (
          <path key={x} transform={`translate(${x} 0)`} d={shape} />
        ))}
        <path className="logo-cursor" fill="var(--logo-accent)" d={cursor} />
      </svg>
    </Link>
  );
}
