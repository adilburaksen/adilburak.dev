# adilburak.dev

[![Live](https://img.shields.io/badge/live-adilburak.dev-brightgreen)](https://adilburak.dev)
[![License](https://img.shields.io/badge/license-All%20Rights%20Reserved-red)](LICENSE)

> A portfolio and interactive workspace for **Adil Burak Şen a.k.a. 0racLe**
> Application Security & Red Team Engineer

![Portfolio preview](public/og-image.png)

## Live

**[https://adilburak.dev](https://adilburak.dev)**

## Features

- **Portfolio** — a matte-obsidian field dossier with a left index rail, trust-boundary lab, header auditor, and field notes. Dark mode is the default; light mode is warm paper. Fonts and artwork are served locally.
- **Netrunner** — explore an illustrated Istanbul room by touch, mouse, or keyboard. Keys 1–5 open the corresponding panels, M toggles sound and Escape closes a panel. Space, Enter, or a tap on the ICE track plays the three-stage game. A skip button opens the same CV. Within the room, press `/` or use the console button for hidden commands such as `ls` and `open`.
- **Prerendered, then hydrated** — every route is statically rendered to its own HTML at build time (`scripts/prerender.mjs`) for crawlers, social previews, and no-JS fetchers, then hydrated into a client-side app
- **Views** — Home, About, Writing, Projects, Disclosures, and Netrunner, with a lightweight custom router (`src/router.tsx`)
- **Writing** — read locally rendered posts, search the archive by title, date, topic, or summary and follow a link to the original on Medium. Entries live in `src/data/writing.json` and can be auto-synced from the Medium feed (see [Adding a Post](#adding-a-post))
- **Disclosures** — published CVEs and searchable bug-bounty acknowledgments (Bugcrowd, YesWeHack, Immunefi, Google VRP)
- **Accessibility** — skip link, `aria-current` navigation, non-color-only active states, visible focus rings, and `prefers-reduced-motion` support
- **Custom 404** — custom error view with a real 404 status
- **SEO/social** — per-route canonical URLs, Open Graph, JSON-LD, a generated sitemap and robots.txt
- **Security headers** — CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy via Netlify `_headers`
- **`security.txt`** — RFC 9116 contact info at `/.well-known/security.txt`
- **Consent-gated analytics** — Google Analytics (gtag) that only loads after consent in the footer privacy controls

## Tech Stack

| Category   | Technology                             |
|------------|----------------------------------------|
| Framework  | React 18 + TypeScript                  |
| Build Tool | Vite                                   |
| Styling    | Tailwind CSS 3 (PostCSS + Autoprefixer)|
| Fonts      | Inter, JetBrains Mono (local via Fontsource) |
| Hosting    | Netlify                                |
| CI         | GitHub Actions (Medium → Writing sync) |

## Project Structure

```
adilburak.dev/
├── .github/workflows/
│   └── sync-writing.yml    # Daily: pull new Medium posts, open a PR
├── docs/artwork.md         # Illustration sources and prompts
├── public/
│   ├── .well-known/security.txt
│   ├── _headers            # Netlify security + caching headers
│   ├── _redirects          # SPA routing + real 404
│   ├── theme-init.js       # Defaults to dark; applies saved theme before paint
│   ├── favicon.svg
│   ├── oracle.webp         # Profile illustration
│   ├── netrunner/          # Istanbul scene and audio tracks
│   ├── og-image.png
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   ├── prerender.mjs       # Post-build static render of every route
│   └── sync-writing.mjs    # Fetch Medium RSS → src/data/writing.json
├── src/
│   ├── components/         # UI (Home, About, Writing, Projects, Disclosures,
│   │                       #  IndexRail, TrustBoundaryLab, HeaderAuditor, …)
│   ├── data/
│   │   └── writing.json    # Writing archive (source of truth)
│   ├── analytics.ts        # Consent-gated gtag
│   ├── App.tsx
│   ├── constants.ts        # Projects, CVEs, acknowledgments, author profile
│   ├── entry-server.tsx    # SSR entry used by the prerenderer
│   ├── index.css           # Design tokens (dark/light) + base styles
│   ├── main.tsx            # Client entry / hydration
│   ├── router.tsx          # Minimal route context + <Link>
│   ├── seo.ts              # Per-route <head> metadata
│   ├── netrunner/          # Room, panel content, audio and mini-game
│   └── types.ts
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Getting Started

```bash
# Clone the repository
git clone https://github.com/adilburaksen/adilburak.dev.git
cd adilburak.dev

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production (tsc → client build → SSR build → prerender)
npm run build
npm run check:site

# Preview production build
npm run preview
```

The eye symbol and outlined `0racLe` signature live in `src/brand.ts`. To regenerate the SVG and PNG collection in `dist-brand/0racLe-eye/` and update the site's icons, run `node scripts/brand.mjs`. Run `node scripts/social-card.mjs` to update the sharing image from `scripts/social-card.svg`. Both scripts use Node 22.18+ and librsvg with WebP support. The production build uses the checked-in assets.

## Adding a Post

The reader at `/writing/<id>/` uses a local copy of each full post. Archive entries live in
`src/data/writing.json` (newest first):

```json
{
  "id": "your-post-slug",
  "title": "Your Post Title",
  "date": "2026-01-01",
  "summary": "Brief description of your post.",
  "tags": ["Tag1", "Tag2"],
  "externalLink": "https://medium.com/@adilburaksen/your-post"
}
```

The sync command extracts reading blocks into `src/data/articles/<id>.json` and keeps existing files intact. Items without a complete local entry link directly to Medium. To refresh an edited article, move its JSON file aside and re-run sync while the post is still in the feed. The importer accepts an optional saved RSS XML path. It keeps text formatting and approved local diagrams, omitting remote pixels and decorative GIFs. Review new diagrams and their alt text alongside the article.

**Automatic sync.** `scripts/sync-writing.mjs` (`npm run sync:writing`) fetches
the Medium RSS feed and appends any missing posts, deriving id/title/date/tags/
summary. Existing entries are never modified, so hand-tuned summaries and tags
are preserved. A daily GitHub Actions job (`.github/workflows/sync-writing.yml`)
runs the script and opens a PR when new posts appear — it never auto-merges, so
the derived tags/summary always get a human pass.

> To let the workflow open PRs, enable **Settings → Actions → General →
> "Allow GitHub Actions to create and approve pull requests."**

## Deployment

Hosted on **Netlify** as the site `adilburak` (default URL
[`https://adilburak.netlify.app`](https://adilburak.netlify.app)) with the
primary custom domain `adilburak.dev`. On push to `main`, Netlify runs
`npm run build` and deploys `dist/`. SPA routing and a real 404 status are
configured in `public/_redirects`; security and caching headers in
`public/_headers`.

`public/_redirects` also forces a 301 from the other attached hosts to the same
path on `https://adilburak.dev`. Publish that only after `adilburak.dev` is the
primary domain in Netlify and its DNS resolves.

## License

© 2026 Adil Burak Şen. All Rights Reserved.

---

<p align="center">
  <a href="https://github.com/adilburaksen">GitHub</a> •
  <a href="https://linkedin.com/in/adilburaksen">LinkedIn</a> •
  <a href="https://x.com/adilburaksen">X (Twitter)</a>
</p>
