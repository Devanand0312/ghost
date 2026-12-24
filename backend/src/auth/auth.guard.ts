import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import jwt from 'jsonwebtoken';
import { SECRET } from '../db.js';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const header: string = req.headers.authorization ?? '';
    const token = header.replace('Bearer ', '');
    try {
      const payload = jwt.verify(token, SECRET) as { userId: number };
      req.userId = payload.userId;
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}