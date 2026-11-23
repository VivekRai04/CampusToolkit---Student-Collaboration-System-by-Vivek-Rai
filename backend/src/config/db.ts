import pg from 'pg';
import { ENV } from './env.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: ENV.DATABASE_URL,
  ssl: ENV.NODE_ENV === 'production' && !ENV.DATABASE_URL.includes('localhost') && !ENV.DATABASE_URL.includes('db')
    ? { rejectUnauthorized: false }
    : false,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client:', err.message);
});

export async function query(text: string, params?: unknown[]) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  if (ENV.NODE_ENV === 'development') {
    // ponytail: concise logging in dev mode
    console.log('[PG Query]', { text: text.slice(0, 80), duration: `${duration}ms`, rows: res.rowCount });
  }
  return res;
}
