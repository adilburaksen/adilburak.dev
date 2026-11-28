import React from 'react';
import { AUTHOR_PROFILE, PROJECTS } from '../constants';
import { Link } from '../router';
import PageIntro from './PageIntro';
import ExternalLink from './ExternalLink';
import Status from './Status';
import Tag from './Tag';

const Projects: React.FC = () => {
  const count = String(PROJECTS.length).padStart(2, '0');
  return (
    <div className="anim-fade">
      <PageIntro
        command="ls /projects"
        title="Experiments"
        meta={`${count} record${PROJECTS.length === 1 ? '' : 's'}`}
      />

      <div className="border-t border-subtle">
        {PROJECTS.map((project) => (
          <article
            key={project.id}
            className="grid gap-3 border-b border-subtle py-7 sm:grid-cols-[130px_1fr] sm:gap-8"
          >
            <div className="font-mono text-xs text-muted">
              {project.year && <div>{project.year}</div>}
              <div className={project.year ? 'mt-2' : undefined}>
                <Status>{project.status}</Status>
              </div>
            </div>
            <div className="max-w-reading">
              <h2 className="m-0 font-mono text-[18px] font-normal text-primary [overflow-wrap:anywhere]">
                {project.link ? (
                  <ExternalLink
                    href={project.link}
                    className="text-primary transition-colors hover:text-signal"
                    arrowClassName="text-signal opacity-70"
                  >
                    {project.name}
                  </ExternalLink>
                ) : (
                  project.name
                )}
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-muted">{project.description}</p>
              {project.highlights && project.highlights.length > 0 && (
                <ul className="mt-3.5 space-y-1.5 font-mono text-[12.5px] leading-[1.55] text-muted">
                  {project.highlights.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="shrink-0 text-signal" aria-hidden="true">
                        ▸
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              {project.tags && project.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </div>
              )}
              {(project.link || project.internalLink) && (
                <div className="mt-4 flex flex-wrap gap-4 font-mono text-xs">
                  {project.link && (
                    <ExternalLink
                      href={project.link}
                      className="text-signal transition-colors hover:text-signalhover"
                    >
                      source on github
                    </ExternalLink>
                  )}
                  {project.internalLink && (
                    <Link
                      to={project.internalLink}
                      className="text-muted transition-colors hover:text-signal"
                    >
                      {project.internalLabel ?? 'open'} →
                    </Link>
                  )}
                </div>
              )}
            </div>
          </article>
        ))}

        <div className="pt-7 font-mono text-xs text-muted">
          <span className="text-signal">$</span> more public repositories on{' '}
          <ExternalLink
            href={AUTHOR_PROFILE.socials.github}
            className="text-primary transition-colors hover:text-signal"
            arrowClassName="text-signal"
          >
            github.com/adilburaksen
          </ExternalLink>
        </div>
      </div>
    </div>
  );
};

export default Projects;
