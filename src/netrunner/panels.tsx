import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AtSign,
  ChevronDown,
  CodeXml,
  LockKeyhole,
  Mail,
  MapPin,
  MessagesSquare,
} from 'lucide-react';
import {
  AUTHOR_ALIAS,
  AUTHOR_FULL_NAME,
  AUTHOR_PROFILE,
  ACKNOWLEDGMENTS,
  EVIDENCE_METRICS,
  PROJECTS,
  PUBLISHED_CVES,
  RESEARCH_POSTS,
} from '../constants';
import { articles, readingLink } from '../articles';
import { Link } from '../router';
import './panel-content.css';

const Ext: React.FC<{ href: string; children: React.ReactNode; className?: string }> = ({
  href,
  children,
  className = 'nr-link',
}) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
    {children}
    <ArrowUpRight aria-hidden="true" size={16} />
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

const Block: React.FC<{ title: string; count?: number; children: React.ReactNode }> = ({
  title, count, children,
}) => (
  <section className="nr-block">
    <h3 className="nr-block-title">
      {title}
      {count !== undefined && <span>{String(count).padStart(2, '0')}</span>}
    </h3>
    {children}
  </section>
);

const platforms = Array.from(new Set(ACKNOWLEDGMENTS.map((a) => a.platform)), (name) => ({
  name,
  entries: ACKNOWLEDGMENTS.filter((a) => a.platform === name),
}));

export const BreachLogs: React.FC = () => (
  <>
    <Block title="Published CVEs">
      {PUBLISHED_CVES.map((c) => (
        <article key={c.id} className="nr-log">
          <div className="nr-log-head">
            <span>{c.cve}</span>
            <span>{c.year} · {c.role}</span>
          </div>
          <h4>{c.title}</h4>
          <p className="nr-p">{c.description}</p>
          <div className="nr-log-links">
            <span className="nr-dim">{c.severity} severity</span>
            <Ext href={c.link}>Read advisory</Ext>
          </div>
        </article>
      ))}
      {PROJECTS.filter((p) => p.category === 'exploit').map((p) => p.link && (
        <article key={p.id} className="nr-log">
          <div className="nr-log-head">
            <span>Project</span>
            <span>{p.year}</span>
          </div>
          <h4>{p.name}</h4>
          <p className="nr-p">{p.description}</p>
          <Ext href={p.link}>View source</Ext>
        </article>
      ))}
    </Block>
    <Block title="Acknowledgments" count={ACKNOWLEDGMENTS.length}>
      {platforms.map(({ name, entries }) => (
        <details key={name} className="nr-ack">
          <summary>
            {name}
            <span>{entries.length}</span>
            <ChevronDown aria-hidden="true" size={16} />
          </summary>
          <ul>
            {entries.map(({ company }) => <li key={company}>{company}</li>)}
          </ul>
        </details>
      ))}
    </Block>
    <Link to="/disclosures/" className="nr-link">
      All disclosures <ArrowRight aria-hidden="true" size={16} />
    </Link>
  </>
);

export const DataShards: React.FC = () => (
  <>
    <Block title="Projects" count={PROJECTS.length}>
      {PROJECTS.map((p) => {
        const body = (
          <span>
            <span className="nr-shard-id">{p.year} · {p.status}</span>
            <span className="nr-shard-title">{p.name}</span>
          </span>
        );
        return p.link ? (
          <Ext key={p.id} href={p.link} className="nr-shard">{body}</Ext>
        ) : (
          <div key={p.id} className="nr-shard">
            {body}
            <LockKeyhole aria-hidden="true" size={15} />
          </div>
        );
      })}
    </Block>
    <Block title="Writing" count={RESEARCH_POSTS.length}>
      {RESEARCH_POSTS.map((post) => {
        const href = readingLink(post);
        const body = (
          <span>
            <time className="nr-shard-id" dateTime={post.date}>{post.date}</time>
            <span className="nr-shard-title">{post.title}</span>
            <span className="nr-shard-meta">{post.tags.join(' · ')}</span>
          </span>
        );
        if (articles.has(href)) {
          return (
            <Link key={post.id} to={href} className="nr-shard">
              {body}
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
          );
        }
        return (
          <Ext key={post.id} href={href} className="nr-shard">
            {body}
          </Ext>
        );
      })}
    </Block>
  </>
);

