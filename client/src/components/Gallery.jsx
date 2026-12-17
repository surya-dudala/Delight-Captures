import { motion } from 'framer-motion';
import siteConfig from '../config/siteConfig';
import { toPaletteCssVars } from '../config/motionTokens';
import PhotoCarousel from './PhotoCarousel';

export default function Gallery({ onSelectItem }) {
  const { carouselTokens, videos, moreOnInstagram } = siteConfig.gallery;
  const { copy, palette } = carouselTokens;
  const paletteVars = toPaletteCssVars(palette);

  return (
    <section className="section gallery-section" id="gallery" style={paletteVars}>
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        >
          <span className="section-eyebrow gallery-eyebrow">{copy.eyebrow}</span>
          <h2 className="section-title gallery-heading">{copy.heading}</h2>
          <p className="section-subtitle gallery-subheading">{copy.subheading}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <PhotoCarousel tokens={carouselTokens} onSelectPhoto={onSelectItem} />
        </motion.div>

        {videos?.length > 0 && (
          <div className="reels-block">
            <motion.div
              className="reels-header"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            >
              <h3 className="reels-title">{copy.reelsHeading}</h3>
              <p className="reels-subtitle">{copy.reelsSubheading}</p>
            </motion.div>

            <div className="reels-grid">
              {videos.map((item, index) => (
                <motion.button
                  key={item.id}
                  type="button"
                  className="gallery-card"
                  onClick={() => onSelectItem(item)}
                  aria-label={`Open video: ${item.title}`}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <video
                    className="gallery-media"
                    src={item.src}
                    muted
                    playsInline
                    preload="metadata"
                  />
                  <span className="video-badge" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5.5v13l11-6.5-11-6.5z" />
                    </svg>
                  </span>
                  <div className="gallery-card-overlay">
                    <span className="gallery-category">{item.category}</span>
                    <h4 className="gallery-item-title">{item.title}</h4>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {moreOnInstagram?.url && (
          <motion.div
            className="gallery-more-cta"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
          >
            <a
              href={moreOnInstagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="gallery-instagram-btn"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
              <span>{moreOnInstagram.buttonLabel}</span>
              <span aria-hidden="true">&#8599;</span>
            </a>
          </motion.div>
        )}
      </div>
    </section>
  );
}
