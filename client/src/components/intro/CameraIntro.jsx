import { Component, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import siteConfig from '../../config/siteConfig';
import StudioCameraScene from './StudioCameraScene';
import { unlockIntroAudio } from '../../utils/introAudio';
import { isSlowOrConstrainedDevice } from '../../utils/deviceCapabilities';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('3D intro error:', error);
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function LoadingWatcher({ onReady }) {
  const { active, progress } = useProgress();

  useEffect(() => {
    if (!active || progress >= 100) {
      onReady();
    }
  }, [active, progress, onReady]);

  return null;
}

export default function CameraIntro({ onFinish, onError }) {
  const isLiteMode = useMemo(() => isSlowOrConstrainedDevice(), []);
  const photoUrls = useMemo(
    () => siteConfig.gallery.carouselTokens.slides.slice(0, 4).map((s) => s.src),
    []
  );

  const [isReady, setIsReady] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [phase, setPhase] = useState('reveal');
  const [flashOpacity, setFlashOpacity] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const { progress } = useProgress();

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    if (!soundEnabled) return undefined;
    let active = true;

    const tryUnlock = async () => {
      const ok = await unlockIntroAudio();
      if (active && ok) {
        setAudioUnlocked(true);
      }
    };

    tryUnlock();

    const unlockOnGesture = () => {
      tryUnlock();
    };

    window.addEventListener('pointerdown', unlockOnGesture, { once: true, passive: true });
    window.addEventListener('keydown', unlockOnGesture, { once: true });
    return () => {
      active = false;
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
  }, [soundEnabled]);

  const finishIntro = useCallback(() => {
    if (isExiting) return;
    setIsExiting(true);
    window.setTimeout(() => {
      onFinish?.();
    }, 650);
  }, [isExiting, onFinish]);

  const handleToggleSound = async () => {
    if (!soundEnabled || !audioUnlocked) {
      const ok = await unlockIntroAudio();
      setAudioUnlocked(ok);
      setSoundEnabled(true);
    } else {
      setSoundEnabled(false);
    }
  };

  const soundActive = soundEnabled && audioUnlocked;

  const showGoldBrand = phase === 'brand';

  return (
    <motion.div
      className={`intro-overlay ${isExiting ? 'is-exiting' : ''}`}
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label={`${siteConfig.brandName} cinematic intro`}
    >
      {/* 3D WebGL Studio Canvas */}
      <WebGLErrorBoundary onError={onError || finishIntro}>
        <Canvas
          className="intro-canvas"
          shadows={!isLiteMode}
          dpr={isLiteMode ? [1, 1.25] : [1, 2]}
          camera={{ position: [0.18, 0.18, 5.35], fov: 36, near: 0.1, far: 30 }}
          gl={{
            antialias: !isLiteMode,
            powerPreference: isLiteMode ? 'low-power' : 'high-performance',
            toneMappingExposure: 1.08,
          }}
        >
          <Suspense fallback={null}>
            <LoadingWatcher onReady={() => setIsReady(true)} />
            <StudioCameraScene
              photoUrls={photoUrls}
              isLiteMode={isLiteMode}
              soundEnabled={soundEnabled}
              isReady={isReady}
              onPhaseChange={setPhase}
              onFlashUpdate={setFlashOpacity}
              onComplete={finishIntro}
            />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>

      {/* Simple Loading Screen while 3D files load */}
      <AnimatePresence>
        {!isReady && (
          <motion.div
            className="intro-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="intro-loader-inner">
              <img
                src={siteConfig.brandLogo}
                alt={siteConfig.brandName}
                className="intro-loader-logo"
              />
              <div className="intro-loader-track">
                <div
                  className="intro-loader-fill"
                  style={{ width: `${Math.max(12, Math.round(progress))}%` }}
                />
              </div>
              <span className="intro-loader-text">
                Loading Studio {Math.round(progress)}%
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Control: Sound On by default (symbol only) */}
      <div className="intro-controls">
        <button
          type="button"
          className="intro-control-btn intro-sound-btn"
          onClick={handleToggleSound}
          aria-pressed={soundActive}
          aria-label={soundActive ? 'Mute intro sound' : 'Turn on intro sound'}
          title={soundActive ? 'Mute sound' : 'Click to enable sound'}
        >
          {soundActive ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M23 9l-6 6M17 9l6 6" />
            </svg>
          )}
        </button>
      </div>

      {/* Brand Logo Reveal over settling dark velvet after shutter flash */}
      <AnimatePresence>
        {showGoldBrand && (
          <motion.div
            className="intro-brand-reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <motion.img
              src={siteConfig.brandLogo}
              alt={siteConfig.brandName}
              className="intro-reveal-logo"
              initial={{ opacity: 0, scale: 0.92, filter: 'blur(4px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera Shutter White Flash */}
      {flashOpacity > 0.005 && (
        <div
          className="intro-flash"
          style={{ opacity: flashOpacity }}
          aria-hidden="true"
        />
      )}
    </motion.div>
  );
}
