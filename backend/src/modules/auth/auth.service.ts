import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { AdminUser } from '../../entities';

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

@Injectable()
export class AuthService {
  private readonly failedAttempts = new Map<string, { count: number; resetAt: number }>();

  constructor(
    @InjectRepository(AdminUser) private readonly adminRepo: Repository<AdminUser>,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, password: string, ip = 'unknown') {
    const key = `${ip}:${email.trim().toLowerCase()}`;
    const now = Date.now();
    const record = this.failedAttempts.get(key);
    if (record && record.resetAt > now && record.count >= MAX_ATTEMPTS) {
      throw new HttpException(
        'Too many failed login attempts. Please try again in 15 minutes.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = await this.adminRepo.findOne({ where: { email: email.trim() } });
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !valid) {
      const nextCount = record && record.resetAt > now ? record.count + 1 : 1;
      this.failedAttempts.set(key, { count: nextCount, resetAt: now + WINDOW_MS });
      throw new UnauthorizedException('Invalid username or password');
    }

    this.failedAttempts.delete(key);
    const payload = { sub: user.id, email: user.email, name: user.name };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      user: { id: user.id, email: user.email, name: user.name },
    };
  }
}
