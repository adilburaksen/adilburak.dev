import { useState } from 'react';
import { ArrowRight, Mail } from 'lucide-react';
import {
  ACKNOWLEDGMENTS, AUTHOR_FULL_NAME, AUTHOR_PROFILE, PUBLISHED_CVES, RESEARCH_POSTS,
} from '../constants';
import { Link } from '../router';
import ExternalLink from './ExternalLink';
import HeaderAuditor from './HeaderAuditor';
import TrustBoundaryLab from './TrustBoundaryLab';
import './home.css';

const { socials } = AUTHOR_PROFILE;
const CORE_NOTE_IDS = [
  'the-apps-own-identity-is-not-a-permission-check',
  'a-schema-value-is-not-a-source-literal',
  'a-new-endpoint-is-not-a-new-bug',
];

const statistics = [
  { value: '10+', label: 'Years in security' },
  { value: '400+', label: 'Reports submitted' },
  { value: '250+', label: 'Validated findings' },
  { value: String(ACKNOWLEDGMENTS.length), label: 'Acknowledgments' },
] as const;

const engagements = [
  {
    title: 'Web, Mobile & API Security Assessment',
    copy: 'Authenticated testing of web apps, mobile clients, and APIs, with findings written so engineering teams can ship the fix.',
  },
  {
    title: 'Trust-Boundary & Architecture Review',
    copy: 'STRIDE reviews of identity, plugin, and service-to-service boundaries before those seams become production incidents.',
  },
  {
    title: 'Advisory & Bug Bounty Readiness',
    copy: 'Program design, triage support, and developer training drawn from 10+ years across banking, telecom, aviation, insurance, and e-commerce.',
  },
] as const;

const manifest = [
  ['01', 'Breach Logs'],
  ['02', 'Data Shards'],
  ['03', 'Dossier'],
  ['04', 'CV Vault · ICE'],
  ['05', 'Contact'],
] as const;

function SocialLinks() {
  return (
    <div className="social-links">
      <a aria-label="GitHub" title="GitHub" href={socials.github} target="_blank" rel="noopener noreferrer">GitHub</a>
      <a aria-label="LinkedIn" title="LinkedIn" href={socials.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a aria-label="X" title="X" href={socials.x} target="_blank" rel="noopener noreferrer">X</a>
    </div>
  );
}

export default function Home() {
  const cve = PUBLISHED_CVES[0];
  const notes = CORE_NOTE_IDS
    .map(id => RESEARCH_POSTS.find(post => post.id === id))
    .filter((post): post is (typeof RESEARCH_POSTS)[number] => !!post);
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(socials.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <section className="hero dossier-section" id="overview" aria-labelledby="name">
        <p className="eyebrow">01 · Overview</p>
        <h1 id="name">{AUTHOR_FULL_NAME}.</h1>
        <p className="hero-kicker">Senior Application Security Engineer — breaking trust boundaries before attackers do.</p>
        <p className="hero-copy">
          I test web, mobile, and API trust boundaries for teams that cannot afford a quiet failure.
          Ten years across banking, telecom, aviation, insurance, and e-commerce, plus a published OpenProject SSRF.
        </p>
        <p className="inspect-note">Route / · prerendered HTML · default-src &apos;self&apos; · hydrates after static render</p>
        <div className="hero-actions">
          <a className="button" href={`mailto:${socials.email}`}>
            <Mail size={18} aria-hidden="true" /> Get in touch
          </a>
          <button type="button" className="ghost-button" onClick={copyEmail}>
            {copied ? 'Email copied' : 'Copy email'}
          </button>
          <SocialLinks />
        </div>
        <TrustBoundaryLab />
        <dl className="statistics" aria-label="Security experience">
          {statistics.map(({ value, label }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="dossier-section" id="research" aria-labelledby="research-title">
        <div className="section-kicker">
          <p className="eyebrow">02 · Research</p>
          <h2 id="research-title">Published disclosure</h2>
          <p className="inspect-note">CVE record · GHSA-9wr7-j98g-2jh3 · fixed in OpenProject v17.2.0</p>
        </div>
        <article className="research-card">
          <p className="eyebrow">{cve.cve} · {cve.vendor}</p>
          <h3>{cve.title}</h3>
          <p>{cve.description}</p>
          <svg className="attack-path" viewBox="0 0 640 120" role="img" aria-label="Blind SSRF attack path from webhook URL to internal network">
            <rect x="8" y="36" width="120" height="48" rx="6" />
            <rect x="176" y="36" width="120" height="48" rx="6" />
            <rect x="344" y="36" width="120" height="48" rx="6" />
            <rect x="512" y="36" width="120" height="48" rx="6" />
            <path d="M128 60 H176 M296 60 H344 M464 60 H512" />
            <text x="68" y="64">Attacker</text>
            <text x="236" y="64">Webhook</text>
            <text x="404" y="64">App fetch</text>
            <text x="572" y="64">Internal</text>
          </svg>
          <div className="hero-actions">
            <ExternalLink className="text-link" href={cve.link}>Read advisory</ExternalLink>
            <Link className="text-link" to="/disclosures/">All disclosures <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </article>
      </section>

      <section className="dossier-section" id="field-notes" aria-labelledby="notes-title">
        <div className="section-kicker">
          <p className="eyebrow">03 · Field notes</p>
          <h2 id="notes-title">Start Here · 3 Core Notes</h2>
          <p className="inspect-note">Sourced from src/data/writing.json · internal /writing/&lt;id&gt;/ routes</p>
        </div>
        <div className="note-grid">
          {notes.map(post => (
            <article key={post.id} className="note-card">
              <p className="eyebrow">{post.date}</p>
              <h3><Link to={`/writing/${post.id}/`}>{post.title}</Link></h3>
              <p>{post.summary}</p>
            </article>
          ))}
        </div>
        <Link className="text-link" to="/writing/">Full writing archive <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>

      <div className="dossier-section" id="methodology">
        <HeaderAuditor />
      </div>

      <section className="dossier-section" id="netrunner" aria-labelledby="netrunner-title">
        <div className="section-kicker">
          <p className="eyebrow">05 · Netrunner</p>
          <h2 id="netrunner-title">Netrunner · Workspace above the Bosphorus</h2>
          <p className="inspect-note">Full-screen route /netrunner/ · lazy-loaded · independent of this shell</p>
        </div>
        <article className="netrunner-portal">
          <p>An illustrated Istanbul room. Five objects, one deck, the same CV behind ICE.</p>
          <ol>
            {manifest.map(([index, label]) => (
              <li key={index}><span>{index}</span> {label}</li>
            ))}
          </ol>
          <Link className="button" to="/netrunner/">Launch Netrunner →</Link>
        </article>
      </section>

      <section className="dossier-section" id="engagements" aria-labelledby="engage-title">
        <div className="section-kicker">
          <p className="eyebrow">Engagements</p>
          <h2 id="engage-title">Work with me</h2>
        </div>
        <div className="engage-grid">
          {engagements.map(item => (
            <article key={item.title} className="note-card">
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>
        <div className="hero-actions">
          <a className="button" href={`mailto:${socials.email}`}>{socials.email}</a>
          <button type="button" className="ghost-button" onClick={copyEmail}>
            {copied ? 'Email copied' : 'Copy email'}
          </button>
        </div>
      </section>
    </>
  );
}
