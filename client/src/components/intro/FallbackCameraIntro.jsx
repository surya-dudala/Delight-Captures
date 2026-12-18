import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import siteConfig from '../../config/siteConfig';
import {
  playFilmUnrollSound,
  playFocusTickSound,
  playShutterClickSound,
  unlockIntroAudio,
} from '../../utils/introAudio';

const BLADE_COUNT = 8;

export default function FallbackCameraIntro({ onFinish }) {
  const photoUrls = useMemo(
    () => siteConfig.gallery.carouselTokens.slides.slice(0, 4).map((s) => s.src),
    []
  );

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const soundEnabledRef = useRef(true);
  const audioFiredRef = useRef({ focus: false, film: false, shutter: false });
  const finishedRef = useRef(false);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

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

  const triggerExit = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setIsExiting(true);
    window.setTimeout(() => {
      onFinish?.();
    }, 600);
  }, [onFinish]);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();

    const tick = (now) => {
      if (finishedRef.current) return;
      const t = (now - start) / 1000;
      setElapsed(t);

      if (t >= 2.05 && !audioFiredRef.current.focus) {
        audioFiredRef.current.focus = true;
        if (soundEnabledRef.current) playFocusTickSound();
      }
      if (t >= 3.0 && !audioFiredRef.current.film) {
        audioFiredRef.current.film = true;
        if (soundEnabledRef.current) playFilmUnrollSound();
      }
      if (t >= 4.82 && !audioFiredRef.current.shutter) {
        audioFiredRef.current.shutter = true;
        if (soundEnabledRef.current) playShutterClickSound();
      }

      if (t >= 5.8) {
        triggerExit();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [triggerExit]);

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

  // Timeline progress helpers
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const smooth = (a, b, x) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  const spotlight = smooth(0.05, 1.2, elapsed);
  const rotateY = -68 * (1 - smooth(0.85, 2.35, elapsed));
  const focusAngle = smooth(1.95, 2.75, elapsed) * 42 - smooth(2.75, 3.4, elapsed) * 18;
  const irisClose = Math.max(
    smooth(2.15, 2.85, elapsed) * (1 - smooth(2.85, 3.45, elapsed)),
    smooth(4.74, 4.84, elapsed) * (1 - smooth(4.86, 4.98, elapsed))
  );
  const bladeRotateDeg = irisClose * 42;

  const filmEnter = smooth(2.95, 3.35, elapsed);
  const filmExit = 1 - smooth(4.15, 4.48, elapsed);
  const filmVis = filmEnter * filmExit;
  const filmUnroll = smooth(3.0, 3.85, elapsed);

  const lensZoom = smooth(4.15, 4.92, elapsed);
  const cameraScale = 1 + lensZoom * 2.4;

  const flashAlpha =
    elapsed >= 4.8 && elapsed <= 5.3
      ? smooth(4.8, 4.9, elapsed) * (1 - smooth(4.92, 5.3, elapsed))
      : 0;
  const showBrand = elapsed >= 4.92;

  return (
    <motion.div
      className="intro-overlay"
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label={`${siteConfig.brandName} studio intro`}
    >
      {/* Studio Spotlight */}
      <div
        className="fb-studio-stage"
        style={{
          background: `radial-gradient(circle at 50% 42%, rgba(212, 166, 90, ${
            0.18 * spotlight
          }) 0%, rgba(26, 21, 17, ${0.85 * spotlight}) 36%, #060505 74%)`,
        }}
      >
        <div
          className="fb-camera-perspective"
          style={{
            opacity: spotlight,
            transform: `perspective(1100px) rotateY(${rotateY}deg) scale(${cameraScale})`,
          }}
        >
          {/* Sculpted SVG DSLR Camera (no brand logos) */}
          <svg
            viewBox="0 0 420 290"
            className="fb-camera-svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="fbBodyGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2c2b2f" />
                <stop offset="55%" stopColor="#18181b" />
                <stop offset="100%" stopColor="#0d0d0f" />
              </linearGradient>
              <linearGradient id="fbGripGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#121214" />
                <stop offset="60%" stopColor="#222226" />
                <stop offset="100%" stopColor="#111113" />
              </linearGradient>
              <linearGradient id="fbGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f5dfa8" />
                <stop offset="50%" stopColor="#c99b56" />
                <stop offset="100%" stopColor="#8d652f" />
              </linearGradient>
              <radialGradient id="fbLensGlass" cx="38%" cy="34%" r="65%">
                <stop offset="0%" stopColor="rgba(164, 212, 255, 0.28)" />
                <stop offset="48%" stopColor="rgba(16, 28, 44, 0.45)" />
                <stop offset="100%" stopColor="rgba(7, 10, 15, 0.85)" />
              </radialGradient>
              <clipPath id="fbLensClip">
                <circle cx="215" cy="164" r="64" />
              </clipPath>
            </defs>

            {/* Pentaprism hump */}
            <path
              d="M148 76 L168 38 L262 38 L282 76 Z"
              fill="url(#fbBodyGrad)"
              stroke="#3b3a40"
              strokeWidth="1.5"
            />
            <rect x="192" y="54" width="46" height="4" rx="2" fill="url(#fbGold)" />
            <rect x="193" y="31" width="44" height="7" rx="2" fill="#9ea3ad" />

            {/* Mode & command dials */}
            <rect x="292" y="56" width="38" height="20" rx="4" fill="#232327" stroke="#45454c" />
            <rect x="108" y="62" width="26" height="14" rx="3" fill="#232327" />
            {/* Shutter button */}
            <rect x="86" y="66" width="22" height="12" rx="4" fill="#aeb3bd" />
            <rect x="90" y="60" width="14" height="7" rx="3" fill="url(#fbGold)" />

            {/* Main Chassis */}
            <rect
              x="66"
              y="74"
              width="288"
              height="182"
              rx="22"
              fill="url(#fbBodyGrad)"
              stroke="#35343a"
              strokeWidth="2"
            />

            {/* Textured Grip */}
            <rect
              x="70"
              y="88"
              width="58"
              height="160"
              rx="18"
              fill="url(#fbGripGrad)"
              stroke="#2a292f"
              strokeWidth="1.5"
            />

            {/* Chrome Lens Mount */}
            <circle cx="215" cy="164" r="88" fill="#adb2bc" stroke="#5e626c" strokeWidth="2" />
            <circle cx="215" cy="164" r="82" fill="#1b1b1f" />

            {/* Rotating Focus Ring */}
            <g transform={`rotate(${focusAngle} 215 164)`}>
              <circle
                cx="215"
                cy="164"
                r="78"
                fill="none"
                stroke="#2c2d32"
                strokeWidth="10"
                strokeDasharray="6 5"
              />
              <circle cx="215" cy="164" r="72" fill="none" stroke="url(#fbGold)" strokeWidth="2.5" />
              <circle cx="215" cy="87" r="3" fill="#f5dfa8" />
            </g>

            {/* Dark Optical Barrel */}
            <circle cx="215" cy="164" r="65" fill="#09090c" stroke="#2c2d34" strokeWidth="3" />

            {/* 8 Articulated Aperture Blades */}
            <g clipPath="url(#fbLensClip)">
              {Array.from({ length: BLADE_COUNT }).map((_, i) => {
                const baseAngle = (i * 360) / BLADE_COUNT;
                return (
                  <g
                    key={i}
                    transform={`rotate(${baseAngle} 215 164)`}
                  >
                    <path
                      d="M279 164 A64 64 0 0 1 250 218 L234 202 A44 44 0 0 0 258 164 Z"
                      fill="#5a606e"
                      stroke="#2a2d35"
                      strokeWidth="1"
                      transform={`rotate(${bladeRotateDeg} 279 164)`}
                    />
                  </g>
                );
              })}
            </g>

            {/* Coated Optical Glass Highlight */}
            <circle cx="215" cy="164" r="64" fill="url(#fbLensGlass)" />
            <ellipse
              cx="192"
              cy="138"
              rx="18"
              ry="10"
              transform="rotate(-28 192 138)"
              fill="rgba(255, 255, 255, 0.24)"
            />
          </svg>
        </div>

        {/* Unrolling 35mm Film Strip with 4 Gallery Photos */}
        {filmVis > 0.01 && (
          <div
            className="fb-film-stage"
            style={{
              opacity: filmVis,
              transform: `translateY(${(1 - filmVis) * 26}px)`,
            }}
          >
            <div
              className="fb-film-canister"
              style={{ transform: `rotate(${elapsed * 220}deg)` }}
            />
            <div
              className="fb-film-strip"
              style={{
                clipPath: `inset(0 ${Math.round((1 - filmUnroll) * 100)}% 0 0)`,
              }}
            >
              {photoUrls.map((src, idx) => (
                <div className="fb-film-cell" key={src}>
                  <img src={src} alt={`Sample shoot ${idx + 1}`} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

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

      {/* Brand Logo Reveal */}
      <AnimatePresence>
        {showBrand && (
          <motion.div
            className="intro-brand-reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.img
              src={siteConfig.brandLogo}
              alt={siteConfig.brandName}
              className="intro-reveal-logo"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {flashAlpha > 0.005 && (
        <div
          className="intro-flash"
          style={{ opacity: flashAlpha }}
          aria-hidden="true"
        />
      )}
    </motion.div>
  );
}
