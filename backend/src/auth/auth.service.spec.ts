import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { CATEGORIES, pool, SECRET } from '../db.js';

@Injectable()
export class AuthService {
  private token(userId: number) {
    return jwt.sign({ userId }, SECRET, { expiresIn: '7d' });
  }

  async register(email: string, password: string) {
    const clean = (email ?? '').trim().toLowerCase();
    if (!clean.includes('@') || (password ?? '').length < 6) {
      throw new BadRequestException();
    }
    const hash = await bcrypt.hash(password, 10);
    let id: number;
    try {
      const result = await pool.query(
        'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id',
        [clean, hash],
      );
      id = result.rows[0].id;
    } catch (e) {
      if ((e as { code?: string }).code === '23505') {
        throw new ConflictException();
      }
      throw e;
    }
    await pool.query(
      `INSERT INTO budgets (user_id, category, monthly_limit)
       SELECT $1, c, 500 FROM unnest($2::text[]) AS c`,
      [id, CATEGORIES],
    );
    return { token: this.token(id) };
  }

  async login(email: string, password: string) {
    const result = await pool.query(
      'SELECT id, password FROM users WHERE email = $1',
      [(email ?? '').trim().toLowerCase()],
    );
    const user = result.rows[0];
    if (!user) throw new UnauthorizedException();
    const ok = await bcrypt.compare(password ?? '', user.password);
    if (!ok) throw new UnauthorizedException();
    return { token: this.token(user.id) };
  }
}