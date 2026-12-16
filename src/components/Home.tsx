import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Gamepad2, Mail, MapPin } from 'lucide-react';
import { ACKNOWLEDGMENTS, AUTHOR_ALIAS, AUTHOR_FULL_NAME, AUTHOR_PROFILE, PUBLISHED_CVES, RESEARCH_POSTS } from '../constants';
import { Link } from '../router';
import RecordList from './RecordList';
import StatIcon from './StatIcon';
import ExternalLink from './ExternalLink';
import './home.css';

const { socials } = AUTHOR_PROFILE;
const istanbul = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit',
});

function Location() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => setTime(istanbul.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 15000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span><MapPin size={15} aria-hidden="true"/> Istanbul, TR <time aria-label="Local time in Istanbul">{time}</time></span>
  );
}

function SocialLinks() {
  return (
    <div className="social-links">
      <a aria-label="GitHub" title="GitHub" href={socials.github} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56V20.5c-3.21.7-3.89-1.36-3.89-1.36-.52-1.35-1.28-1.7-1.28-1.7-1.04-.72.08-.7.08-.7 1.16.08 1.78 1.2 1.78 1.2 1.03 1.78 2.71 1.27 3.37.97.1-.75.4-1.27.73-1.56-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.3-.52-1.48.11-3.07 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.07a4.48 4.48 0 0 1 1.19 3.1c0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.16c0 .31.2.67.8.56A11.5 11.5 0 0 0 12 .8Z"/>
        </svg>
      </a>
      <a aria-label="LinkedIn" title="LinkedIn" href={socials.linkedin} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M3 1.5h18A1.5 1.5 0 0 1 22.5 3v18a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 21V3A1.5 1.5 0 0 1 3 1.5Zm1.7 7.9h3.1v10H4.7zm1.55-5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 1 0 0-3.6ZM10 9.4h3v1.37h.05A3.29 3.29 0 0 1 16 9.14c3.18 0 3.77 2.08 3.77 4.79v5.47h-3.12v-4.85c0-1.15-.02-2.65-1.61-2.65-1.62 0-1.91 1.26-1.91 2.57v4.93H10Z"/>
        </svg>
      </a>
      <a aria-label="X" title="X" href={socials.x} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M1 2h6.8l5.35 7.13L19.4 2h2.3l-7.47 8.53L23 22h-6.75l-5.8-7.57L3.8 22H1.5l7.87-9L1 2Zm3.5 1.74 12.6 16.52h2.45L6.97 3.74Z"/>
        </svg>
      </a>
    </div>
  );
}

const statistics = [
  { icon: 'hourglass', value: '10', more: true, label: 'Years in security' },
  { icon: 'reports', value: '400', more: true, label: 'Reports submitted' },
  { icon: 'bug', value: '250', more: true, label: 'Validated findings' },
  { icon: 'trophy', value: ACKNOWLEDGMENTS.length, more: false, label: 'Acknowledgments' },
] as const;

export default function Home() {
  const cve = PUBLISHED_CVES[0];
  return (
    <>
      <section className="hero" aria-labelledby="name">
        <div className="skyline" aria-hidden="true" />
        <div className="shell hero-content">
          <div className="availability">
            <span><i/>Available for work</span>
            <Location />
          </div>
          <h1 id="name">{AUTHOR_FULL_NAME}<span>.</span></h1>
          <p className="role">{AUTHOR_PROFILE.role}</p>
          <p className="hero-copy">
            I help developers secure web apps, mobile apps, and APIs.
            As <Link to="/about/">{AUTHOR_ALIAS}</Link>, I write about what I learn from bug bounty research.
          </p>
          <div className="hero-actions">
            <a className="button" href={`mailto:${socials.email}`}>
              <Mail size={18} aria-hidden="true"/> Get in touch
            </a>
            <SocialLinks />
          </div>
        </div>
      </section>

      <div className="shell">
        <dl className="statistics" aria-label="Security experience">
          {statistics.map(({ icon, value, more, label }) => (
            <div key={label}>
              <dt><StatIcon name={icon}/>{label}</dt>
              <dd>{value}{more && <span>+</span>}</dd>
            </div>
          ))}
        </dl>

        <div className="home-columns">
          <section className="recent">
            <div className="section-heading">
              <h2>Recent writing</h2>
              <Link to="/writing/" className="text-link">All writing <ArrowRight size={17} aria-hidden="true"/></Link>
            </div>
            <RecordList posts={RESEARCH_POSTS.slice(0, 3)} variant="compact"/>
          </section>
          <section className="spotlight">
            <div className="section-heading">
              <h2>Research</h2>
              <Link to="/disclosures/" className="text-link">All disclosures <ArrowRight size={17} aria-hidden="true"/></Link>
            </div>
            <article>
              <span className="eyebrow">{cve.cve}</span>
              <h3>{cve.title}</h3>
              <p>{cve.description}</p>
              <ExternalLink className="text-link" arrow="none" href={cve.link}>
                Read advisory <ArrowUpRight size={17} aria-hidden="true"/>
              </ExternalLink>
            </article>
          </section>
        </div>
        <Link to="/netrunner/" className="room-teaser">
          <picture>
            <source
              media="(max-width: 810px)"
              srcSet="/images/netrunner-teaser-480.webp 480w, /images/netrunner-teaser-864.webp 864w"
              sizes="90vw"
            />
            <img
              src="/images/netrunner-teaser-960.webp"
              srcSet="/images/netrunner-teaser-960.webp 960w, /images/netrunner-teaser-1440.webp 1440w"
              sizes="(max-width: 1024px) 90vw, (max-width: 1342px) 86.4vw, 1160px"
              width="960" height="301" loading="lazy" decoding="async" alt=""
            />
          </picture>
          <span className="eyebrow"><Gamepad2 size={20} aria-hidden="true"/> Interactive portfolio</span>
          <span className="teaser-title">Enter Netrunner <ArrowRight aria-hidden="true"/></span>
        </Link>
      </div>
    </>
  );
}
