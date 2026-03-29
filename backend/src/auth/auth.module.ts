import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailerModule } from '../mailer/mailer.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { TwoFactorService } from './2fa.service';
import { RolesModule } from '../roles/roles.module';
import { OtpService } from './otp.service';
import { PrismaModule } from '../prisma.module';
import { PrismaService } from '../prisma.service';

import { EncryptionService } from './encryption.service';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    PassportModule,
    MailerModule,
    RolesModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret:
          configService.get<string>('JWT_SECRET') ||
          'fallback_secret_change_me',
        signOptions: { expiresIn: '7d' },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [AuthService, JwtStrategy, TwoFactorService, OtpService, EncryptionService],
  controllers: [AuthController],
  exports: [AuthService, TwoFactorService, OtpService, EncryptionService],
})
export class AuthModule { }
