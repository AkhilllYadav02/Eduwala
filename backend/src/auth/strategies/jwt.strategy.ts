import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RolesService } from '../../roles/roles.service';
import { Role } from '@prisma/client';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private rolesService: RolesService,
  ) {
    const secret =
      configService.get<string>('JWT_SECRET') || 'fallback_secret_change_me';

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (request: Request) => {
          // Fallback to cookies for production-level flexibility
          return (
            request?.cookies?.access_token ||
            request?.cookies?.['next-auth.session-token'] ||
            null
          );
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }


  async validate(payload: any) {
    console.log(
      '🔍 [JWT] Validating payload:',
      JSON.stringify({
        sub: payload.sub,
        email: payload.email,
        role: payload.role,
        exp: payload.exp ? new Date(payload.exp * 1000).toISOString() : 'none',
      }),
    );

    // Load permissions dynamically for the user's role
    let permissions: string[] = [];
    try {
      permissions = await this.rolesService.getPermissionsForRole(
        payload.role as Role,
      );
    } catch {
      // If role lookup fails (e.g. temp token), return empty permissions
      console.warn('⚠️ [JWT] Role lookup failed for role:', payload.role);
      permissions = [];
    }

    return {
      id: payload.sub,
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      permissions,
    };
  }
}
