import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import siteConfig from './config/siteConfig';
import Hero from './components/Hero';
import CategoriesSection from './components/CategoriesSection';
import CategoryPreviewModal from './components/CategoryPreviewModal';
import Gallery from './components/Gallery';
import BookingPage from './components/BookingPage';
import Footer from './components/Footer';
import MediaModal from './components/MediaModal';
import AdminPage from './components/AdminPage';
import FallbackCameraIntro from './components/intro/FallbackCameraIntro';
import IntroGate from './components/intro/IntroGate';
import {
  hasPlayedIntroThisSession,
  isWebGLSupported,
  markIntroPlayedThisSession,
  prefersReducedMotion,
} from './utils/deviceCapabilities';
import { parseBudgetPair } from './utils/budgetFormat';
import { unlockIntroAudio } from './utils/introAudio';

const CameraIntro = lazy(() => import('./components/intro/CameraIntro'));

function getRouteInfo() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash;

  if (path === '/admin' || hash === '#/admin') {
    return { page: 'admin', category: '', minBudget: null, maxBudget: null };
  }

  if (path === '/book' || hash.startsWith('#/book')) {
    const searchParams = new URLSearchParams(window.location.search);
    const category = searchParams.get('category') || '';
    const { min, max } = parseBudgetPair(
      searchParams.get('minBudget'),
      searchParams.get('maxBudget')
    );
    return { page: 'book', category, minBudget: min, maxBudget: max };
  }

  return { page: 'home', category: '', minBudget: null, maxBudget: null };
}

function shouldPlayIntroInitially() {
  const { page } = getRouteInfo();
  if (page !== 'home') return false;
  const forceIntro = new URLSearchParams(window.location.search).get('intro') === '1';
  if (forceIntro) return true;
  if (prefersReducedMotion()) return false;
  if (hasPlayedIntroThisSession()) return false;
  return true;
}

function IntroChunkFallback() {
  return (
    <div className="intro-overlay" aria-busy="true">
      <div className="intro-loader">
        <div className="intro-loader-inner">
          <img
            src={siteConfig.brandLogo}
            alt={siteConfig.brandName}
            className="intro-loader-logo"
          />
          <span className="intro-loader-text">Preparing Studio...</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [previewCategory, setPreviewCategory] = useState(null);
  const [route, setRoute] = useState(getRouteInfo);
  const [showIntro, setShowIntro] = useState(shouldPlayIntroInitially);
  const [introEntered, setIntroEntered] = useState(false);
  const [useFallbackIntro, setUseFallbackIntro] = useState(() => !isWebGLSupported());
  const [introRunId, setIntroRunId] = useState(0);

  useEffect(() => {
    const syncRoute = () => setRoute(getRouteInfo());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (route.page === 'book') {
      document.title = route.category
        ? `${route.category} Booking · ${siteConfig.brandName}`
        : `Book Session · ${siteConfig.brandName}`;
    } else if (route.page === 'home') {
      document.title = siteConfig.brandName;
    }
  }, [route]);

  const handleIntroFinish = useCallback(() => {
    markIntroPlayedThisSession();
    setShowIntro(false);
  }, []);

  const handleIntroError = useCallback(() => {
    setUseFallbackIntro(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    unlockIntroAudio().catch(() => {});
    setUseFallbackIntro(!isWebGLSupported());
    setIntroRunId((n) => n + 1);
    setIntroEntered(true);
    setShowIntro(true);
  }, []);

  const navigateTo = useCallback((url, scrollTargetId = null) => {
    window.history.pushState({}, '', url);
    const next = getRouteInfo();
    setRoute(next);
    setPreviewCategory(null);
    if (next.page !== 'home') {
      setShowIntro(false);
    }
    if (scrollTargetId) {
      window.setTimeout(() => {
        document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleSelectCategory = useCallback((categoryItem) => {
    setPreviewCategory(categoryItem);
  }, []);

  const handleProceedFromPreview = useCallback(
    (categoryItem, minBudget, maxBudget) => {
      const params = new URLSearchParams({
        category: categoryItem.name,
        minBudget: String(minBudget),
        maxBudget: String(maxBudget),
      });
      navigateTo(`/book?${params.toString()}`);
    },
    [navigateTo]
  );

  if (route.page === 'admin') {
    return <AdminPage onNavigateHome={() => navigateTo('/')} />;
  }

  if (route.page === 'book') {
    return (
      <BookingPage
        selectedCategory={route.category}
        minBudget={route.minBudget}
        maxBudget={route.maxBudget}
        onBackHome={() => navigateTo('/#categories', 'categories')}
      />
    );
  }

  return (
    <>
      {showIntro &&
        (!introEntered ? (
          <IntroGate onEnter={() => setIntroEntered(true)} />
        ) : useFallbackIntro ? (
          <FallbackCameraIntro key={`fb-${introRunId}`} onFinish={handleIntroFinish} />
        ) : (
          <Suspense fallback={<IntroChunkFallback />}>
            <CameraIntro
              key={introRunId}
              onFinish={handleIntroFinish}
              onError={handleIntroError}
            />
          </Suspense>
        ))}
      <Hero introActive={showIntro} onReplayIntro={handleReplayIntro} />
      <main>
        <CategoriesSection onSelectCategory={handleSelectCategory} />
        <Gallery onSelectItem={setSelectedMedia} />
      </main>
      <Footer />
      <CategoryPreviewModal
        category={previewCategory}
        onClose={() => setPreviewCategory(null)}
        onProceed={handleProceedFromPreview}
      />
      <MediaModal item={selectedMedia} onClose={() => setSelectedMedia(null)} />
    </>
  );
}
