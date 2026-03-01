import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      console.log('❌ [PermissionsGuard] No user found in request');
      throw new UnauthorizedException('No authenticated user');
    }

    console.log(
      `🔍 [PermissionsGuard] Checking role: ${user.role} for permissions:`,
      requiredPermissions,
    );
    console.log(`🔍 [PermissionsGuard] User permissions:`, user.permissions);

    // SUPER_ADMIN always passes
    if (user.role === 'SUPER_ADMIN') {
      console.log(`✅ [PermissionsGuard] Super Admin bypass`);
      return true;
    }

    const userPermissions: string[] = user.permissions || [];
    const hasAll = requiredPermissions.every((perm) =>
      userPermissions.includes(perm),
    );

    if (!hasAll) {
      console.log(
        `❌ [PermissionsGuard] Insufficient permissions. User has: ${userPermissions.join(', ')}`,
      );
      throw new ForbiddenException(
        `Insufficient permissions. Required: ${requiredPermissions.join(', ')}`,
      );
    }

    console.log('✅ [PermissionsGuard] Access granted');
    return true;
  }
}
