/**
 * Motion Tokens for the Photo Carousel Gallery.
 * Swap `activePalette`, `copy`, `motion`, or the 4 `slides` images cleanly here.
 */

export const PALETTE_PRESETS = {
  editorialWarm: {
    surface: '#faf8f5',
    stageBg: '#161412',
    cardBg: '#f2ede6',
    ink: '#1f1c18',
    inkMuted: '#625b52',
    inkOnStage: '#ffffff',
    accent: '#9d7648',
    accentContrast: '#ffffff',
    accentSoft: 'rgba(157, 118, 72, 0.14)',
    border: '#e4ddd3',
    scrim:
      'linear-gradient(to top, rgba(16, 14, 12, 0.86) 0%, rgba(16, 14, 12, 0.34) 50%, rgba(16, 14, 12, 0.08) 100%)',
  },
  midnightGallery: {
    surface: '#121110',
    stageBg: '#090807',
    cardBg: '#1d1b18',
    ink: '#f6f2eb',
    inkMuted: '#b7aea2',
    inkOnStage: '#ffffff',
    accent: '#c99b63',
    accentContrast: '#121110',
    accentSoft: 'rgba(201, 155, 99, 0.18)',
    border: '#2d2925',
    scrim:
      'linear-gradient(to top, rgba(8, 7, 6, 0.9) 0%, rgba(8, 7, 6, 0.36) 52%, rgba(8, 7, 6, 0.08) 100%)',
  },
  sageStudio: {
    surface: '#f4f6f2',
    stageBg: '#19211d',
    cardBg: '#e7ece4',
    ink: '#1a231e',
    inkMuted: '#57655d',
    inkOnStage: '#ffffff',
    accent: '#4a6b57',
    accentContrast: '#ffffff',
    accentSoft: 'rgba(74, 107, 87, 0.14)',
    border: '#d3dcd0',
    scrim:
      'linear-gradient(to top, rgba(16, 23, 19, 0.86) 0%, rgba(16, 23, 19, 0.32) 50%, rgba(16, 23, 19, 0.06) 100%)',
  },
};

export const carouselMotionTokens = {
  palette: PALETTE_PRESETS.editorialWarm,

  copy: {
    eyebrow: 'Photo Gallery',
    heading: 'Stories Told in Light',
    subheading:
      'Glide your mouse across the gallery or photo bar to slide and enlarge each frame—click any photo to view full screen.',
    prevAriaLabel: 'Previous photo',
    nextAriaLabel: 'Next photo',
    expandLabel: 'View Full Photo',
    autoplayPlayingLabel: 'Auto-play On',
    autoplayPausedLabel: 'Paused',
    reelsHeading: 'Motion Films',
    reelsSubheading: 'Click any film reel to open and play in full screen.',
  },

  motion: {
    spring: {
      type: 'spring',
      stiffness: 270,
      damping: 30,
      mass: 0.9,
    },
    fadeEase: [0.22, 1, 0.36, 1],
    slideOffsetX: 90,
    exitScale: 0.94,
    hoverZoomScale: 1.09,
    thumbHoverScale: 1.09,
    dragSwipeThreshold: 55,
    autoplayIntervalMs: 4500,
  },

  /**
   * 4 swappable images — replace the `/media/shoot-*.jpg` files or update paths & copy here.
   */
  slides: [
    {
      id: 'shoot-1',
      type: 'image',
      src: '/media/shoot-1.jpg',
      category: 'Wedding',
      title: 'Golden Courtyard Walk',
      caption: 'Sunlit vows and warm film grain along historic stone arches.',
    },
    {
      id: 'shoot-2',
      type: 'image',
      src: '/media/shoot-2.jpg',
      category: 'Portrait',
      title: 'Soft Window Light',
      caption: 'Minimalist studio framing sculpted with natural directional light.',
    },
    {
      id: 'shoot-3',
      type: 'image',
      src: '/media/shoot-3.jpg',
      category: 'Engagement',
      title: 'Coastal Twilight',
      caption: 'Unscripted laughter beside calm ocean mist at golden dusk.',
    },
    {
      id: 'shoot-4',
      type: 'image',
      src: '/media/shoot-4.jpg',
      category: 'Special Occasion',
      title: 'Evening Under String Lights',
      caption: 'Candlelit garden celebration framed in warm ambient bokeh.',
    },
  ],
};

/**
 * Converts a palette token object into scoped CSS custom properties.
 */
export function toPaletteCssVars(palette = carouselMotionTokens.palette) {
  return {
    '--carousel-surface': palette.surface,
    '--carousel-stage-bg': palette.stageBg,
    '--carousel-card-bg': palette.cardBg,
    '--carousel-ink': palette.ink,
    '--carousel-ink-muted': palette.inkMuted,
    '--carousel-ink-stage': palette.inkOnStage,
    '--carousel-accent': palette.accent,
    '--carousel-accent-contrast': palette.accentContrast,
    '--carousel-accent-soft': palette.accentSoft,
    '--carousel-border': palette.border,
    '--carousel-scrim': palette.scrim,
  };
}
