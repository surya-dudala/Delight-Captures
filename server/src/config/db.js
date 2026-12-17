import mysql from 'mysql2/promise';

const host = process.env.DB_HOST || 'localhost';
const isLocalHost = ['localhost', '127.0.0.1', '::1'].includes(host);

const pool = mysql.createPool({
  host,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'delight_captures',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  allowPublicKeyRetrieval:
    process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== undefined
      ? process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true'
      : isLocalHost,
});

export default pool;
