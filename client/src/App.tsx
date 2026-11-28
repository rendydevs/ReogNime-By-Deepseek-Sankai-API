import { lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { Layout } from './components/Layout';
import { LibraryDialogProvider } from './components/LibraryDialog';

const HomePage = lazy(() => import('./pages/HomePage').then(({ HomePage: Page }) => ({ default: Page })));
const CatalogPage = lazy(() => import('./pages/CatalogPage').then(({ CatalogPage: Page }) => ({ default: Page })));
const WatchSchedulePage = lazy(() => import('./pages/WatchSchedulePage').then(({ WatchSchedulePage: Page }) => ({ default: Page })));
const GenresPage = lazy(() => import('./pages/GenresPage').then(({ GenresPage: Page }) => ({ default: Page })));
const GenrePage = lazy(() => import('./pages/GenresPage').then(({ GenrePage: Page }) => ({ default: Page })));
const TopPage = lazy(() => import('./pages/TopPage').then(({ TopPage: Page }) => ({ default: Page })));
const AllAnimePage = lazy(() => import('./pages/AllAnimePage').then(({ AllAnimePage: Page }) => ({ default: Page })));
const SearchPage = lazy(() => import('./pages/SearchPage').then(({ SearchPage: Page }) => ({ default: Page })));
const WatchAnimePage = lazy(() => import('./pages/WatchAnimePage').then(({ WatchAnimePage: Page }) => ({ default: Page })));
const WatchEpisodePage = lazy(() => import('./pages/WatchEpisodePage').then(({ WatchEpisodePage: Page }) => ({ default: Page })));
const ArchivePage = lazy(() => import('./pages/ArchivePage').then(({ ArchivePage: Page }) => ({ default: Page })));
const DiscoverPage = lazy(() => import('./pages/DiscoverPage').then(({ DiscoverPage: Page }) => ({ default: Page })));
const EditionPage = lazy(() => import('./pages/EditionPage').then(({ EditionPage: Page }) => ({ default: Page })));
const MoodPage = lazy(() => import('./pages/MoodPage').then(({ MoodPage: Page }) => ({ default: Page })));
const AnimeDetailPage = lazy(() => import('./pages/AnimeDetailPage').then(({ AnimeDetailPage: Page }) => ({ default: Page })));
const LibraryPage = lazy(() => import('./pages/LibraryPage').then(({ LibraryPage: Page }) => ({ default: Page })));
const AdminPage = lazy(() => import('./pages/AdminPage').then(({ AdminPage: Page }) => ({ default: Page })));
const AboutPage = lazy(() => import('./pages/AboutPage').then(({ AboutPage: Page }) => ({ default: Page })));
const ApiPage = lazy(() => import('./pages/ApiPage').then(({ ApiPage: Page }) => ({ default: Page })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(({ NotFoundPage: Page }) => ({ default: Page })));

import { trackPageview } from './lib/analytics';
import { SeoManager } from './lib/seo';

function PageviewTracker() {
  const location = useLocation();
  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return;
    // Let the page update its document title before GA4 records the view.
    const timer = window.setTimeout(trackPageview, 0);
    return () => window.clearTimeout(timer);
  }, [location.pathname, location.search]);
  return null;
}

export function App() {
  return (
    <LibraryDialogProvider>
      <SeoManager />
      <PageviewTracker />
      <AppErrorBoundary>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="ongoing" element={<CatalogPage kind="ongoing" />} />
          <Route path="completed" element={<CatalogPage kind="completed" />} />
          <Route path="schedule" element={<WatchSchedulePage />} />
          <Route path="genres" element={<GenresPage />} />
          <Route path="genre/:slug" element={<GenrePage />} />
          <Route path="top" element={<TopPage />} />
          <Route path="all" element={<AllAnimePage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="watch" element={<Navigate to="/" replace />} />
          <Route path="watch/schedule" element={<Navigate to="/schedule" replace />} />
          <Route path="watch/anime/:slug" element={<WatchAnimePage />} />
          <Route path="watch/episode/:slug" element={<WatchEpisodePage />} />
          <Route path="archive" element={<ArchivePage />} />
          <Route path="discover" element={<DiscoverPage />} />
          <Route path="hari-ini" element={<EditionPage />} />
          <Route path="suasana" element={<Navigate to="/suasana/tenang" replace />} />
          <Route path="suasana/:mood" element={<MoodPage />} />
          <Route path="anime/:id" element={<AnimeDetailPage />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="tentang" element={<AboutPage />} />
          <Route path="developers" element={<ApiPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      </AppErrorBoundary>
    </LibraryDialogProvider>
  );
}
