import { ReactNode } from 'react';
import { DossierProvider } from '../dossier';
import { useRouter } from '../router';
import CommandPalette from './CommandPalette';
import IndexRail from './IndexRail';
import SiteFooter from './SiteFooter';
import './dossier.css';

export default function AppShell({ children }: { children: ReactNode }) {
  const home = useRouter().path === '/';
  return (
    <DossierProvider>
      <div className={home ? 'site-frame home-page' : 'site-frame'}>
        <a href="#main" className="skip-link">Skip to content</a>
        <IndexRail />
        <div className="dossier-stage">
          <main id="main" tabIndex={-1} className={home ? 'home-main' : 'page-main'}>{children}</main>
          <SiteFooter />
        </div>
        <CommandPalette />
      </div>
    </DossierProvider>
  );
}
