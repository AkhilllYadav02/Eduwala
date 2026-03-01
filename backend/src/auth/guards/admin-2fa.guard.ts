import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Role } from '@prisma/client';

@Injectable()
export class Admin2FAGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Only enforce 2FA for ADMIN users
    if (user?.role === Role.ADMIN) {
      // Check if 2FA is enabled and verified
      if (user.twoFactorEnabled && !user.twoFactorVerified) {
        throw new UnauthorizedException(
          '2FA verification required for admin access. Please verify with your authenticator app.',
        );
      }
    }

    return true;
  }
}
