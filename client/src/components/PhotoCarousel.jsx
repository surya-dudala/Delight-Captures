import { useEffect, useReducer, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CAROUSEL_EVENTS,
  CAROUSEL_STATES,
  carouselReducer,
  createInitialCarouselState,
  getWrappedIndex,
} from '../machines/carouselMachine';

export default function PhotoCarousel({ tokens, onSelectPhoto }) {
  const slides = tokens.slides;
  const { copy, motion: motionTokens } = tokens;

  const [state, dispatch] = useReducer(
    carouselReducer,
    slides.length,
    (count) => createInitialCarouselState(count, 0)
  );
  const [isStageHovered, setIsStageHovered] = useState(false);
  const [hoveredThumbIdx, setHoveredThumbIdx] = useState(null);
  const [mouseProgress, setMouseProgress] = useState(null);

  const activeSlide = slides[state.index];
  const prevSlide = slides[getWrappedIndex(state.index - 1, slides.length)];
  const nextSlide = slides[getWrappedIndex(state.index + 1, slides.length)];

  useEffect(() => {
    if (!state.isAutoplay || state.isHoverPaused || slides.length <= 1) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      dispatch({ type: CAROUSEL_EVENTS.NEXT });
    }, motionTokens.autoplayIntervalMs);

    return () => window.clearInterval(timer);
  }, [state.isAutoplay, state.isHoverPaused, slides.length, motionTokens.autoplayIntervalMs]);

  useEffect(() => {
    if (state.status !== CAROUSEL_STATES.TRANSITIONING) return undefined;
    const safety = window.setTimeout(() => {
      dispatch({ type: CAROUSEL_EVENTS.SETTLE });
    }, 550);
    return () => window.clearTimeout(safety);
  }, [state.status, state.index]);

  const handleMouseSlideAcross = (event) => {
    if (slides.length <= 1) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawRatio = (event.clientX - rect.left) / rect.width;
    const ratio = Math.max(0, Math.min(0.9999, rawRatio));
    setMouseProgress(ratio * 100);
    const targetIndex = Math.floor(ratio * slides.length);
    if (targetIndex !== state.index) {
      dispatch({ type: CAROUSEL_EVENTS.GOTO, index: targetIndex });
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      dispatch({ type: CAROUSEL_EVENTS.NEXT });
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      dispatch({ type: CAROUSEL_EVENTS.PREV });
    }
  };

  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? motionTokens.slideOffsetX : -motionTokens.slideOffsetX,
      opacity: 0,
      scale: motionTokens.exitScale,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir) => ({
      x: dir > 0 ? -motionTokens.slideOffsetX : motionTokens.slideOffsetX,
      opacity: 0,
      scale: motionTokens.exitScale,
    }),
  };

  const activeBarProgress =
    mouseProgress !== null
      ? mouseProgress
      : ((state.index + 0.5) / Math.max(1, slides.length)) * 100;

  return (
    <div
      className="carousel-motion-piece"
      onMouseEnter={() => dispatch({ type: CAROUSEL_EVENTS.PAUSE })}
      onMouseLeave={() => {
        dispatch({ type: CAROUSEL_EVENTS.RESUME });
        setIsStageHovered(false);
        setHoveredThumbIdx(null);
        setMouseProgress(null);
      }}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label={copy.heading}
    >
      <div className="carousel-stage-shell">
        {/* Left Peek Preview Card */}
        <motion.button
          type="button"
          className="carousel-peek carousel-peek-left"
          onMouseEnter={() => dispatch({ type: CAROUSEL_EVENTS.PREV })}
          onClick={() => dispatch({ type: CAROUSEL_EVENTS.PREV })}
          whileHover={{ scale: 1.05 }}
          aria-label={`${copy.prevAriaLabel}: ${prevSlide.title}`}
        >
          <img src={prevSlide.src} alt="" aria-hidden="true" />
        </motion.button>

        {/* Main Animated Center Frame (no arrows, mouse-move sliding + hover zoom) */}
        <motion.div
          className={`carousel-main-frame ${isStageHovered ? 'is-enlarged' : ''}`}
          animate={{ scale: isStageHovered ? 1.02 : 1 }}
          transition={{ duration: 0.35, ease: motionTokens.fadeEase }}
          onMouseEnter={() => setIsStageHovered(true)}
          onMouseLeave={() => setIsStageHovered(false)}
          onMouseMove={handleMouseSlideAcross}
        >
          <AnimatePresence initial={false} custom={state.direction} mode="popLayout">
            <motion.div
              key={activeSlide.id}
              custom={state.direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={motionTokens.spring}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_event, info) => {
                if (info.offset.x < -motionTokens.dragSwipeThreshold) {
                  dispatch({ type: CAROUSEL_EVENTS.NEXT });
                } else if (info.offset.x > motionTokens.dragSwipeThreshold) {
                  dispatch({ type: CAROUSEL_EVENTS.PREV });
                }
              }}
              onAnimationComplete={() => dispatch({ type: CAROUSEL_EVENTS.SETTLE })}
              className="carousel-active-slide"
            >
              <button
                type="button"
                className="carousel-slide-trigger"
                onClick={() => onSelectPhoto(activeSlide)}
                aria-label={`${copy.expandLabel}: ${activeSlide.title}`}
              >
                <motion.img
                  src={activeSlide.src}
                  alt={activeSlide.title}
                  className="carousel-active-image"
                  animate={{
                    scale: isStageHovered ? motionTokens.hoverZoomScale : 1,
                  }}
                  transition={{ duration: 0.45, ease: motionTokens.fadeEase }}
                />

                <span className="carousel-expand-chip">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                  </svg>
                  <span>{copy.expandLabel}</span>
                </span>

                <div className="carousel-slide-scrim">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: motionTokens.fadeEase }}
                  >
                    <span className="carousel-slide-category">{activeSlide.category}</span>
                    <h3 className="carousel-slide-title">{activeSlide.title}</h3>
                    <p className="carousel-slide-caption">{activeSlide.caption}</p>
                  </motion.div>
                </div>
              </button>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Right Peek Preview Card */}
        <motion.button
          type="button"
          className="carousel-peek carousel-peek-right"
          onMouseEnter={() => dispatch({ type: CAROUSEL_EVENTS.NEXT })}
          onClick={() => dispatch({ type: CAROUSEL_EVENTS.NEXT })}
          whileHover={{ scale: 1.05 }}
          aria-label={`${copy.nextAriaLabel}: ${nextSlide.title}`}
        >
          <img src={nextSlide.src} alt="" aria-hidden="true" />
        </motion.button>
      </div>

      {/* Interactive Mouse Slide Track Bar */}
      <div
        className="carousel-mouse-bar"
        onMouseMove={handleMouseSlideAcross}
        aria-hidden="true"
      >
        <motion.div
          className="carousel-mouse-bar-fill"
          animate={{ width: `${activeBarProgress}%` }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        />
      </div>

      {/* State Bar: Counter, Dots, Auto-play */}
      <div className="carousel-controls">
        <div className="carousel-counter">
          <span className="carousel-counter-current">
            {String(state.index + 1).padStart(2, '0')}
          </span>
          <span className="carousel-counter-sep">/</span>
          <span>{String(slides.length).padStart(2, '0')}</span>
        </div>

        <div className="carousel-dots" role="tablist" aria-label="Choose slide">
          {slides.map((slide, idx) => {
            const isActive = idx === state.index;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide ${idx + 1}: ${slide.title}`}
                onMouseEnter={() => dispatch({ type: CAROUSEL_EVENTS.GOTO, index: idx })}
                onClick={() => dispatch({ type: CAROUSEL_EVENTS.GOTO, index: idx })}
                className={`carousel-dot ${isActive ? 'is-active' : ''}`}
              >
                {isActive && (
                  <motion.span
                    layoutId="carouselActiveDot"
                    className="carousel-dot-fill"
                    transition={motionTokens.spring}
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="carousel-autoplay-btn"
          onClick={() => dispatch({ type: CAROUSEL_EVENTS.TOGGLE_AUTOPLAY })}
          aria-pressed={state.isAutoplay}
        >
          <span className={`autoplay-dot ${state.isAutoplay ? 'is-live' : ''}`} />
          <span>{state.isAutoplay ? copy.autoplayPlayingLabel : copy.autoplayPausedLabel}</span>
        </button>
      </div>

      {/* 4 Swappable Image Mouse Bar (hover enlarges photo & slides to it) */}
      <div className="carousel-thumbs" onMouseMove={handleMouseSlideAcross}>
        {slides.map((slide, idx) => {
          const isActive = idx === state.index;
          const isHovered = hoveredThumbIdx === idx;
          return (
            <motion.button
              key={slide.id}
              type="button"
              onMouseEnter={() => {
                setHoveredThumbIdx(idx);
                dispatch({ type: CAROUSEL_EVENTS.GOTO, index: idx });
              }}
              onMouseLeave={() => setHoveredThumbIdx(null)}
              onClick={() => onSelectPhoto(slide)}
              animate={{
                scale: isHovered ? motionTokens.thumbHoverScale || 1.09 : isActive ? 1.03 : 1,
                y: isHovered ? -6 : 0,
              }}
              transition={motionTokens.spring}
              className={`carousel-thumb ${isActive ? 'is-active' : ''} ${
                isHovered ? 'is-hovered' : ''
              }`}
              aria-label={`Preview and open ${slide.title}`}
            >
              {isActive && (
                <motion.span
                  layoutId="carouselThumbRing"
                  className="carousel-thumb-ring"
                  transition={motionTokens.spring}
                />
              )}
              <div className="carousel-thumb-media">
                <img src={slide.src} alt={slide.title} loading="lazy" />
              </div>
              <div className="carousel-thumb-meta">
                <span className="carousel-thumb-cat">{slide.category}</span>
                <span className="carousel-thumb-title">{slide.title}</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
