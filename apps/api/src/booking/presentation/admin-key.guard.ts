import { timingSafeEqual } from 'node:crypto';
import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';

@Injectable()
export class AdminKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const given = Buffer.from(
      String(context.switchToHttp().getRequest().headers['x-admin-key'] ?? ''),
    );
    const expected = Buffer.from(process.env.ADMIN_API_KEY ?? '');
    return (
      expected.length >= 32 &&
      given.length === expected.length &&
      timingSafeEqual(given, expected)
    );
  }
}
