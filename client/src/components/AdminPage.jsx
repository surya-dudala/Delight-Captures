import { useCallback, useEffect, useMemo, useState } from 'react';
import siteConfig from '../config/siteConfig';

function getLocalToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatTimestamp(ts) {
  if (!ts) return '—';
  const parsed = new Date(String(ts).replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime())) return String(ts);
  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function AdminPage({ onNavigateHome }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [needsPasscode, setNeedsPasscode] = useState(true);
  const [adminDisabled, setAdminDisabled] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [savedPasscode, setSavedPasscode] = useState(
    () => sessionStorage.getItem('dc_admin_passcode') || ''
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateScope, setDateScope] = useState('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const today = getLocalToday();

  const fetchBookings = useCallback(
    async (passcodeOverride = savedPasscode) => {
      setLoading(true);
      setError('');
      try {
        const headers = {};
        if (passcodeOverride) {
          headers['x-admin-passcode'] = passcodeOverride;
        }

        const response = await fetch('/api/bookings', { headers });
        const data = await response.json();

        if (response.status === 503 && data.adminNotConfigured) {
          setAdminDisabled(true);
          setNeedsPasscode(false);
          setBookings([]);
          setError(data.message);
          return;
        }

        if (response.status === 401 || response.status === 429) {
          setAdminDisabled(false);
          setNeedsPasscode(true);
          setBookings([]);
          if (passcodeOverride) {
            sessionStorage.removeItem('dc_admin_passcode');
            setSavedPasscode('');
            setError(data.message || 'Incorrect passcode. Please try again.');
          }
          return;
        }

        if (!response.ok) {
          setError(data.message || 'Could not load bookings from the database.');
          return;
        }

        setAdminDisabled(false);
        setNeedsPasscode(false);
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
      } catch {
        setError(
          'Unable to connect to the backend server. Ensure Express is running on port 5000 and MySQL is configured in server/.env.'
        );
      } finally {
        setLoading(false);
      }
    },
    [savedPasscode]
  );

  useEffect(() => {
    document.title = `${siteConfig.brandName} · Admin Bookings`;
    fetchBookings();
  }, [fetchBookings]);

  const handleUnlock = (event) => {
    event.preventDefault();
    const trimmed = passcodeInput.trim();
    sessionStorage.setItem('dc_admin_passcode', trimmed);
    setSavedPasscode(trimmed);
    fetchBookings(trimmed);
  };

  const handleLock = () => {
    sessionStorage.removeItem('dc_admin_passcode');
    setSavedPasscode('');
    setPasscodeInput('');
    setBookings([]);
    setNeedsPasscode(true);
    setError('');
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    setError('');
    try {
      const headers = {};
      if (savedPasscode) {
        headers['x-admin-passcode'] = savedPasscode;
      }

      const response = await fetch(`/api/bookings/${id}`, {
        method: 'DELETE',
        headers,
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Failed to delete booking.');
        return;
      }

      setBookings((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch {
      setError('Failed to reach the server while deleting.');
    } finally {
      setDeletingId(null);
    }
  };

  const categories = useMemo(() => {
    const unique = new Set(bookings.map((b) => b.category).filter(Boolean));
    return Array.from(unique).sort();
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((item) => {
      if (dateScope === 'upcoming' && item.bookingDate < today) return false;
      if (dateScope === 'past' && item.bookingDate >= today) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.budgetRange?.toLowerCase().includes(q) ||
        item.notes?.toLowerCase().includes(q) ||
        item.address?.toLowerCase().includes(q) ||
        item.bookingDate?.includes(q)
      );
    });
  }, [bookings, searchQuery, categoryFilter, dateScope, today]);

  const upcomingCount = useMemo(
    () => bookings.filter((b) => b.bookingDate >= today).length,
    [bookings, today]
  );

  const nextShootDate = useMemo(() => {
    const upcoming = bookings
      .filter((b) => b.bookingDate >= today)
      .sort((a, b) => a.bookingDate.localeCompare(b.bookingDate));
    return upcoming[0]?.bookingDate || null;
  }, [bookings, today]);

  return (
    <div className="admin-page">
      <header className="admin-topbar">
        <div className="container admin-topbar-inner">
          <div className="admin-brand-wrap">
            <img
              src={siteConfig.brandLogo}
              alt={siteConfig.brandName}
              className="admin-brand-logo"
            />
            <div>
              <span className="section-eyebrow admin-eyebrow">Studio Dashboard</span>
              <h1 className="admin-title">Client Bookings</h1>
            </div>
          </div>

          <div className="admin-topbar-actions">
            {!needsPasscode && !adminDisabled && (
              <>
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => fetchBookings()}
                  disabled={loading}
                >
                  {loading ? 'Refreshing...' : 'Refresh'}
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={handleLock}
                >
                  Lock
                </button>
              </>
            )}
            <a
              href="/"
              className="admin-btn admin-btn-primary"
              onClick={(event) => {
                if (onNavigateHome) {
                  event.preventDefault();
                  onNavigateHome();
                }
              }}
            >
              View Website
            </a>
          </div>
        </div>
      </header>

      <main className="container admin-content">
        {error && (
          <div className="form-alert form-alert-error admin-alert" role="alert">
            {error}
          </div>
        )}

        {adminDisabled ? (
          <div className="admin-passcode-card">
            <h2>Admin Access Locked</h2>
            <p>
              Set <code>ADMIN_PASSCODE</code> inside <code>server/.env</code> and restart the
              backend server to enable studio admin login.
            </p>
          </div>
        ) : needsPasscode ? (
          <div className="admin-passcode-card">
            <h2>Studio Admin Access</h2>
            <p>Enter your studio passcode from <code>server/.env</code> to view client bookings.</p>
            <form onSubmit={handleUnlock} className="admin-passcode-form">
              <input
                type="password"
                value={passcodeInput}
                onChange={(event) => setPasscodeInput(event.target.value)}
                placeholder="Enter admin passcode"
                className="form-input"
                required
              />
              <button type="submit" className="form-submit">
                Unlock Bookings
              </button>
            </form>
          </div>
        ) : (
          <>
            <section className="admin-stats" aria-label="Booking summary">
              <div className="admin-stat-card">
                <span className="admin-stat-label">Total Bookings</span>
                <strong className="admin-stat-value">{bookings.length}</strong>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-label">Upcoming Shoots</span>
                <strong className="admin-stat-value">{upcomingCount}</strong>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-label">Next Scheduled Date</span>
                <strong className="admin-stat-value admin-stat-date">
                  {nextShootDate ? formatDisplayDate(nextShootDate) : 'None yet'}
                </strong>
              </div>
            </section>

            <section className="admin-toolbar" aria-label="Filter bookings">
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by client name, phone, address, or date..."
                className="form-input admin-search"
              />

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="form-input admin-select"
                aria-label="Filter by category"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <div className="admin-scope-tabs" role="group" aria-label="Filter by time">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'upcoming', label: 'Upcoming' },
                  { id: 'past', label: 'Past' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDateScope(tab.id)}
                    className={`admin-scope-tab ${dateScope === tab.id ? 'is-active' : ''}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </section>

            {loading ? (
              <div className="admin-empty-card">Loading client bookings...</div>
            ) : filteredBookings.length === 0 ? (
              <div className="admin-empty-card">
                <h3>No bookings found</h3>
                <p>
                  {bookings.length === 0
                    ? 'Submitted client appointments will appear here once saved in MySQL.'
                    : 'Try clearing your search or changing the category/date filter.'}
                </p>
              </div>
            ) : (
              <>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Shoot Date</th>
                        <th>Client</th>
                        <th>Category</th>
                        <th>Price Range</th>
                        <th>Phone</th>
                        <th>Notes</th>
                        <th>Shoot Address</th>
                        <th>Booked On</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map((booking) => {
                        const isPast = booking.bookingDate < today;
                        const isToday = booking.bookingDate === today;
                        return (
                          <tr key={booking.id}>
                            <td className="admin-date-cell">
                              <span className="admin-date-text">
                                {formatDisplayDate(booking.bookingDate)}
                              </span>
                              <span
                                className={`admin-status-badge ${
                                  isToday ? 'is-today' : isPast ? 'is-past' : 'is-upcoming'
                                }`}
                              >
                                {isToday ? 'Today' : isPast ? 'Past' : 'Upcoming'}
                              </span>
                            </td>
                            <td className="admin-client-name">{booking.name}</td>
                            <td>
                              <span className="admin-category-badge">{booking.category}</span>
                            </td>
                            <td className="admin-budget-text">
                              {booking.budgetRange || '—'}
                            </td>
                            <td>
                              <a className="admin-link" href={`tel:${booking.phone}`}>
                                {booking.phone}
                              </a>
                            </td>
                            <td className="admin-notes-cell">{booking.notes || '—'}</td>
                            <td className="admin-address-cell">
                              <span>{booking.address}</span>
                              <a
                                className="admin-map-link"
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                  booking.address
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Map &#8599;
                              </a>
                            </td>
                            <td className="admin-muted">{formatTimestamp(booking.createdAt)}</td>
                            <td>
                              {confirmDeleteId === booking.id ? (
                                <div className="admin-confirm-group">
                                  <button
                                    type="button"
                                    className="admin-delete-confirm"
                                    onClick={() => handleDelete(booking.id)}
                                    disabled={deletingId === booking.id}
                                  >
                                    {deletingId === booking.id ? '...' : 'Confirm'}
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-delete-cancel"
                                    onClick={() => setConfirmDeleteId(null)}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  className="admin-delete-btn"
                                  onClick={() => setConfirmDeleteId(booking.id)}
                                >
                                  Delete
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="admin-mobile-list">
                  {filteredBookings.map((booking) => {
                    const isPast = booking.bookingDate < today;
                    const isToday = booking.bookingDate === today;
                    return (
                      <article key={booking.id} className="admin-mobile-card">
                        <div className="admin-mobile-head">
                          <div>
                            <span className="admin-category-badge">{booking.category}</span>
                            <h3>{booking.name}</h3>
                          </div>
                          <span
                            className={`admin-status-badge ${
                              isToday ? 'is-today' : isPast ? 'is-past' : 'is-upcoming'
                            }`}
                          >
                            {isToday ? 'Today' : isPast ? 'Past' : 'Upcoming'}
                          </span>
                        </div>

                        <div className="admin-mobile-rows">
                          <div>
                            <span>Shoot Date</span>
                            <strong>{formatDisplayDate(booking.bookingDate)}</strong>
                          </div>
                          <div>
                            <span>Price Range</span>
                            <strong>{booking.budgetRange || '—'}</strong>
                          </div>
                          <div>
                            <span>Phone</span>
                            <a className="admin-link" href={`tel:${booking.phone}`}>
                              {booking.phone}
                            </a>
                          </div>
                          {booking.notes && (
                            <div>
                              <span>Notes</span>
                              <p className="admin-mobile-addr">{booking.notes}</p>
                            </div>
                          )}
                          <div>
                            <span>Address</span>
                            <div>
                              <p className="admin-mobile-addr">{booking.address}</p>
                              <a
                                className="admin-map-link"
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                  booking.address
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Open Address in Maps &#8599;
                              </a>
                            </div>
                          </div>
                          <div>
                            <span>Booked On</span>
                            <span className="admin-muted">{formatTimestamp(booking.createdAt)}</span>
                          </div>
                        </div>

                        <div className="admin-mobile-actions">
                          {confirmDeleteId === booking.id ? (
                            <div className="admin-confirm-group">
                              <button
                                type="button"
                                className="admin-delete-confirm"
                                onClick={() => handleDelete(booking.id)}
                                disabled={deletingId === booking.id}
                              >
                                {deletingId === booking.id ? 'Deleting...' : 'Confirm Delete'}
                              </button>
                              <button
                                type="button"
                                className="admin-delete-cancel"
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="admin-delete-btn"
                              onClick={() => setConfirmDeleteId(booking.id)}
                            >
                              Delete Booking
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
