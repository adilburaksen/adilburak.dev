import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Crosshair, LockKeyhole } from 'lucide-react';

interface IceBreakerProps {
  onCracked: (how: 'cracked' | 'skipped') => void;
  sfx?: { confirm: () => void; deny: () => void; glitch: () => void };
}

const LAYERS = [
  { width: 0.2, speed: 0.55 },
  { width: 0.15, speed: 0.8 },
  { width: 0.11, speed: 1.05 },
];

const hex = () =>
  Array.from({ length: 4 }, () =>
    Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase()
  ).join(' ');

/**
 * ICE mini-game: a scanner sweeps a gate; fire while it is inside the open
 * window to drop a layer. Three layers. Space / Enter / the button all fire.
 * The cursor position is written as a CSS variable via CSSOM (CSP-safe).
 */
const IceBreaker: React.FC<IceBreakerProps> = ({ onCracked, sfx }) => {
  const [layer, setLayer] = useState(0);
  const [win, setWin] = useState(0.4);
  const [flash, setFlash] = useState<'hit' | 'miss' | null>(null);
  const [misses, setMisses] = useState(0);
  const [noise, setNoise] = useState('-- -- -- --');
  const flashTimer = useRef<number>();
  const finishTimer = useRef<number>();
  const trackRef = useRef<HTMLDivElement>(null);
  const pos = useRef(0);
  const dir = useRef(1);
  const done = layer >= LAYERS.length;

  useEffect(() => () => {
    window.clearTimeout(flashTimer.current);
    window.clearTimeout(finishTimer.current);
  }, []);

  // Place the window for the current layer.
  useEffect(() => {
    if (done) return;
    const w = LAYERS[layer].width;
    setWin(0.08 + Math.random() * (0.84 - w));
    setNoise(hex());
  }, [layer, done]);

  // Sweep loop.
  useEffect(() => {
    if (done) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      pos.current += dir.current * LAYERS[layer].speed * dt;
      if (pos.current >= 1) {
        pos.current = 1;
        dir.current = -1;
      } else if (pos.current <= 0) {
        pos.current = 0;
        dir.current = 1;
      }
      trackRef.current?.style.setProperty('--nr-cursor', String(pos.current));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [layer, done]);

  useEffect(() => {
    if (done) return;
    const el = trackRef.current;
    if (!el) return;
    el.style.setProperty('--nr-win-start', String(win));
    el.style.setProperty('--nr-win-width', String(LAYERS[layer].width));
  }, [win, layer, done]);

  const fire = useCallback(() => {
    if (done) return;
    const w = LAYERS[layer].width;
    const p = pos.current;
    if (p >= win && p <= win + w) {
      sfx?.confirm();
      setFlash('hit');
      const next = layer + 1;
      setLayer(next);
      if (next >= LAYERS.length) {
        finishTimer.current = window.setTimeout(() => onCracked('cracked'), 450);
      }
    } else {
      sfx?.deny();
      setFlash('miss');
      setMisses((m) => m + 1);
      setNoise(hex());
    }
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 260);
  }, [done, layer, win, sfx, onCracked]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        const t = e.target as HTMLElement | null;
        if (t && (t.tagName === 'A' || (t.tagName === 'BUTTON' && !t.dataset.iceFire))) return;
        e.preventDefault();
        if (!e.repeat) fire();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fire]);

  return (
    <section className={`nr-ice ${flash ? `nr-ice--${flash}` : ''}`} aria-labelledby="nr-ice-title">
      <div className="nr-ice-head">
        <h3 id="nr-ice-title">
          <LockKeyhole aria-hidden="true" size={15} /> CV locked
        </h3>
        <span aria-hidden="true">{noise}</span>
      </div>
      <p className="nr-p" id="nr-ice-help">
        Press Breach when the white line is inside the striped gate. Clear all three layers to open the CV.
      </p>
      <div className="nr-ice-layers" aria-hidden="true">
        {LAYERS.map((_, i) => (
          <span key={i} className={i < layer ? 'is-down' : i === layer ? 'is-active' : ''}>
            {i < layer && <Check size={13} />} 0{i + 1}
          </span>
        ))}
      </div>
      <div ref={trackRef} className="nr-ice-track" aria-hidden="true">
        <div className="nr-ice-window" />
        <div className="nr-ice-cursor" />
      </div>
      <div className="nr-ice-status" role="status" aria-atomic="true">
        <span>{done ? 'Decrypting…' : `Layer ${layer + 1} / ${LAYERS.length}`}</span>
        <span>{misses} {misses === 1 ? 'miss' : 'misses'}</span>
      </div>
      <div className="nr-ice-actions">
        <button
          type="button"
          className="nr-btn nr-btn--primary"
          aria-describedby="nr-ice-help"
          aria-keyshortcuts="Space Enter"
          data-ice-fire="1"
          onClick={fire}
          disabled={done}
        >
          <Crosshair size={17} aria-hidden="true" /> Breach <kbd>Space</kbd>
        </button>
        <button type="button" className="nr-btn" onClick={() => onCracked('skipped')} disabled={done}>
          Skip to CV
        </button>
      </div>
    </section>
  );
};

export default IceBreaker;
