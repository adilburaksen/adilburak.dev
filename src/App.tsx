import React, { useEffect } from 'react';
import { RouterProvider, useRouter, resolveView, resolveWritingSlug } from './router';
import { getMeta } from './seo';
import { View } from './types';
import AppShell from './components/AppShell';
import Home from './components/Home';
import About from './components/About';
import Writing from './components/Writing';
import WritingArticle from './components/WritingArticle';
import Projects from './components/Projects';
import Disclosures from './components/Disclosures';
import NotFound from './components/NotFound';
import Netrunner from './netrunner/Netrunner';

const RouteView: React.FC = () => {
  const { path } = useRouter();
  switch (resolveView(path)) {
    case View.HOME:
      return <Home />;
    case View.ABOUT:
      return <About />;
    case View.WRITING:
      return <Writing />;
    case View.WRITING_ARTICLE: {
      const slug = resolveWritingSlug(path);
      return slug ? <WritingArticle slug={slug} /> : <NotFound />;
    }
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
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', meta.description);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', meta.canonical);
  }, [path]);

  if (resolveView(path) === View.NETRUNNER) return <Netrunner />;
  return (
    <AppShell>
      <RouteView />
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
