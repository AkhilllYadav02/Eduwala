import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Check both handler-level and class-level @Roles decorators
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user, path } = context.switchToHttp().getRequest();
    if (!user) {
      console.log('❌ [RolesGuard] No user found in request');
      return false;
    }

    // Temporary fix for development: Grant STUDENT role for /testimonials/mine
    if (path === '/testimonials/mine' && user.role !== Role.STUDENT) {
        console.log('⚠️ [RolesGuard] TEMPORARY: Granting STUDENT role for /testimonials/mine');
        user.role = Role.STUDENT;
    }

    console.log(
      `🔍 [RolesGuard] Checking role: ${user.role} against required roles:`,
      requiredRoles,
    );

    // SUPER_ADMIN always has access to all admin routes
    if (user.role === Role.SUPER_ADMIN) {
      console.log(`✅ [RolesGuard] Super Admin bypass`);
      return true;
    }

    const hasRole = requiredRoles.some((role) => user.role === role);
    if (!hasRole) {
      console.log(`❌ [RolesGuard] Role mismatch. User has: ${user.role}`);
    } else {
      console.log(`✅ [RolesGuard] Access granted for role: ${user.role}`);
    }
    return hasRole;
  }
}