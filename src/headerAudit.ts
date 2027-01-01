export type Grade = 'pass' | 'warn' | 'fail';

export interface Finding {
  id: string;
  title: string;
  grade: Grade;
  detail: string;
}

export interface AuditResult {
  score: number;
  letter: string;
  findings: Finding[];
}

export const HEADER_PRESETS = {
  hardened: {
    id: 'hardened',
    label: 'adilburak.dev (Hardened)',
    raw: `HTTP/2 200
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-XSS-Protection: 0
Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: https://www.googletagmanager.com https://www.google-analytics.com; font-src 'self'; style-src 'self'; script-src 'self' https://www.googletagmanager.com; connect-src 'self' https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com; upgrade-insecure-requests
`,
  },
  leaky: {
    id: 'leaky',
    label: 'Leaky SaaS API',
    raw: `HTTP/1.1 200 OK
Server: nginx/1.18.0
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Allow-Credentials: true
Set-Cookie: session=abc123; Path=/
Content-Type: application/json
`,
  },
  spa: {
    id: 'spa',
    label: 'Misconfigured SPA',
    raw: `HTTP/1.1 200 OK
Server: cloudflare
X-Powered-By: PHP/7.4.33
X-Frame-Options: ALLOWALL
Referrer-Policy: unsafe-url
Content-Security-Policy: default-src 'self' 'unsafe-inline' 'unsafe-eval' *
Set-Cookie: sid=xyz; Path=/
`,
  },
} as const;

export const HARDENED_NETLIFY = `/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Resource-Policy: same-origin
  Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; font-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; upgrade-insecure-requests
`;

export const HARDENED_NGINX = `add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Cross-Origin-Resource-Policy "same-origin" always;
add_header Content-Security-Policy "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests" always;
`;

export const HARDENED_COPY = `# Netlify public/_headers
${HARDENED_NETLIFY}
# Nginx
${HARDENED_NGINX}`;

function parseHeaders(raw: string): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || /^HTTP\//i.test(trimmed) || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf(':');
    if (idx < 1) continue;
    const name = trimmed.slice(0, idx).trim().toLowerCase();
    const value = trimmed.slice(idx + 1).trim();
    const list = map.get(name) ?? [];
    list.push(value);
    map.set(name, list);
  }
  return map;
}

function first(map: Map<string, string[]>, name: string): string {
  return map.get(name)?.[0] ?? '';
}

function all(map: Map<string, string[]>, name: string): string[] {
  return map.get(name) ?? [];
}

function cspDirectives(csp: string): Map<string, string> {
  const dirs = new Map<string, string>();
  for (const part of csp.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [name, ...rest] = trimmed.split(/\s+/);
    dirs.set(name.toLowerCase(), rest.join(' '));
  }
  return dirs;
}

function cspSourceTokens(dirs: Map<string, string>): string[] {
  return [...dirs.values()].flatMap(value => value.split(/\s+/).filter(Boolean));
}

function cookieAttributes(cookie: string): Map<string, string> {
  const attrs = new Map<string, string>();
  const parts = cookie.split(';').map(part => part.trim()).filter(Boolean);
  for (const part of parts.slice(1)) {
    const eq = part.indexOf('=');
    if (eq === -1) attrs.set(part.toLowerCase(), '');
    else attrs.set(part.slice(0, eq).trim().toLowerCase(), part.slice(eq + 1).trim());
  }
  return attrs;
}

function finding(id: string, title: string, grade: Grade, detail: string): Finding {
  return { id, title, grade, detail };
}

function frameAncestorHost(token: string): string {
  let hostSource = token;
  const schemeSep = hostSource.indexOf('://');
  if (schemeSep !== -1) hostSource = hostSource.slice(schemeSep + 3);
  else if (hostSource.startsWith('//')) hostSource = hostSource.slice(2);
  return hostSource.split(/[:/]/, 1)[0];
}

