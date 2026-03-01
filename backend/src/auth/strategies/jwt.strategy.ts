import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RolesService } from '../../roles/roles.service';
import { Role } from '@prisma/client';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private rolesService: RolesService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_SECRET') || 'fallback_secret_change_me',
    });
  }

  async validate(payload: any) {
    // Load permissions dynamically for the user's role
    let permissions: string[] = [];
    try {
      permissions = await this.rolesService.getPermissionsForRole(
        payload.role as Role,
      );
    } catch {
      // If role lookup fails (e.g. temp token), return empty permissions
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
