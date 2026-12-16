import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { AUTHOR_FULL_NAME, AUTHOR_PROFILE } from '../constants';
import ConsentBanner from './ConsentBanner';
import ExternalLink from './ExternalLink';

const { socials } = AUTHOR_PROFILE;

export default function SiteFooter() {
  return (
    <footer className="shell site-footer">
      <div className="footer-contact">
        <a href={`mailto:${socials.email}`}>{socials.email}<ArrowUpRight aria-hidden="true" /></a>
        <div className="footer-networks">
          <ExternalLink href={socials.github} arrow="none">GitHub</ExternalLink>
          <ExternalLink href={socials.linkedin} arrow="none">LinkedIn</ExternalLink>
          <ExternalLink href={socials.x} arrow="none">X</ExternalLink>
        </div>
      </div>
      <div className="footer-colophon">
        <span>© {new Date().getFullYear()} {AUTHOR_FULL_NAME}</span>
        <a href="/.well-known/security.txt">security.txt</a>
        <a href="#root" className="to-top">Back to top <ArrowUp aria-hidden="true" size={15}/></a>
      </div>
      <ConsentBanner/>
    </footer>
  );
}
