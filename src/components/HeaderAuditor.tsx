import { useMemo, useState } from 'react';
import { auditHeaders, HARDENED_COPY, HEADER_PRESETS } from '../headerAudit';

export default function HeaderAuditor() {
  const [raw, setRaw] = useState<string>(HEADER_PRESETS.hardened.raw);
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => auditHeaders(raw), [raw]);

  async function copyHardened() {
    try {
      await navigator.clipboard.writeText(HARDENED_COPY);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="header-auditor" id="header-auditor" aria-labelledby="auditor-title">
      <div className="section-kicker">
        <p className="eyebrow">04 · Methodology</p>
        <h2 id="auditor-title">HTTP security header auditor</h2>
        <p className="inspect-note">Deterministic client-side parser · CSP, HSTS, framing, COOP/CORP, cookies, leaky headers</p>
      </div>
      <p className="section-copy">
        Paste a raw response header block. The grader never leaves the browser, so this page stays bookmarkable as a field instrument.
      </p>
      <div className="auditor-presets" role="group" aria-label="Header presets">
        {Object.values(HEADER_PRESETS).map(preset => (
          <button key={preset.id} type="button" onClick={() => setRaw(preset.raw)}>{preset.label}</button>
        ))}
      </div>
      <label className="auditor-label" htmlFor="header-raw">Raw response headers</label>
      <textarea
        id="header-raw"
        className="auditor-input"
        spellCheck={false}
        value={raw}
        onChange={event => setRaw(event.target.value)}
        rows={10}
      />
      <div className="auditor-score">
        <p><span>{result.letter}</span> {result.score}/100</p>
        <button type="button" className="button" onClick={copyHardened}>
          {copied ? 'Copied hardened headers' : 'Copy hardened headers'}
        </button>
      </div>
      <ul className="auditor-findings">
        {result.findings.map(item => (
          <li key={item.id} className={`grade-${item.grade}`}>
            <strong>{item.title}</strong>
            <span>{item.grade}</span>
            <p>{item.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
