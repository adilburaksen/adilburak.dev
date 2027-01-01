import { useEffect, useState } from 'react';

const istanbul = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Istanbul',
  hour: '2-digit',
  minute: '2-digit',
});

export default function IstanbulClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => setTime(istanbul.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 15000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <time className="rail-clock" dateTime={time || undefined} aria-label="Local time in Istanbul">
      {time || '—:—'} IST
    </time>
  );
}
