import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import siteConfig from '../config/siteConfig';
import CategoryIcon from './CategoryIcon';
import LocationMapPicker from './LocationMapPicker';
import { formatBudgetRange, parseBudgetPair } from '../utils/budgetFormat';

function getLocalToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const CATEGORIES = siteConfig.bookingCategories || [
  'Wedding',
  'Baby Shoot & Kids',
  'Pre-Wedding',
  'Events & Celebrations',
  'Corporate & Business',
  'Cinematography & Video',
  'Interior Shoot',
  'Personal Photography',
  'Car & Automotive',
  'Festival & Cultural',
  'Real Estate & Architecture',
  'Drone & Aerial',
  'Pets & Animals',
  'Engagement',
  'Maternity & New Family',
  'Couple Things',
  'Food & Restaurant',
  'Fashion & Beauty',
  'Social Media Content',
];

const INITIAL_FORM = {
  name: '',
  phone: '',
  category: '',
  notes: '',
  address: '',
  bookingDate: '',
};

export default function BookingForm({
  initialCategory = '',
  initialMinBudget = null,
  initialMaxBudget = null,
  onChangeCategory,
}) {
  const initialBudgetPair = parseBudgetPair(initialMinBudget, initialMaxBudget);
  const selectedBudgetLabel = formatBudgetRange(initialBudgetPair.min, initialBudgetPair.max);
  const hasLockedCategory = Boolean(initialCategory);

  const [formData, setFormData] = useState(() => ({
    ...INITIAL_FORM,
    category: initialCategory || '',
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const selectedCategoryItem =
    siteConfig.categoryShowcase?.items?.find((item) => item.name === formData.category) || null;

  useEffect(() => {
    if (initialCategory) {
      setFormData((prev) => ({ ...prev, category: initialCategory }));
      setFieldErrors((prev) => {
        const updated = { ...prev };
        delete updated.category;
        return updated;
      });
    }
  }, [initialCategory]);

  const today = getLocalToday();

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValue = name === 'phone' ? value.replace(/\D/g, '').slice(0, 10) : value;

    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    setServerError('');

    setFieldErrors((prev) => {
      const updated = { ...prev };
      delete updated[name];
      return updated;
    });
  };

  const handleMapAddressSelect = useCallback((resolvedAddress) => {
    setFormData((prev) => ({ ...prev, address: resolvedAddress }));
    setServerError('');
    setFieldErrors((prev) => {
      const updated = { ...prev };
      delete updated.address;
      return updated;
    });
  }, []);

  const validate = () => {
    const errors = {};
    const name = formData.name.trim();
    const phone = formData.phone.trim();
    const category = formData.category.trim();
    const address = formData.address.trim();
    const bookingDate = formData.bookingDate.trim();

    if (!name) {
      errors.name = 'Please enter your name.';
    }
    if (!phone) {
      errors.phone = 'Please enter your phone number.';
    } else if (!/^\d{10}$/.test(phone)) {
      errors.phone = 'Phone number must be exactly 10 digits.';
    }
    if (!category) {
      errors.category = 'Please select a category.';
    }
    if (!address) {
      errors.address = 'Please enter the shoot location or address.';
    }
    if (!bookingDate) {
      errors.bookingDate = 'Please select a booking date.';
    } else if (bookingDate < today) {
      errors.bookingDate = 'Please select today or a future date.';
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          category: formData.category.trim(),
          budgetRange: selectedBudgetLabel,
          notes: formData.notes.trim(),
          address: formData.address.trim(),
          bookingDate: formData.bookingDate.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setServerError(data.message || 'Unable to complete booking. Please try again.');
        return;
      }

      setConfirmedBooking(data.booking);
      setFormData({
        ...INITIAL_FORM,
        category: initialCategory || '',
      });
      setFieldErrors({});
    } catch {
      setServerError('Unable to reach the booking server. Please ensure the backend is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="section booking-section" id="booking">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        >
          <span className="section-eyebrow">Reservations</span>
          <h2 className="section-title">Book Your Session</h2>
          <p className="section-subtitle">
            Reserve your preferred date directly. Fill in your details below and we will contact you
            to confirm your session.
          </p>
        </motion.div>

        <motion.div
          className="booking-card"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        >
          {confirmedBooking ? (
            <div className="booking-success" role="status">
              <div className="success-icon" aria-hidden="true">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <h3>Booking Confirmed</h3>
              <p>
                Thank you, {confirmedBooking.name}! Your date is reserved. We will call you shortly
                to finalize shoot details.
              </p>

              <div className="booking-summary">
                <div className="booking-summary-row">
                  <span>Category</span>
                  <span>{confirmedBooking.category}</span>
                </div>
                {confirmedBooking.budgetRange && (
                  <div className="booking-summary-row">
                    <span>Price Range</span>
                    <span>{confirmedBooking.budgetRange}</span>
                  </div>
                )}
                <div className="booking-summary-row">
                  <span>Date</span>
                  <span>{formatDisplayDate(confirmedBooking.bookingDate)}</span>
                </div>
                <div className="booking-summary-row">
                  <span>Phone</span>
                  <span>{confirmedBooking.phone}</span>
                </div>
                <div className="booking-summary-row">
                  <span>Address</span>
                  <span>{confirmedBooking.address}</span>
                </div>
                {confirmedBooking.notes && (
                  <div className="booking-summary-row">
                    <span>Notes</span>
                    <span>{confirmedBooking.notes}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmedBooking(null)}
              >
                Book Another Date
              </button>
            </div>
          ) : (
            <form className="booking-form" onSubmit={handleSubmit} noValidate>
              {serverError && (
                <div className="form-alert form-alert-error" role="alert">
                  {serverError}
                </div>
              )}

              {hasLockedCategory ? (
                <div className="locked-category-summary" data-testid="locked-category-summary">
                  {selectedCategoryItem && (
                    <span className="category-card-icon-box locked-category-icon">
                      <CategoryIcon id={selectedCategoryItem.id} />
                    </span>
                  )}
                  <div className="locked-category-meta">
                    <span className="locked-category-eyebrow">Selected Shoot Category</span>
                    <strong className="locked-category-name" data-testid="locked-category-name">
                      {formData.category}
                    </strong>
                    <span className="locked-budget-pill" data-testid="locked-budget-pill">
                      Price Range: {selectedBudgetLabel}
                    </span>
                  </div>
                  {onChangeCategory && (
                    <button
                      type="button"
                      className="locked-category-change-btn"
                      onClick={onChangeCategory}
                    >
                      Change
                    </button>
                  )}
                </div>
              ) : (
                <div className="form-field">
                  <div className={`select-field-box ${fieldErrors.category ? 'has-error' : ''}`}>
                    <label className="select-floating-label" htmlFor="booking-category">
                      Category <span className="required-mark">*</span>
                    </label>
                    <select
                      id="booking-category"
                      name="category"
                      required
                      value={formData.category}
                      onChange={handleChange}
                      className="select-input"
                    >
                      <option value="" disabled hidden />
                      {CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <span className="select-caret" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M7 10l5 5 5-5H7z" />
                      </svg>
                    </span>
                  </div>
                  {fieldErrors.category && (
                    <span className="field-error">{fieldErrors.category}</span>
                  )}
                </div>
              )}

              <div className="form-row-two">
                <div className="form-field">
                  <label className="form-label" htmlFor="booking-name">
                    Full Name <span className="required-mark">*</span>
                  </label>
                  <input
                    id="booking-name"
                    name="name"
                    type="text"
                    required
                    placeholder="e.g. Aarav Sharma"
                    value={formData.name}
                    onChange={handleChange}
                    className={`form-input ${fieldErrors.name ? 'has-error' : ''}`}
                  />
                  {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="booking-phone">
                    Phone Number <span className="required-mark">*</span>
                  </label>
                  <input
                    id="booking-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    placeholder="10-digit mobile number"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`form-input ${fieldErrors.phone ? 'has-error' : ''}`}
                  />
                  {fieldErrors.phone ? (
                    <span className="field-error">{fieldErrors.phone}</span>
                  ) : (
                    <span className="field-hint">Enter 10 digits without country code.</span>
                  )}
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="booking-date">
                  Preferred Date <span className="required-mark">*</span>
                </label>
                <input
                  id="booking-date"
                  name="bookingDate"
                  type="date"
                  required
                  min={today}
                  value={formData.bookingDate}
                  onChange={handleChange}
                  className={`form-input ${fieldErrors.bookingDate ? 'has-error' : ''}`}
                />
                {fieldErrors.bookingDate && (
                  <span className="field-error">{fieldErrors.bookingDate}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="booking-notes">
                  Notes{' '}
                  {selectedCategoryItem ? (
                    <span className="notes-category-tag">for {selectedCategoryItem.name}</span>
                  ) : null}
                </label>
                <textarea
                  id="booking-notes"
                  name="notes"
                  rows={3}
                  placeholder={
                    selectedCategoryItem
                      ? `Add any notes or special requests for your ${selectedCategoryItem.name} shoot...`
                      : 'Share shoot preferences, event timings, deliverables, or special notes...'
                  }
                  value={formData.notes}
                  onChange={handleChange}
                  className="form-input form-textarea"
                />
                {selectedCategoryItem?.notesHint && (
                  <span className="field-hint">{selectedCategoryItem.notesHint}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="booking-address">
                  Shoot Address &amp; Map Location <span className="required-mark">*</span>
                </label>
                <textarea
                  id="booking-address"
                  name="address"
                  rows={3}
                  required
                  placeholder="Enter the venue address or tap directly on the map below"
                  value={formData.address}
                  onChange={handleChange}
                  className={`form-input form-textarea ${fieldErrors.address ? 'has-error' : ''}`}
                />
                {fieldErrors.address && <span className="field-error">{fieldErrors.address}</span>}
                <LocationMapPicker
                  address={formData.address}
                  onAddressSelect={handleMapAddressSelect}
                />
              </div>

              <button type="submit" className="form-submit" disabled={isSubmitting}>
                {isSubmitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
