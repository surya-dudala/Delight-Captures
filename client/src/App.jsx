import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import siteConfig from './config/siteConfig';
import Hero from './components/Hero';
import Gallery from './components/Gallery';
import BookingForm from './components/BookingForm';
import Footer from './components/Footer';
import MediaModal from './components/MediaModal';
import AdminPage from './components/AdminPage';
import FallbackCameraIntro from './components/intro/FallbackCameraIntro';
import {
  hasPlayedIntroThisSession,
  isWebGLSupported,
  markIntroPlayedThisSession,
  prefersReducedMotion,
} from './utils/deviceCapabilities';

const CameraIntro = lazy(() => import('./components/intro/CameraIntro'));

function isAdminRoute() {
  return (
    window.location.pathname.replace(/\/+$/, '') === '/admin' ||
    window.location.hash === '#/admin'
  );
}

function shouldPlayIntroInitially() {
  if (isAdminRoute()) return false;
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
  const [isAdmin, setIsAdmin] = useState(isAdminRoute);
  const [showIntro, setShowIntro] = useState(shouldPlayIntroInitially);
  const [useFallbackIntro, setUseFallbackIntro] = useState(() => !isWebGLSupported());
  const [introRunId, setIntroRunId] = useState(0);

  useEffect(() => {
    const syncRoute = () => setIsAdmin(isAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      document.title = siteConfig.brandName;
    }
  }, [isAdmin]);

  const handleIntroFinish = useCallback(() => {
    markIntroPlayedThisSession();
    setShowIntro(false);
  }, []);

  const handleIntroError = useCallback(() => {
    // If WebGL fails at runtime on a user's GPU, fall back seamlessly instead of skipping
    setUseFallbackIntro(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setUseFallbackIntro(!isWebGLSupported());
    setIntroRunId((n) => n + 1);
    setShowIntro(true);
  }, []);

  const navigateTo = (path) => {
    window.history.pushState({}, '', path);
    const nextIsAdmin = isAdminRoute();
    setIsAdmin(nextIsAdmin);
    if (nextIsAdmin) {
      setShowIntro(false);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (isAdmin) {
    return <AdminPage onNavigateHome={() => navigateTo('/')} />;
  }

  return (
    <>
      {showIntro &&
        (useFallbackIntro ? (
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
        <Gallery onSelectItem={setSelectedMedia} />
        <BookingForm />
      </main>
      <Footer />
      <MediaModal item={selectedMedia} onClose={() => setSelectedMedia(null)} />
    </>
  );
}
