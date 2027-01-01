import {
  createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState,
} from 'react';
import { applyTheme, currentTheme } from './components/ThemeToggle';

interface DossierValue {
  inspect: boolean;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  toggleInspect: () => void;
  toggleTheme: () => void;
}

const DossierContext = createContext<DossierValue>({
  inspect: false,
  paletteOpen: false,
  setPaletteOpen: () => {},
  toggleInspect: () => {},
  toggleTheme: () => {},
});

export const useDossier = () => useContext(DossierContext);

export function DossierProvider({ children }: { children: ReactNode }) {
  const [inspect, setInspect] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const toggleInspect = useCallback(() => {
    setInspect(prev => {
      const next = !prev;
      document.documentElement.dataset.inspect = next ? 'on' : 'off';
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen(open => !open);
      }
      if (event.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const value = useMemo(
    () => ({ inspect, paletteOpen, setPaletteOpen, toggleInspect, toggleTheme }),
    [inspect, paletteOpen, toggleInspect, toggleTheme],
  );

  return <DossierContext.Provider value={value}>{children}</DossierContext.Provider>;
}
