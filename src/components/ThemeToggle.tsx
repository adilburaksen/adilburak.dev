import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // The current page still switches when storage is disabled.
    }
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggle}>
      <span className="moon" title="Switch to dark theme"><Moon size={20} /><span className="sr-only">Switch to dark theme</span></span>
      <span className="sun" title="Switch to light theme"><Sun size={20} /><span className="sr-only">Switch to light theme</span></span>
    </button>
  );
}
