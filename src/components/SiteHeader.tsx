import React from 'react';
import SiteBrand from './SiteBrand';
import CommandNavigation from './CommandNavigation';
import ThemeToggle from './ThemeToggle';
import NetrunnerLink from './NetrunnerLink';
import { SHELL_X } from '../styles';

/**
 * Header: brand + navigation + theme toggle. On desktop the nav sits inline
 * beside the toggle; on mobile the toggle stays in the top row and the nav
 * drops to an edge-to-edge scrollable command bar with a right-edge fade.
 */
const SiteHeader: React.FC = () => (
  <header className="sm:mb-16">
    <div className={`${SHELL_X} flex items-center justify-between pt-4 sm:pt-11`}>
      <SiteBrand />
      <div className="hidden items-center gap-9 sm:flex">
        <CommandNavigation variant="inline" />
        <div className="flex items-center gap-2.5">
          <NetrunnerLink />
          <ThemeToggle />
        </div>
      </div>
      <div className="flex items-center gap-2 sm:hidden">
        <NetrunnerLink />
        <ThemeToggle />
      </div>
    </div>

    <div className="relative mt-3.5 border-y border-subtle sm:hidden">
      <CommandNavigation variant="bar" />
    </div>
  </header>
);

export default SiteHeader;
