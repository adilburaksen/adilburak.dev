import { useState } from 'react';
import { Link } from '../router';
import ExternalLink from './ExternalLink';

type Mode = 'vulnerable' | 'patched';

const specimens = [
  {
    id: 'ssrf',
    label: 'CVE-2026-31974 · Blind SSRF',
    summary: 'OpenProject accepted webhook and SMTP destinations that the application server then fetched.',
    href: 'https://github.com/opf/openproject/security/advisories/GHSA-9wr7-j98g-2jh3',
    external: true,
    vulnerable: `POST /webhooks HTTP/1.1
Host: projects.example
Content-Type: application/json

{"url":"http://internal.example/status"}`,
    patched: `# OpenProject v17.2.0
# Resolve the destination, reject link-local
# and private ranges, then fetch over HTTPS only.`,
    nodes: ['Caller', 'Webhook URL', 'App server', 'Internal net'],
  },
  {
    id: 'authz',
    label: 'AuthZ · Identity ≠ Permission',
    summary: 'A plugin that acts with the app service account can turn “allowed to ask” into “the app was allowed to do it”.',
    href: '/writing/the-apps-own-identity-is-not-a-permission-check/',
    external: false,
    vulnerable: `POST /admin/export HTTP/1.1
Authorization: Bearer <plugin-service-account>

# The caller was allowed to invoke the plugin.
# The export ran as the application identity.`,
    patched: `# Check the original caller’s permission
# on the target object, not the plugin’s
# own service-account identity.`,
    nodes: ['Caller', 'Plugin', 'App identity', 'Protected object'],
  },
  {
    id: 'schema',
    label: 'AppSec · Schema ≠ Literal',
    summary: 'If a generator pastes schema values into source through an unescaped placeholder, schema control becomes code control.',
    href: '/writing/a-schema-value-is-not-a-source-literal/',
    external: false,
    vulnerable: `// generator
const source = template.replace('{{VALUE}}', schema.value);
// schema.value is emitted as a source literal`,
    patched: `// emit a quoted, escaped string literal
const source = template.replace(
  '{{VALUE}}',
  JSON.stringify(schema.value),
);`,
    nodes: ['Schema', 'Generator', 'Source text', 'Runtime'],
  },
] as const;

export default function TrustBoundaryLab() {
  const [specimenId, setSpecimenId] = useState<(typeof specimens)[number]['id']>('ssrf');
  const [mode, setMode] = useState<Mode>('vulnerable');
  const specimen = specimens.find(item => item.id === specimenId) ?? specimens[0];
  const patched = mode === 'patched';

  return (
    <section className="trust-lab" aria-labelledby="trust-lab-title">
      <div className="trust-lab-head">
        <p className="eyebrow">Trust boundary lab</p>
        <h2 id="trust-lab-title">Three specimens from live work</h2>
        <p className="inspect-note">Interactive instrument · client-side only · no live requests leave the page</p>
      </div>

      <div className="specimen-tabs" role="tablist" aria-label="Trust boundary specimens">
        {specimens.map(item => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === specimen.id}
            className={item.id === specimen.id ? 'is-active' : undefined}
            onClick={() => setSpecimenId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="trust-lab-toolbar">
        <p>{specimen.summary}</p>
        <div className="mode-toggle" role="group" aria-label="Vulnerable or patched">
          <button type="button" aria-pressed={!patched} onClick={() => setMode('vulnerable')}>Vulnerable</button>
          <button type="button" aria-pressed={patched} onClick={() => setMode('patched')}>Patched</button>
        </div>
      </div>

      <div className={`trust-lab-grid ${patched ? 'is-patched' : 'is-vulnerable'}`}>
        <pre className="trust-code"><code>{patched ? specimen.patched : specimen.vulnerable}</code></pre>
        <figure className="trust-flow">
          <svg viewBox="0 0 420 168" role="img" aria-label={patched ? 'Patched flow blocked at the trust boundary' : 'Vulnerable flow crossing the trust boundary'}>
            <rect className="flow-zone" x="8" y="18" width="188" height="132" rx="8" />
            <rect className="flow-zone flow-zone-inner" x="224" y="18" width="188" height="132" rx="8" />
            <line className="flow-boundary" x1="210" y1="12" x2="210" y2="156" />
            <text className="flow-label" x="18" y="40">{specimen.nodes[0]}</text>
            <text className="flow-label" x="18" y="128">{specimen.nodes[1]}</text>
            <text className="flow-label" x="234" y="40">{specimen.nodes[2]}</text>
            <text className="flow-label" x="234" y="128">{specimen.nodes[3]}</text>
            <circle className="flow-packet" cx="70" cy="84" r="7" />
            <path className="flow-path" d="M78 84 H 340" />
            <g className="flow-lock" aria-hidden="true">
              <rect x="198" y="70" width="24" height="20" rx="3" />
              <path d="M204 70 v-6 a6 6 0 0 1 12 0 v6" />
            </g>
          </svg>
          <figcaption>
            {patched
              ? 'Patched: the request stops at the trust boundary.'
              : 'Vulnerable: the request crosses the trust boundary.'}
          </figcaption>
        </figure>
      </div>

      {specimen.external ? (
        <ExternalLink className="text-link" href={specimen.href}>Read the advisory</ExternalLink>
      ) : (
        <Link className="text-link" to={specimen.href}>Read the field note</Link>
      )}
    </section>
  );
}
