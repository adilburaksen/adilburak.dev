import { normalizePath, NOT_FOUND_PATH, resolveWritingSlug } from './router';
import { ACKNOWLEDGMENTS, RESEARCH_POSTS } from './constants';

export const SITE_ORIGIN = 'https://hackwith.me';

export interface RouteMeta {
  title: string;
  description: string;
  /** Absolute canonical URL. */
  canonical: string;
  /** Whether crawlers should index the route (404 opts out). */
  index: boolean;
  /** Open Graph type (defaults to 'website'). */
  ogType?: 'website' | 'article';
}

const NAME_SUFFIX = 'Adil Burak (0racLe)';

const DEFS: Record<string, { title: string; description: string; index?: boolean }> = {
  '/': {
    title: `${NAME_SUFFIX} — Application Security Engineer`,
    description:
      'Adil Burak (0racLe) — OSCP+ Application Security Engineer. Penetration testing, API security, secure SDLC, DevSecOps. Published CVE and public disclosures.',
  },
  '/about/': {
    title: `About — ${NAME_SUFFIX}`,
    description:
      'Senior Application Security Engineer with 10+ years across banking, telecom, aviation, insurance, and e-commerce. Trajectory, certifications, and toolset.',
  },
  '/writing/': {
    title: `Writing — ${NAME_SUFFIX}`,
    description:
      'Long-form writing on API security, the evolution of software, and reflection — published on Medium by Adil Burak (0racLe).',
  },
  '/projects/': {
    title: `Projects — ${NAME_SUFFIX}`,
    description:
      'Security tooling and experiments by Adil Burak (0racLe), including a public exploit tool for CVE-2025-25257 (FortiWeb).',
  },
  '/disclosures/': {
    title: `Disclosures — ${NAME_SUFFIX}`,
    description:
      `Published CVE and ${ACKNOWLEDGMENTS.length} public bug-bounty acknowledgments across Bugcrowd, YesWeHack, Immunefi, and Google VRP by Adil Burak (0racLe).`,
  },
  '/netrunner/': {
    title: `Netrunner mode — ${NAME_SUFFIX}`,
    description:
      'An interactive, explorable version of hackwith.me. Breach logs, data shards, a dossier and a CV behind a layer of ICE.',
    index: false,
  },
};

const NOT_FOUND_META = {
  title: `404 — Page not found · hackwith.me`,
  description: 'The requested page could not be found on hackwith.me.',
  index: false,
};

export function getMeta(path: string): RouteMeta {
  if (path === NOT_FOUND_PATH) {
    return { ...NOT_FOUND_META, canonical: `${SITE_ORIGIN}/`, index: false };
  }
  const key = normalizePath(path);
  const def = DEFS[key];
  if (def) {
    return {
      title: def.title,
      description: def.description,
      canonical: `${SITE_ORIGIN}${key}`,
      index: def.index ?? true,
      ogType: 'website',
    };
  }
  const slug = resolveWritingSlug(key);
  if (slug) {
    const post = RESEARCH_POSTS.find((p) => p.id === slug);
    if (post) {
      return {
        title: `${post.title} — ${NAME_SUFFIX}`,
        description: post.summary,
        canonical: `${SITE_ORIGIN}/writing/${post.id}/`,
        index: true,
        ogType: 'article',
      };
    }
  }
  return { ...NOT_FOUND_META, canonical: `${SITE_ORIGIN}/`, index: false };
}
