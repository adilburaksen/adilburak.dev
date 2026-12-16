import React, { lazy, Suspense, useEffect } from 'react';
import { RouterProvider, useRouter, resolveView } from './router';
import { getMeta } from './seo';
import { View } from './types';
import AppShell from './components/AppShell';
import Home from './components/Home';
import About from './components/About';
import Writing from './components/Writing';
import Projects from './components/Projects';
import Disclosures from './components/Disclosures';
import NotFound from './components/NotFound';
import { articles } from './articles';

const Netrunner = lazy(() => import('./netrunner/Netrunner'));
const readers = new Map([...articles].map(([path, { post, load }]) => [
  path, lazy(async () => {
    const [{ default: Article }, blocks] = await Promise.all([import('./components/Article'), load()]);
    return { default: () => <Article post={post} blocks={blocks} /> };
  }),
] as const));

const RouteView: React.FC = () => {
  const { path } = useRouter();
  const Reader = readers.get(path);
  if (Reader) return <Reader />;
  switch (resolveView(path)) {
    case View.HOME:
      return <Home />;
    case View.ABOUT:
      return <About />;
    case View.WRITING:
      return <Writing />;
    case View.PROJECTS:
      return <Projects />;
    case View.DISCLOSURES:
      return <Disclosures />;
    default:
      return <NotFound />;
  }
};

/** Netrunner mode owns the whole viewport; every other route uses the shell. */
const Frame: React.FC = () => {
  const { path } = useRouter();

  useEffect(() => {
    const meta = getMeta(path);
    document.title = meta.title;
    document.querySelector('meta[property="og:type"]')?.setAttribute('content', meta.ogType || 'website');
    const schema = document.getElementById('page-schema');
    if (schema) schema.textContent = meta.schema ? JSON.stringify(meta.schema) : '{}';
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', meta.canonical);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', meta.canonical);
    document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]')
      .forEach(el => el.setAttribute('content', meta.title));
    document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]')
      .forEach(el => el.setAttribute('content', meta.description));
    const robots = document.querySelector('meta[name="robots"]');
    if (meta.index) robots?.remove();
    else if (!robots) {
      const tag = document.createElement('meta');
      tag.name = 'robots';
      tag.content = 'noindex, follow';
      document.head.appendChild(tag);
    }
  }, [path]);

  if (resolveView(path) === View.NETRUNNER) return <Suspense fallback={<main role="status">Loading Netrunner…</main>}><Netrunner /></Suspense>;
  return (
    <AppShell>
      <Suspense fallback={<p role="status">Loading article…</p>}><RouteView /></Suspense>
    </AppShell>
  );
};

/** `initialPath` is supplied during prerender; the client reads window.location. */
const App: React.FC<{ initialPath?: string }> = ({ initialPath }) => (
  <RouterProvider initialPath={initialPath}>
    <Frame />
  </RouterProvider>
);

export default App;
