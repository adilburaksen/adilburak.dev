import { useEffect, useState } from 'react';
import { ConsentChoice, getStoredConsent, storeConsent, loadAnalytics } from '../analytics';

/** Inline so choosing whether to share analytics never blocks the portfolio. */
export default function ConsentBanner({ compact = false }: { compact?: boolean }) {
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const current = getStoredConsent();
    setChoice(current);
    if (current === 'granted') loadAnalytics();
    setOpen(!current && !compact);
  }, [compact]);

  function choose(next: ConsentChoice) {
    storeConsent(next);
    setChoice(next);
    setOpen(false);
    if (next === 'granted') loadAnalytics();
    else if (choice === 'granted') window.location.reload();
  }

  return (
    <div className={compact ? 'privacy compact' : 'privacy'}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {compact ? 'Privacy' : 'Analytics settings'}
      </button>
      {open && (
        <div className="privacy-options" role="group" aria-label="Analytics settings">
          <span>Allow Google Analytics to count visits?</span>
          <div>
            <button type="button" aria-pressed={choice === 'denied'} onClick={() => choose('denied')}>Decline</button>
            <button type="button" aria-pressed={choice === 'granted'} onClick={() => choose('granted')}>Allow</button>
          </div>
        </div>
      )}
    </div>
  );
}
