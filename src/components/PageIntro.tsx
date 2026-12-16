import type { ReactNode } from 'react';
import './pages.css';

interface PageIntroProps {
  title: string;
  meta?: ReactNode;
}

// Four engravings built from the same ellipse and a different axis of rotation.
const engravings: Record<string, [number, number, number]> = {
  About: [18, 49, 30],
  Writing: [39, 29, 40],
  Projects: [35, 11, 58],
  Disclosures: [0, 16, 67],
};

export default function PageIntro({ title, meta }: PageIntroProps) {
  const [cx, rx, ry] = engravings[title] ?? engravings.About;
  // An ellipse rotating around its own center repeats after half a turn.
  const count = cx === 0 ? 24 : 36;
  const step = (cx === 0 ? 180 : 360) / count;
  return (
    <header className="page-intro">
      <h1>{title}<span aria-hidden="true">.</span></h1>
      {meta && <div className="page-intro-meta">{meta}</div>}
      <svg
        className="page-engraving"
        aria-hidden="true"
        viewBox="-90 -74 180 148"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.95"
      >
        {Array.from({ length: count }, (_, i) => (
          <ellipse key={i} cx={cx} rx={rx} ry={ry} transform={`rotate(${i * step})`} />
        ))}
        <path d="M-89-69h10m-5-5v10M79-69h10m-5-5v10M-89 69h10m-5-5v10M79 69h10m-5-5v10" />
      </svg>
    </header>
  );
}
