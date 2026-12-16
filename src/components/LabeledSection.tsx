import type { ReactNode } from 'react';

interface LabeledSectionProps {
  title: string;
  children: ReactNode;
}

export default function LabeledSection({ title, children }: LabeledSectionProps) {
  return (
    <section className="folio-row">
      <h2 className="folio-label">{title}</h2>
      <div>{children}</div>
    </section>
  );
}
