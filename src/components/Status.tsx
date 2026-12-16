import { LockKeyhole } from 'lucide-react';
import type { Project } from '../types';

export default function Status({ children }: { children: Project['status'] }) {
  return (
    <span className="project-status eyebrow">
      {children === 'Private' ? (
        <LockKeyhole size={13} aria-hidden="true" />
      ) : (
        <span aria-hidden="true" className={children === 'Active' ? 'bg-signal' : 'bg-muted'} />
      )}
      {children}
    </span>
  );
}
