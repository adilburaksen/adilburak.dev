import { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { AUTHOR_FULL_NAME, AUTHOR_PROFILE } from '../constants';
import ConsentBanner from './ConsentBanner';
import SocialButtons from './SocialButtons';

const { socials } = AUTHOR_PROFILE;

export default function SiteFooter() {
  const [year, setYear] = useState('');
  useEffect(() => {
    setYear(String(new Date().getFullYear()));
  }, []);

  return (
    <footer className="site-footer">
      <div className="footer-contact">
        <a href={`mailto:${socials.email}`}>{socials.email}<ArrowUpRight aria-hidden="true" /></a>
        <SocialButtons className="footer-networks" />
      </div>
      <div className="footer-colophon">
        <span>© {year ? `${year} ` : ''}{AUTHOR_FULL_NAME}</span>
        <a href="/.well-known/security.txt">security.txt</a>
        <a href="#root" className="to-top">Back to top <ArrowUp aria-hidden="true" size={15}/></a>
      </div>
      <ConsentBanner/>
    </footer>
  );
}
