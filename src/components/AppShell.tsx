import { ReactNode } from 'react';
import { useRouter } from '../router';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

export default function AppShell({ children }: { children: ReactNode }) {
  const home = useRouter().path === '/';
  return (
    <div className={home ? 'site-frame home-page' : 'site-frame'}>
      <a href="#main" className="skip-link">Skip to content</a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className={home ? 'home-main' : 'shell'}>{children}</main>
      <SiteFooter />
    </div>
  );
}
