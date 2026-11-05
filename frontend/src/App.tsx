import { AnimatePresence } from 'framer-motion';
import { Suspense, lazy, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { HomePage } from './pages/HomePage';

// Code-split heavier routes (charts, compare) to keep the homepage fast.
const CountryPage = lazy(() =>
  import('./pages/CountryPage').then((m) => ({ default: m.CountryPage })),
);
const ComparePage = lazy(() =>
  import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })),
);
const RankingsPage = lazy(() =>
  import('./pages/RankingsPage').then((m) => ({ default: m.RankingsPage })),
);
const FavoritesPage = lazy(() =>
  import('./pages/FavoritesPage').then((m) => ({ default: m.FavoritesPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-8">
      <div className="skeleton h-64 rounded-3xl" />
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const [entered, setEntered] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <div className="app-bg" />
      <ScrollToTop />
      <Navbar entered={entered} setEntered={setEntered} />
      <div className="flex-1">
        <Suspense fallback={<RouteFallback />}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage entered={entered} setEntered={setEntered} />} />
              <Route path="/country/:code" element={<CountryPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/rankings" element={<RankingsPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </div>
      <Footer />
    </div>
  );
}
