import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import siteConfig from '../../config/siteConfig';
import { unlockIntroAudio } from '../../utils/introAudio';

export default function IntroGate({ onEnter }) {
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handleEnter = () => {
    if (entering) return;
    setEntering(true);
    // Kick off unlock synchronously inside the click gesture without blocking UI transition
    unlockIntroAudio().catch(() => {});
    onEnter?.();
  };

  return (
    <motion.div
      className="intro-overlay intro-gate"
      initial={{ opacity: 1 }}
      animate={{ opacity: entering ? 0 : 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label={`Enter ${siteConfig.brandName}`}
    >
      <motion.div
        className="intro-gate-inner"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <img
          src={siteConfig.brandLogo}
          alt={siteConfig.brandName}
          className="intro-gate-logo"
        />
        {siteConfig.tagline && (
          <p className="intro-gate-tagline">{siteConfig.tagline}</p>
        )}
        <button
          type="button"
          className="intro-enter-btn"
          onClick={handleEnter}
          disabled={entering}
        >
          <span>Enter Studio</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </motion.div>
    </motion.div>
  );
}
