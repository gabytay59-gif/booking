// backend/config/db.js
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false // Required for Supabase external SSL connection
  }
});

pool.on('connect', () => {
  console.log('Connected to Supabase PostgreSQL database.');
});

export const query = (text, params) => pool.query(text, params);
export default pool;