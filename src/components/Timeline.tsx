import type { ExperienceEntry } from '../types';

export default function Timeline({ entries }: { entries: ExperienceEntry[] }) {
  return (
    <ol className="work-history">
      {entries.map((job, idx) => (
        <li key={job.company + job.period}>
          <details open={idx === 0}>
            <summary>
              <span className="work-period">{job.period}</span>
              <span>
                <span className="work-company">{job.company}</span>
                <span className="work-role">{job.role}</span>
              </span>
              <span className="expand-sign" aria-hidden="true" />
            </summary>
            <p className="work-highlights">{job.highlight}</p>
          </details>
        </li>
      ))}
    </ol>
  );
}
