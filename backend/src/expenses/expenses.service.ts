import { Injectable } from '@nestjs/common';
import pg from 'pg';

const pool = new pg.Pool({ database: 'expense_tracker' });

@Injectable()
export class ExpensesService {
  async findAll() {
    const result = await pool.query(
      'SELECT id, title, amount::float AS amount, category FROM expenses ORDER BY id',
    );
    const total = result.rows.reduce((sum, e) => sum + e.amount, 0);
    return { expenses: result.rows, total };
  }

  async create(title: string, amount: number, category: string) {
    const result = await pool.query(
      'INSERT INTO expenses (title, amount, category) VALUES ($1, $2, $3) RETURNING id, title, amount::float AS amount, category',
      [title, amount, category],
    );
    return result.rows[0];
  }
}