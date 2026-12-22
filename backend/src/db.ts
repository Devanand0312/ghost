import pg from 'pg';

export const pool = new pg.Pool({
  database: 'expense_tracker',
});