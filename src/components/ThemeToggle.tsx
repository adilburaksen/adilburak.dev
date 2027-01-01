import { Moon, Sun } from 'lucide-react';

export function applyTheme(next: 'dark' | 'light') {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    // The current page still switches when storage is disabled.
  }
}

export function currentTheme(): 'dark' | 'light' {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export default function ThemeToggle() {
  function toggle() {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggle}>
      <span className="moon" title="Switch to dark theme"><Moon size={18} /><span className="sr-only">Switch to dark theme</span></span>
      <span className="sun" title="Switch to light theme"><Sun size={18} /><span className="sr-only">Switch to light theme</span></span>
    </button>
  );
}
