import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest();
    console.log(
      `🛡️  [JwtAuthGuard] Checking route: ${request.method} ${request.url} (Public: ${isPublic})`,
    );

    if (isPublic) {
      return true;
    }

    // Check Authorization header presence
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      console.warn(
        `❌ [JwtAuthGuard] Missing Authorization header for: ${request.method} ${request.url}`,
      );
    } else {
      console.log('📡 [JwtAuthGuard] Authorization header present');
    }

    return super.canActivate(context);
  }
}
