import { BadRequestException, Injectable } from '@nestjs/common';
import { CATEGORIES, pool } from '../db.js';

@Injectable()
export class ReportsService {
  async overview(userId: number) {
    const user = await pool.query(
      'SELECT weekly_cap::float AS cap FROM users WHERE id = $1',
      [userId],
    );
    const week = await pool.query(
      `SELECT COALESCE(SUM(amount), 0)::float AS spent
       FROM expenses
       WHERE user_id = $1
         AND date_trunc('week', created_at) = date_trunc('week', now())`,
      [userId],
    );
    const days = await pool.query(
      `SELECT to_char(d, 'Dy') AS day,
              COALESCE(SUM(e.amount), 0)::float AS total
       FROM generate_series(current_date - 6, current_date, '1 day') AS d
       LEFT JOIN expenses e
         ON e.created_at::date = d::date AND e.user_id = $1
       GROUP BY d
       ORDER BY d`,
      [userId],
    );
    return {
      cap: user.rows[0].cap,
      spent: week.rows[0].spent,
      days: days.rows,
    };
  }

  async budgets(userId: number) {
    const result = await pool.query(
      `SELECT b.category,
              b.monthly_limit::float AS monthly_limit,
              COALESCE(SUM(e.amount), 0)::float AS spent
       FROM budgets b
       LEFT JOIN expenses e
         ON e.category = b.category
         AND e.user_id = b.user_id
         AND date_trunc('month', e.created_at) = date_trunc('month', now())
       WHERE b.user_id = $1
       GROUP BY b.category, b.monthly_limit
       ORDER BY b.category`,
      [userId],
    );
    return result.rows;
  }

  async insights(userId: number) {
    const cats = await pool.query(
      `SELECT category, SUM(amount)::float AS total
       FROM expenses
       WHERE user_id = $1
         AND date_trunc('month', created_at) = date_trunc('month', now())
       GROUP BY category
       ORDER BY total DESC`,
      [userId],
    );
    const top = await pool.query(
      `SELECT title, COUNT(*)::int AS visits, SUM(amount)::float AS total
       FROM expenses
       WHERE user_id = $1
       GROUP BY title
       ORDER BY total DESC
       LIMIT 1`,
      [userId],
    );
    const total = cats.rows.reduce((sum, c) => sum + c.total, 0);
    return {
      total,
      categories: cats.rows,
      dailyAvg: total / new Date().getDate(),
      topMerchant: top.rows[0] ?? null,
    };
  }

  async setLimit(userId: number, category: string, limit: number) {
    if (!CATEGORIES.includes(category) || !(limit > 0) || limit >= 10000000) {
      throw new BadRequestException();
    }
    await pool.query(
      `UPDATE budgets SET monthly_limit = $3
       WHERE user_id = $1 AND category = $2`,
      [userId, category, limit],
    );
    return { ok: true };
  }

  async setCap(userId: number, cap: number) {
    if (!(cap > 0) || cap >= 10000000) throw new BadRequestException();
    await pool.query('UPDATE users SET weekly_cap = $2 WHERE id = $1', [
      userId,
      cap,
    ]);
    return { ok: true };
  }
}