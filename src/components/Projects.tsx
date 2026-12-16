import { ArrowRight } from 'lucide-react';
import { AUTHOR_PROFILE, PROJECTS } from '../constants';
import { Link } from '../router';
import PageIntro from './PageIntro';
import ExternalLink from './ExternalLink';
import Status from './Status';
import Tag from './Tag';

export default function Projects() {
  return (
    <>
      <PageIntro title="Projects" meta="Security tools and personal experiments." />
      {PROJECTS.map((project) => (
        <article key={project.id} id={project.id} className="folio-row">
          <div className="project-info">
            {project.year && <span>{project.year}</span>}
            <Status>{project.status}</Status>
          </div>
          <div>
            <h2 className="folio-title">{project.name}</h2>
            <p className="folio-prose">{project.description}</p>
            {project.tags && (
              <div className="project-tags">
                {project.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}
              </div>
            )}
            <div className="project-links">
              {project.highlights && project.highlights.length > 0 && (
                <details className="project-highlights">
                  <summary>
                    Highlights <span className="expand-sign" aria-hidden="true" />
                  </summary>
                  <ul>
                    {project.highlights.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </details>
              )}
              {project.link && (
                <ExternalLink href={project.link} className="text-link">
                  View on GitHub
                </ExternalLink>
              )}
              {project.internalLink && (
                <Link to={project.internalLink} className="text-link capitalize">
                  {project.internalLabel ?? 'Open project'} <ArrowRight aria-hidden="true" size={16} />
                </Link>
              )}
            </div>
          </div>
        </article>
      ))}
      <div className="border-t border-subtle pt-8">
        <ExternalLink href={AUTHOR_PROFILE.socials.github} className="text-link">
          More projects on GitHub
        </ExternalLink>
      </div>
    </>
  );
}
