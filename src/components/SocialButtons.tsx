import { AUTHOR_PROFILE } from '../constants';
import './social-buttons.css';

const { socials } = AUTHOR_PROFILE;

const NETWORKS = [
  {
    id: 'github',
    label: 'GitHub',
    href: socials.github,
    ariaLabel: 'GitHub profile (opens in a new tab)',
    path: 'M12 .8a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56V20.5c-3.21.7-3.89-1.36-3.89-1.36-.52-1.35-1.28-1.7-1.28-1.7-1.04-.72.08-.7.08-.7 1.16.08 1.78 1.2 1.78 1.2 1.03 1.78 2.71 1.27 3.37.97.1-.75.4-1.27.73-1.56-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.3-.52-1.48.11-3.07 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.07a4.48 4.48 0 0 1 1.19 3.1c0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.16c0 .31.2.67.8.56A11.5 11.5 0 0 0 12 .8Z',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: socials.linkedin,
    ariaLabel: 'LinkedIn profile (opens in a new tab)',
    path: 'M3 1.5h18A1.5 1.5 0 0 1 22.5 3v18a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 21V3A1.5 1.5 0 0 1 3 1.5Zm1.7 7.9h3.1v10H4.7zm1.55-5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 1 0 0-3.6ZM10 9.4h3v1.37h.05A3.29 3.29 0 0 1 16 9.14c3.18 0 3.77 2.08 3.77 4.79v5.47h-3.12v-4.85c0-1.15-.02-2.65-1.61-2.65-1.62 0-1.91 1.26-1.91 2.57v4.93H10Z',
    evenOdd: true,
  },
  {
    id: 'x',
    label: 'X',
    href: socials.x,
    ariaLabel: 'X profile (opens in a new tab)',
    path: 'M1 2h6.8l5.35 7.13L19.4 2h2.3l-7.47 8.53L23 22h-6.75l-5.8-7.57L3.8 22H1.5l7.87-9L1 2Zm3.5 1.74 12.6 16.52h2.45L6.97 3.74Z',
    evenOdd: true,
  },
] as const;

export default function SocialButtons({ className }: { className?: string }) {
  return (
    <div className={className ? `social-buttons ${className}` : 'social-buttons'}>
      {NETWORKS.map(network => (
        <a
          key={network.id}
          className="social-button"
          href={network.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={network.ariaLabel}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fillRule={'evenOdd' in network && network.evenOdd ? 'evenodd' : undefined} d={network.path} />
          </svg>
          <span>{network.label}</span>
          <span className="social-arrow" aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  );
}
