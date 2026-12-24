import pg from 'pg';

export const pool = new pg.Pool({
  database: 'expense_tracker',
});

export const CATEGORIES = ['Snacks', 'Transport', 'Fees', 'Entertainment'];

export const SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-me';