function frameAncestorsUnrestricted(ancestors: string): boolean {
  const tokens = ancestors.split(/\s+/).filter(Boolean).map(token => token.toLowerCase());
  if (!tokens.length) return true;
  return tokens.some(token =>
    token === '*'
    || /^[a-z][a-z0-9+.-]*:$/.test(token)
    || frameAncestorHost(token) === '*'
  );
}

export function auditHeaders(raw: string): AuditResult {
  const headers = parseHeaders(raw);
  const findings: Finding[] = [];
  const csp = first(headers, 'content-security-policy');
  const cspRo = first(headers, 'content-security-policy-report-only');
  const dirs = cspDirectives(csp);
  const hsts = first(headers, 'strict-transport-security');
  const xfo = first(headers, 'x-frame-options').toUpperCase();
  const ancestors = dirs.get('frame-ancestors') ?? '';
  const coop = first(headers, 'cross-origin-opener-policy').toLowerCase();
  const corp = first(headers, 'cross-origin-resource-policy').toLowerCase();
  const nosniff = first(headers, 'x-content-type-options').toLowerCase();
  const referrer = first(headers, 'referrer-policy').toLowerCase();
  const cookies = all(headers, 'set-cookie');
  const server = first(headers, 'server');
  const powered = first(headers, 'x-powered-by');
  const acao = first(headers, 'access-control-allow-origin');
  const acac = first(headers, 'access-control-allow-credentials').toLowerCase();

  if (!csp && !cspRo) {
    findings.push(finding('csp', 'Content-Security-Policy', 'fail', 'No CSP header is present. Script and object sources are unrestricted.'));
  } else if (!csp && cspRo) {
    findings.push(finding('csp', 'Content-Security-Policy', 'warn', 'Only Content-Security-Policy-Report-Only is set, so the policy is not enforced.'));
  } else {
    const unsafe = /'unsafe-inline'|'unsafe-eval'/.test(csp);
    const wildcard = cspSourceTokens(dirs).includes('*');
    const hasDefault = dirs.has('default-src');
    const objectNone = (dirs.get('object-src') ?? dirs.get('default-src') ?? '') === "'none'";
    if (wildcard) {
      findings.push(finding('csp', 'Content-Security-Policy', 'fail', 'The policy allows a wildcard source, which defeats origin isolation.'));
    } else if (unsafe) {
      findings.push(finding('csp', 'Content-Security-Policy', 'fail', "The policy includes 'unsafe-inline' or 'unsafe-eval'."));
    } else if (!hasDefault) {
      findings.push(finding('csp', 'Content-Security-Policy', 'warn', 'CSP is present but default-src is missing, so unspecified fetches fall open.'));
    } else if (!objectNone) {
      findings.push(finding('csp', 'Content-Security-Policy', 'warn', "CSP is enforced, but object-src is not locked to 'none'."));
    } else {
      findings.push(finding('csp', 'Content-Security-Policy', 'pass', "Enforced CSP with default-src and object-src 'none'."));
    }
  }

  if (!hsts) {
    findings.push(finding('hsts', 'Strict-Transport-Security', 'fail', 'HSTS is missing, so the browser may still attempt HTTP.'));
  } else {
    const maxAge = Number(/max-age=(\d+)/i.exec(hsts)?.[1] ?? '0');
    if (maxAge < 15552000) {
      findings.push(finding('hsts', 'Strict-Transport-Security', 'warn', 'HSTS max-age is shorter than 180 days.'));
    } else if (!/includesubdomains/i.test(hsts)) {
      findings.push(finding('hsts', 'Strict-Transport-Security', 'warn', 'HSTS is set without includeSubDomains.'));
    } else {
      findings.push(finding('hsts', 'Strict-Transport-Security', 'pass', 'HSTS is present with a long max-age and includeSubDomains.'));
    }
  }

  if (dirs.has('frame-ancestors')) {
    const ancestorOpen = frameAncestorsUnrestricted(ancestors);
    if (ancestorOpen) {
      findings.push(finding('clickjack', 'Clickjacking', 'fail', 'CSP frame-ancestors is the effective framing policy and does not restrict embedding.'));
    } else {
      findings.push(finding('clickjack', 'Clickjacking', 'pass', 'Framing is restricted by CSP frame-ancestors.'));
    }
  } else if (xfo === 'DENY' || xfo === 'SAMEORIGIN') {
    findings.push(finding('clickjack', 'Clickjacking', 'pass', 'Framing is restricted by X-Frame-Options.'));
  } else if (xfo) {
    findings.push(finding('clickjack', 'Clickjacking', 'fail', `X-Frame-Options is set to ${xfo}, which does not prevent framing.`));
  } else {
    findings.push(finding('clickjack', 'Clickjacking', 'fail', 'Neither X-Frame-Options nor CSP frame-ancestors blocks framing.'));
  }

  if (coop === 'same-origin' && (corp === 'same-origin' || corp === 'same-site')) {
    findings.push(finding('coop', 'COOP / CORP', 'pass', 'Cross-origin opener and resource policies isolate the browsing context.'));
  } else if (coop || corp) {
    findings.push(finding('coop', 'COOP / CORP', 'warn', 'Only one of COOP or CORP is set.'));
  } else {
    findings.push(finding('coop', 'COOP / CORP', 'fail', 'Cross-Origin-Opener-Policy and Cross-Origin-Resource-Policy are both missing.'));
  }

  if (nosniff === 'nosniff') {
    findings.push(finding('nosniff', 'X-Content-Type-Options', 'pass', 'MIME sniffing is disabled with nosniff.'));
  } else {
    findings.push(finding('nosniff', 'X-Content-Type-Options', 'fail', 'X-Content-Type-Options: nosniff is missing.'));
  }

  if (!referrer) {
    findings.push(finding('referrer', 'Referrer-Policy', 'warn', 'Referrer-Policy is missing; the browser default may leak full URLs.'));
  } else if (referrer === 'unsafe-url' || referrer === 'no-referrer-when-downgrade') {
    findings.push(finding('referrer', 'Referrer-Policy', 'fail', `Referrer-Policy is ${referrer}, which leaks more URL data than needed.`));
  } else {
    findings.push(finding('referrer', 'Referrer-Policy', 'pass', `Referrer-Policy is ${referrer}.`));
  }

  if (!cookies.length) {
    findings.push(finding('cookies', 'Cookies', 'pass', 'No Set-Cookie header was supplied in this sample.'));
  } else {
    const weak = cookies.filter(cookie => {
      const attrs = cookieAttributes(cookie);
      const sameSite = (attrs.get('samesite') ?? '').toLowerCase();
      return !attrs.has('secure') || !attrs.has('httponly') || !/^(lax|strict|none)$/.test(sameSite);
    });
    if (weak.length) {
      findings.push(finding('cookies', 'Cookies', 'fail', 'A cookie is missing Secure, HttpOnly, or SameSite.'));
    } else {
      findings.push(finding('cookies', 'Cookies', 'pass', 'Cookies include Secure, HttpOnly, and SameSite.'));
    }
  }

  const leaks: string[] = [];
  if (server) leaks.push(`Server: ${server}`);
  if (powered) leaks.push(`X-Powered-By: ${powered}`);
  if (acao === '*') leaks.push('Access-Control-Allow-Origin: *');
  if (acao === '*' && acac === 'true') leaks.push('wildcard CORS combined with Allow-Credentials');
  if (leaks.length) {
    findings.push(finding('leaks', 'Leaky headers', 'fail', leaks.join(' · ')));
  } else {
    findings.push(finding('leaks', 'Leaky headers', 'pass', 'No Server, X-Powered-By, or wildcard CORS disclosure in this sample.'));
  }

  const weights = { pass: 1, warn: 0.5, fail: 0 };
  const score = Math.round((findings.reduce((sum, item) => sum + weights[item.grade], 0) / findings.length) * 100);
  const letter = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'F';
  return { score, letter, findings };
}
