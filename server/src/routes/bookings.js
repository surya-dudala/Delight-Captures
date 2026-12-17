import crypto from 'node:crypto';
import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();
const failedAttempts = new Map();
const MAX_FAILED_ATTEMPTS = 10;
const LOCK_WINDOW_MS = 15 * 60 * 1000;
let schemaReadyPromise = null;

export async function ensureBookingsColumns() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const [cols] = await pool.query(
        `SELECT COLUMN_NAME
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings'`
      );
      const existing = new Set(cols.map((row) => row.COLUMN_NAME));
      if (!existing.has('budget_range')) {
        await pool.query(
          "ALTER TABLE bookings ADD COLUMN budget_range VARCHAR(80) NOT NULL DEFAULT '' AFTER category"
        );
      }
      if (!existing.has('notes')) {
        await pool.query(
          "ALTER TABLE bookings ADD COLUMN notes VARCHAR(1000) NOT NULL DEFAULT '' AFTER budget_range"
        );
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

function constantTimeMatch(a, b) {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Strict admin passcode guard (fail-closed).
 * Requires ADMIN_PASSCODE in server/.env; blocks all unauthenticated requests.
 */
function requireAdminAuth(req, res, next) {
  const expected = (process.env.ADMIN_PASSCODE || '').trim();
  if (!expected) {
    return res.status(503).json({
      adminNotConfigured: true,
      message:
        'Admin access is disabled. Set ADMIN_PASSCODE in server/.env and restart the backend.',
    });
  }

  const clientKey = req.ip || 'unknown';
  const entry = failedAttempts.get(clientKey);
  const now = Date.now();
  if (entry && now - entry.windowStart < LOCK_WINDOW_MS && entry.count >= MAX_FAILED_ATTEMPTS) {
    return res.status(429).json({
      requiresPasscode: true,
      message: 'Too many failed passcode attempts. Please try again in 15 minutes.',
    });
  }

  const provided = (req.get('x-admin-passcode') || '').trim();
  if (!provided || !constantTimeMatch(provided, expected)) {
    if (provided) {
      if (!entry || now - entry.windowStart >= LOCK_WINDOW_MS) {
        failedAttempts.set(clientKey, { count: 1, windowStart: now });
      } else {
        entry.count += 1;
      }
    }
    return res.status(401).json({
      requiresPasscode: true,
      message: 'Please enter the studio admin passcode.',
    });
  }

  failedAttempts.delete(clientKey);
  return next();
}

/**
 * Returns today's local date formatted as YYYY-MM-DD.
 */
function getLocalToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validates that a string is a real YYYY-MM-DD calendar date.
 */
function isValidDateString(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * GET /api/bookings
 * Returns all client bookings for the admin page.
 */
router.get('/', requireAdminAuth, async (_req, res, next) => {
  try {
    await ensureBookingsColumns();
    const [rows] = await pool.query(
      `SELECT
        id,
        name,
        phone,
        category,
        budget_range AS budgetRange,
        notes,
        address,
        DATE_FORMAT(booking_date, '%Y-%m-%d') AS bookingDate,
        created_at AS createdAt
      FROM bookings
      ORDER BY booking_date ASC, created_at DESC`
    );
    return res.json({
      bookings: rows,
      requiresPasscode: Boolean((process.env.ADMIN_PASSCODE || '').trim()),
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * DELETE /api/bookings/:id
 * Deletes a booking by ID and frees up that date.
 */
router.delete('/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid booking ID.' });
    }

    const [result] = await pool.execute('DELETE FROM bookings WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    return res.json({ message: 'Booking deleted.' });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/bookings
 * Validates booking input and saves the booking in MySQL.
 */
router.post('/', async (req, res, next) => {
  try {
    await ensureBookingsColumns();
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const budgetRange =
      typeof req.body?.budgetRange === 'string' ? req.body.budgetRange.trim().slice(0, 80) : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 1000) : '';
    const address = typeof req.body?.address === 'string' ? req.body.address.trim() : '';
    const bookingDate =
      typeof req.body?.bookingDate === 'string' ? req.body.bookingDate.trim() : '';

    if (!name || !phone || !category || !address || !bookingDate) {
      return res.status(400).json({
        message:
          'All fields (name, phone number, category, address, and booking date) are required.',
      });
    }

    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({
        message: 'Phone number must be exactly 10 digits.',
      });
    }

    if (!isValidDateString(bookingDate)) {
      return res.status(400).json({
        message: 'Please enter a valid booking date.',
      });
    }

    if (bookingDate < getLocalToday()) {
      return res.status(400).json({
        message: 'Booking date cannot be in the past.',
      });
    }

    const [result] = await pool.execute(
      'INSERT INTO bookings (name, phone, category, budget_range, notes, address, booking_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, phone, category, budgetRange, notes, address, bookingDate]
    );

    return res.status(201).json({
      message: 'Appointment booked successfully! We look forward to capturing your moments.',
      booking: {
        id: result.insertId,
        name,
        phone,
        category,
        budgetRange,
        notes,
        address,
        bookingDate,
      },
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