export const Dossier: React.FC = () => (
  <>
    <div className="nr-id">
      <img src="/oracle.webp" width="96" height="96" alt="" />
      <div>
        <div className="nr-id-alias">{AUTHOR_ALIAS}</div>
        <h3>{AUTHOR_FULL_NAME}</h3>
        <p>{AUTHOR_PROFILE.role}</p>
      </div>
    </div>
    <div className="nr-location">
      <MapPin size={14} aria-hidden="true" />
      <span>{AUTHOR_PROFILE.availability.location} · {AUTHOR_PROFILE.availability.statement}</span>
    </div>
    <p className="nr-p">{AUTHOR_PROFILE.bio}</p>
    <Block title="Record">
      <dl className="nr-metrics">
        {EVIDENCE_METRICS.map((m) => (
          <div key={m.label}>
            <dt>{m.label}</dt>
            <dd>
              <strong>{m.value}</strong>{m.valueDetail && <> {m.valueDetail}</>}
              <div>{m.detail}</div>
            </dd>
          </div>
        ))}
      </dl>
    </Block>
    <Block title="Off-grid">
      <p className="nr-p">{AUTHOR_PROFILE.interests}</p>
    </Block>
  </>
);

export const CvDecrypted: React.FC = () => (
  <>
    <p className="nr-p">{AUTHOR_PROFILE.bio}</p>
    <Block title="Experience">
      <ol className="nr-timeline">
        {AUTHOR_PROFILE.experience.map((e) => (
          <li key={e.company + e.period}>
            <div className="nr-tl-period">{e.period}</div>
            <h4>{e.role}</h4>
            <div className="nr-cyan">{e.company}</div>
            <p className="nr-p">{e.highlight}</p>
          </li>
        ))}
      </ol>
    </Block>
    <Block title="Certifications">
      <ul className="nr-list">
        {AUTHOR_PROFILE.certifications.map((c) => (
          <li key={c.name}>{c.name} <span className="nr-dim">{c.detail}</span></li>
        ))}
      </ul>
    </Block>
    <Block title="Stack">
      <ul className="nr-list">
        {AUTHOR_PROFILE.stack.map((s) => <li key={s}>{s}</li>)}
      </ul>
    </Block>
    <Ext href={AUTHOR_PROFILE.socials.linkedin}>Request a PDF on LinkedIn</Ext>
  </>
);

const { socials, availability } = AUTHOR_PROFILE;

export const Contact: React.FC = () => (
  <>
    <div className="nr-location">
      <MapPin size={14} aria-hidden="true" /> {availability.location}
    </div>
    <p className="nr-p">
      {availability.statement}. The fastest way to reach me is on LinkedIn.
    </p>
    <div className="nr-doors">
      <Ext href={socials.linkedin} className="nr-door-btn">
        <MessagesSquare size={18} aria-hidden="true" /> LinkedIn
      </Ext>
      <Ext href={socials.github} className="nr-door-btn">
        <CodeXml size={18} aria-hidden="true" /> GitHub
      </Ext>
      <Ext href={socials.x} className="nr-door-btn">
        <AtSign size={18} aria-hidden="true" /> X
      </Ext>
      <a href={`mailto:${socials.email}`} className="nr-door-btn">
        <Mail size={18} aria-hidden="true" /> {socials.email}
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </div>
    <Link to="/" className="nr-link">
      <ArrowLeft aria-hidden="true" size={16} /> Back to portfolio
    </Link>
  </>
);
