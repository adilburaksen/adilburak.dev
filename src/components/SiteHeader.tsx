import CommandNavigation from './CommandNavigation';
import SiteBrand from './SiteBrand';
import ThemeToggle from './ThemeToggle';
import NetrunnerLink from './NetrunnerLink';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell masthead">
        <SiteBrand />
        <CommandNavigation />
        <div className="header-tools">
          <ThemeToggle />
          <NetrunnerLink />
        </div>
      </div>
    </header>
  );
}
