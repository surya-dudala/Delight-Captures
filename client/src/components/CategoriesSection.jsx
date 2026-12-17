import { motion } from 'framer-motion';
import siteConfig from '../config/siteConfig';
import CategoryIcon from './CategoryIcon';

export default function CategoriesSection({ onSelectCategory }) {
  const { eyebrow, heading, subheading, items } = siteConfig.categoryShowcase;

  return (
    <section className="section categories-section" id="categories">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        >
          <span className="section-eyebrow">{eyebrow}</span>
          <h2 className="section-title">{heading}</h2>
          <p className="section-subtitle">{subheading}</p>
        </motion.div>

        <div className="categories-grid">
          {items.map((cat, index) => (
            <motion.div
              key={cat.id}
              className="category-card-wrap"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.42,
                delay: (index % 4) * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <button
                type="button"
                className="category-card-btn"
                onClick={() => onSelectCategory(cat)}
              >
                <span className="category-card-icon-box">
                  <CategoryIcon id={cat.id} />
                </span>

                <span className="category-card-name">{cat.name}</span>
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
