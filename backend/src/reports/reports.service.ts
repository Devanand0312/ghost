import { Injectable } from '@nestjs/common';
import { pool } from '../db.js';

@Injectable()
export class ReportsService {
  async overview() {
    const week = await pool.query(`
      SELECT COALESCE(SUM(amount), 0)::float AS spent
      FROM expenses
      WHERE date_trunc('week', created_at) = date_trunc('week', now())
    `);
    const days = await pool.query(`
      SELECT to_char(created_at, 'Dy') AS day,
             SUM(amount)::float AS total
      FROM expenses
      WHERE created_at > now() - interval '7 days'
      GROUP BY date_trunc('day', created_at), to_char(created_at, 'Dy')
      ORDER BY date_trunc('day', created_at)
    `);
    return { cap: 650, spent: week.rows[0].spent, days: days.rows };
  }

  async budgets() {
    const result = await pool.query(`
      SELECT b.category,
             b.monthly_limit::float AS monthly_limit,
             COALESCE(SUM(e.amount), 0)::float AS spent
      FROM budgets b
      LEFT JOIN expenses e
        ON e.category = b.category
        AND date_trunc('month', e.created_at) = date_trunc('month', now())
      GROUP BY b.category, b.monthly_limit
      ORDER BY b.category
    `);
    return result.rows;
  }

  async insights() {
    const cats = await pool.query(`
      SELECT category, SUM(amount)::float AS total
      FROM expenses
      WHERE date_trunc('month', created_at) = date_trunc('month', now())
      GROUP BY category
      ORDER BY total DESC
    `);
    const top = await pool.query(`
      SELECT title, COUNT(*)::int AS visits, SUM(amount)::float AS total
      FROM expenses
      GROUP BY title
      ORDER BY total DESC
      LIMIT 1
    `);
    const total = cats.rows.reduce((sum, c) => sum + c.total, 0);
    return {
      total,
      categories: cats.rows,
      dailyAvg: total / new Date().getDate(),
      topMerchant: top.rows[0] ?? null,
    };
  }
}