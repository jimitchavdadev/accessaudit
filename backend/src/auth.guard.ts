import { CanActivate, ExecutionContext, Injectable, SetMetadata, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import * as crypto from 'crypto';

const SECRET = process.env.ACCESSAUDIT_JWT_SECRET || 'accessaudit-local-dev-secret-change-me';
export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

const USERS: Record<string, { password: string; role: string }> = {
  reviewer: { password: process.env.REVIEWER_PASSWORD || 'ReviewerPass#2026', role: 'REVIEWER' },
  admin: { password: process.env.ADMIN_PASSWORD || 'AdminPass#2026', role: 'ADMIN' },
};

export function signAuthToken(username: string, role: string): string {
  const payload = { sub: username, role, exp: Math.floor(Date.now() / 1000) + 3600 };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(body).digest('hex');
  return `${body}.${sig}`;
}

export function authenticateUser(username: string, password: string) {
  const user = USERS[username];
  if (!user || user.password.length !== password.length || !crypto.timingSafeEqual(Buffer.from(user.password), Buffer.from(password))) {
    throw new UnauthorizedException('Invalid credentials');
  }
  return { username, role: user.role, access_token: signAuthToken(username, user.role) };
}

export function verifyAuthToken(token: string): { sub: string; role: string; exp: number } {
  const parts = token.split('.');
  if (parts.length !== 2) throw new UnauthorizedException('Invalid token format');
  const expected = crypto.createHmac('sha256', SECRET).update(parts[0]).digest('hex');
  if (parts[1].length !== expected.length || !crypto.timingSafeEqual(Buffer.from(parts[1]), Buffer.from(expected))) {
    throw new UnauthorizedException('Invalid token signature');
  }
  const payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
    throw new UnauthorizedException('Token expired');
  }
  return payload;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const hdr = req.headers?.authorization as string | undefined;
    if (!hdr?.startsWith('Bearer ')) throw new UnauthorizedException('Authentication required');
    const user = verifyAuthToken(hdr.slice(7));
    req.user = user;
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (requiredRoles && !requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }
    return true;
  }
}
