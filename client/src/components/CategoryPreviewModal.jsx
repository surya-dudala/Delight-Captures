import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import siteConfig from '../config/siteConfig';
import CategoryIcon from './CategoryIcon';
import {
  BUDGET_MAX,
  BUDGET_MIN,
  BUDGET_STEP,
  DEFAULT_MAX_BUDGET,
  DEFAULT_MIN_BUDGET,
  formatBudgetRange,
  formatRupeeLakhs,
} from '../utils/budgetFormat';

export default function CategoryPreviewModal({ category, onClose, onProceed }) {
  const limitConfig = siteConfig.categoryShowcase?.priceLimit || {};
  const limitMin = limitConfig.min ?? BUDGET_MIN;
  const limitMax = limitConfig.max ?? BUDGET_MAX;
  const limitStep = limitConfig.step ?? BUDGET_STEP;
  const initialMin = limitConfig.defaultMin ?? DEFAULT_MIN_BUDGET;
  const initialMax = limitConfig.defaultMax ?? DEFAULT_MAX_BUDGET;

  const [minBudget, setMinBudget] = useState(initialMin);
  const [maxBudget, setMaxBudget] = useState(initialMax);

  useEffect(() => {
    if (!category) return undefined;
    setMinBudget(initialMin);
    setMaxBudget(initialMax);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [category, initialMin, initialMax, onClose]);

  const handleMinChange = (event) => {
    const raw = Number(event.target.value);
    const clamped = Math.min(raw, maxBudget - limitStep);
    setMinBudget(Math.max(limitMin, clamped));
  };

  const handleMaxChange = (event) => {
    const raw = Number(event.target.value);
    const clamped = Math.max(raw, minBudget + limitStep);
    setMaxBudget(Math.min(limitMax, clamped));
  };

  const span = limitMax - limitMin || 1;
  const leftPercent = ((minBudget - limitMin) / span) * 100;
  const widthPercent = ((maxBudget - minBudget) / span) * 100;
  const budgetText = formatBudgetRange(minBudget, maxBudget);

  return (
    <AnimatePresence>
      {category && (
        <motion.div
          className="modal-backdrop cat-preview-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-preview-title"
        >
          <motion.div
            className="cat-preview-card"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cat-preview-header">
              <div className="cat-preview-identity">
                <span className="category-card-icon-box cat-preview-icon-box">
                  <CategoryIcon id={category.id} />
                </span>
                <div>
                  <span className="cat-preview-eyebrow">Category Preview</span>
                  <h3 id="cat-preview-title" className="cat-preview-title">
                    {category.name}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                className="cat-preview-close"
                onClick={onClose}
                aria-label="Close category preview"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {category.description && <p className="cat-preview-desc">{category.description}</p>}

            <div className="cat-budget-panel">
              <div className="cat-budget-head">
                <div>
                  <span className="cat-budget-label">Select Your Price Range</span>
                  <span className="cat-budget-limit">
                    Limit: {formatRupeeLakhs(limitMin)} to {formatRupeeLakhs(limitMax)}
                  </span>
                </div>
                <strong className="cat-budget-badge" data-testid="preview-budget-badge">
                  {budgetText}
                </strong>
              </div>

              <div className="dual-slider-wrap">
                <div className="dual-slider-track">
                  <div
                    className="dual-slider-fill"
                    style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                  />
                </div>

                <input
                  type="range"
                  min={limitMin}
                  max={limitMax}
                  step={limitStep}
                  value={minBudget}
                  onChange={handleMinChange}
                  aria-label="Minimum price range"
                  className={`dual-slider-input dual-slider-min ${
                    minBudget > limitMax * 0.8 ? 'is-priority' : ''
                  }`}
                />
                <input
                  type="range"
                  min={limitMin}
                  max={limitMax}
                  step={limitStep}
                  value={maxBudget}
                  onChange={handleMaxChange}
                  aria-label="Maximum price range"
                  className="dual-slider-input dual-slider-max"
                />
              </div>

              <div className="dual-slider-scale" aria-hidden="true">
                <span>₹0</span>
                <span>₹1L</span>
                <span>₹2L</span>
                <span>₹3L</span>
                <span>₹4L</span>
                <span>₹5L</span>
              </div>

              <div className="cat-budget-endpoints">
                <span>
                  Min: <strong>{formatRupeeLakhs(minBudget)}</strong>
                </span>
                <span>
                  Max: <strong>{formatRupeeLakhs(maxBudget)}</strong>
                </span>
              </div>
            </div>

            {category.notesHint && (
              <div className="cat-preview-note-tip">
                <span className="cat-preview-note-label">Booking Notes Guide:</span>{' '}
                <span>{category.notesHint}</span>
              </div>
            )}

            <div className="cat-preview-actions">
              <button type="button" className="btn-secondary cat-preview-cancel" onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className="form-submit cat-preview-continue"
                onClick={() => onProceed(category, minBudget, maxBudget)}
              >
                Continue to Booking &rarr;
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
