import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pool from './config/db.js';
import bookingsRouter, { ensureBookingsColumns } from './routes/bookings.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      message: error.message,
    });
  }
});

app.use('/api/bookings', bookingsRouter);

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);

  if (err?.code === 'ER_ACCESS_DENIED_ERROR') {
    return res.status(500).json({
      message:
        'MySQL login failed. Please check DB_USER and DB_PASSWORD in server/.env (wrap in quotes if your password contains # or spaces) and restart the backend.',
    });
  }

  if (err?.code === 'ECONNREFUSED') {
    return res.status(500).json({
      message:
        'Could not connect to MySQL. Please verify the MySQL service is running on DB_HOST and DB_PORT.',
    });
  }

  if (err?.code === 'ER_BAD_DB_ERROR' || err?.code === 'ER_NO_SUCH_TABLE') {
    return res.status(500).json({
      message:
        'Database or bookings table not found. Please run database/schema.sql in MySQL first.',
    });
  }

  if (err?.code === 'ER_BAD_FIELD_ERROR') {
    return res.status(500).json({
      message:
        'Bookings table is missing a required column (such as category). Please update your table using database/schema.sql.',
    });
  }

  return res.status(500).json({
    message: 'Something went wrong on the server. Please try again later.',
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  ensureBookingsColumns()
    .then(() => {
      console.log('Bookings table schema verified (budget_range, notes ready).');
    })
    .catch((err) => {
      console.warn('Skipping startup schema check:', err.message);
    });
});
