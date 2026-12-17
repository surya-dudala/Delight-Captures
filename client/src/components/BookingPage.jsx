import siteConfig from '../config/siteConfig';
import BookingForm from './BookingForm';
import Footer from './Footer';

export default function BookingPage({
  selectedCategory,
  minBudget,
  maxBudget,
  onBackHome,
}) {
  return (
    <div className="booking-page">
      <header className="booking-page-topbar">
        <div className="container booking-page-topbar-inner">
          <a
            href="/"
            className="booking-page-brand"
            onClick={(event) => {
              if (onBackHome) {
                event.preventDefault();
                onBackHome();
              }
            }}
          >
            <img
              src={siteConfig.brandLogo}
              alt={siteConfig.brandName}
              className="booking-page-logo"
            />
          </a>

          <a
            href="/#categories"
            className="booking-page-back-btn"
            onClick={(event) => {
              if (onBackHome) {
                event.preventDefault();
                onBackHome();
              }
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span>Back to Categories</span>
          </a>
        </div>
      </header>

      <main>
        <BookingForm
          initialCategory={selectedCategory}
          initialMinBudget={minBudget}
          initialMaxBudget={maxBudget}
          onChangeCategory={onBackHome}
        />
      </main>

      <Footer />
    </div>
  );
}
