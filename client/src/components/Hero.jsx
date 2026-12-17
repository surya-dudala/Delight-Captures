import { motion } from 'framer-motion';
import siteConfig from '../config/siteConfig';

export default function Hero({ introActive = false, onReplayIntro }) {
  const canShowReplay = !introActive && Boolean(onReplayIntro);
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="hero" id="top">
      <motion.div
        className="hero-bg"
        style={
          siteConfig.heroBackgroundVideo
            ? undefined
            : { backgroundImage: `url(${siteConfig.heroBackground})` }
        }
        initial={{ scale: 1 }}
        animate={{ scale: 1.12 }}
        transition={{
          duration: 22,
          repeat: Infinity,
          repeatType: 'reverse',
          ease: 'easeInOut',
        }}
        aria-hidden="true"
      >
        {siteConfig.heroBackgroundVideo && (
          <video
            className="hero-bg-video"
            src={siteConfig.heroBackgroundVideo}
            poster={siteConfig.heroBackground}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        )}
      </motion.div>
      <div className="hero-overlay" aria-hidden="true" />

      <motion.div
        className="hero-content"
        initial={false}
        animate={introActive ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="hero-title hero-logo-heading">
          <img
            src={siteConfig.brandLogo}
            alt={siteConfig.brandName}
            className="hero-brand-logo"
          />
        </h1>
        <p className="hero-tagline">{siteConfig.tagline}</p>

        <div className="hero-actions">
          <button
            type="button"
            className="hero-cta"
            onClick={() => scrollToSection('categories')}
          >
            {siteConfig.heroCtaText}
          </button>

          {canShowReplay && (
            <button
              type="button"
              className="hero-intro-replay-btn"
              onClick={onReplayIntro}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              <span>Watch 3D Intro</span>
            </button>
          )}
        </div>
      </motion.div>

      <motion.button
        type="button"
        className="hero-scroll-btn"
        onClick={() => scrollToSection('categories')}
        aria-label="Scroll to shoot categories"
        initial={false}
        animate={
          introActive
            ? { opacity: 0 }
            : { opacity: 1, y: [0, 8, 0] }
        }
        transition={{
          opacity: { duration: 0.65, delay: 0.15 },
          y: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </motion.button>
    </header>
  );
}
