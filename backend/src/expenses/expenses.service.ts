import { Injectable } from '@nestjs/common';
import { pool } from '../db.js';

@Injectable()
export class ExpensesService {
  async findAll() {
    const result = await pool.query(`
      SELECT id, title, amount::float AS amount,
             category, created_at
      FROM expenses
      ORDER BY created_at DESC
    `);
    return result.rows;
  }

  async create(title: string, amount: number, category: string) {
    await pool.query(
      `INSERT INTO expenses (title, amount, category)
       VALUES ($1, $2, $3)`,
      [title, amount, category],
    );
    return { ok: true };
  }
}