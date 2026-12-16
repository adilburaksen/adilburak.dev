import type { PublishedCVE } from '../types';
import ExternalLink from './ExternalLink';
import Tag from './Tag';

interface DisclosureRecordProps {
  cve: PublishedCVE;
}

export default function DisclosureRecord({ cve }: DisclosureRecordProps) {
  return (
    <article className="disclosure-record">
      <div className="disclosure-meta">
        <ExternalLink href={cve.link} className="text-link">{cve.cve}</ExternalLink>
        <span>{cve.year}</span>
      </div>
      <h3 className="folio-title">{cve.title}</h3>
      <p className="folio-prose">{cve.description}</p>
      <div className="project-tags">
        {!cve.title.includes(cve.vendor) && <Tag>{cve.vendor}</Tag>}
        <Tag>{cve.severity} severity</Tag>
        <Tag>{cve.role}</Tag>
      </div>
    </article>
  );
}
