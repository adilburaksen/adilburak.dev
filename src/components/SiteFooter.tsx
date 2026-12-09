import React from 'react';
import { AUTHOR_FULL_NAME, AUTHOR_PROFILE } from '../constants';
import { SHELL_X } from '../styles';
import ExternalLink from './ExternalLink';

const SiteFooter: React.FC = () => (
  <footer className={SHELL_X}>
    <div className="mt-16 flex flex-col gap-4 border-t border-subtle pb-9 pt-[22px] font-mono text-xs text-muted sm:mt-20 sm:flex-row sm:items-center sm:justify-between sm:pb-11">
      {/* Year rolls over automatically; evaluated once at render (SSR prerender
          and client agree within the same calendar year). */}
      <span>© {new Date().getFullYear()} {AUTHOR_FULL_NAME}</span>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ExternalLink
          href={AUTHOR_PROFILE.socials.github}
          arrow="none"
          className="inline-flex min-h-[28px] items-center px-1 transition-colors hover:text-signal"
        >
          github
        </ExternalLink>
        <ExternalLink
          href={AUTHOR_PROFILE.socials.linkedin}
          arrow="none"
          className="inline-flex min-h-[28px] items-center px-1 transition-colors hover:text-signal"
        >
          linkedin
        </ExternalLink>
        <ExternalLink
          href={AUTHOR_PROFILE.socials.x}
          arrow="none"
          className="inline-flex min-h-[28px] min-w-[28px] items-center justify-center px-1 transition-colors hover:text-signal"
        >
          x
        </ExternalLink>
        <a
          href={`mailto:${AUTHOR_PROFILE.socials.email}`}
          className="inline-flex min-h-[28px] items-center px-1 transition-colors hover:text-signal"
        >
          email
        </a>
        <a
          href="/.well-known/security.txt"
          className="inline-flex min-h-[28px] items-center px-1 transition-colors hover:text-signal"
        >
          security.txt
        </a>
      </div>
    </div>
  </footer>
);

export default SiteFooter;
