import { Injectable, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';

@Injectable()
export class AuthService {
  async register(email: string, password: string) {
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO users (email, password) VALUES ($1, $2)',
      [email, hash],
    );
    return { email };
  }

  async login(email: string, password: string) {
    const result = await pool.query(
      'SELECT password FROM users WHERE email = $1',
      [email],
    );
    const user = result.rows[0];
    if (!user) throw new UnauthorizedException();
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new UnauthorizedException();
    return { email };
  }
}