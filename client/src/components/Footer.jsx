import siteConfig from '../config/siteConfig';

function SocialIcon({ name }) {
  switch (name.toLowerCase()) {
    case 'instagram':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'facebook':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="2" y="5" width="20" height="14" rx="4" />
          <path d="M10 9l5 3-5 3V9z" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
          <path d="M10 17l1.5-5.5M12 8.5a2.5 2.5 0 0 1 2.5 2.5c0 2-1.5 3-2.5 3s-1.5-.5-1.5-1.5" />
        </svg>
      );
  }
}

export default function Footer() {
  const { brandName, tagline, contact, socials } = siteConfig;
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <img
              src={siteConfig.brandLogo}
              alt={brandName}
              className="footer-brand-logo"
            />
            <p className="footer-tagline">{tagline}</p>
          </div>

          <div>
            <h3 className="footer-heading">Contact</h3>
            <ul className="footer-list">
              <li>
                <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>
                <a href={contact.googleMapsUrl} target="_blank" rel="noopener noreferrer">
                  {contact.address} &mdash; Open in Google Maps &#8599;
                </a>
              </li>
              <li>{contact.hours}</li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Follow Us</h3>
            <div className="social-links">
              {socials.map((social) => (
                <a
                  key={social.name}
                  className="social-pill"
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <SocialIcon name={social.name} />
                  <span>{social.name}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            &copy; {year} {brandName}. All rights reserved.
          </span>
          <span>Handcrafted photography &amp; film</span>
        </div>
      </div>
    </footer>
  );
}
