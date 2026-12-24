import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CATEGORIES, pool } from '../db.js';

@Injectable()
export class ExpensesService {
  async findAll(userId: number) {
    const result = await pool.query(
      `SELECT id, title, amount::float AS amount, category, created_at
       FROM expenses
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId],
    );
    return result.rows;
  }

  async create(
    userId: number,
    title: string,
    amount: number,
    category: string,
  ) {
    const name = (title ?? '').trim();
    const bad =
      !name ||
      name.length > 60 ||
      !(amount > 0) ||
      amount >= 10000000 ||
      !CATEGORIES.includes(category);
    if (bad) throw new BadRequestException();
    await pool.query(
      `INSERT INTO expenses (user_id, title, amount, category)
       VALUES ($1, $2, $3, $4)`,
      [userId, name, amount, category],
    );
    return { ok: true };
  }

  async remove(userId: number, id: number) {
    if (!Number.isInteger(id)) throw new NotFoundException();
    const result = await pool.query(
      'DELETE FROM expenses WHERE id = $1 AND user_id = $2',
      [id, userId],
    );
    if (result.rowCount === 0) throw new NotFoundException();
    return { ok: true };
  }
}