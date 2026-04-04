import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
  HttpException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { MailerService } from '../mailer/mailer.service';
import { TwoFactorService } from './2fa.service';
import { PrismaService } from '../prisma.service';
import { RolesService } from '../roles/roles.service';
import { OtpService } from './otp.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailerService: MailerService,
    private twoFactorService: TwoFactorService,
    private prisma: PrismaService,
    private rolesService: RolesService,
    private otpService: OtpService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    console.log('🔍 [AUTH] Validating user:', email);
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      console.log('❌ [AUTH] User not found:', email);
      return null;
    }

    console.log('✅ [AUTH] User found:', {
      id: user.id,
      email: user.email,
      hasPassword: !!user.password,
      passwordLength: user.password?.length,
    });

    if (!user.password) {
      console.log('❌ [AUTH] Staff user has no password set:', email);
      return null;
    }
    const isPasswordValid = await bcrypt.compare(pass, user.password);
    console.log('🔐 [AUTH] Password comparison result:', isPasswordValid);

    if (isPasswordValid) {
      const { password: _unused, ...result } = user;
      console.log('✅ [AUTH] Validation successful for:', email);
      return result;
    }

    console.log('❌ [AUTH] Invalid password for:', email);
    return null;
  }

  async login(user: any) {
    const permissions = await this.rolesService.getPermissionsForRole(
      user.role,
    );
    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role,
      permissions,
    };

    // Check if user has 2FA enabled
    if (user.twoFactorEnabled) {
      // Return temporary token requiring 2FA verification
      const tempToken = this.jwtService.sign(
        { ...payload, temp: true },
        { expiresIn: '5m' },
      );
      return {
        requiresTwoFactor: true,
        tempToken,
        message: 'Please verify with your authenticator app',
      };
    }

    // 2FA not enabled, return full auth token
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        permissions,
      },
    };
  }

  /**
   * Check 2FA status for a user
   */
  async check2FAStatus(userId: string) {
    if (!userId) {
      console.warn('⚠️ [AuthService] check2FAStatus called with missing userId');
      return {
        twoFactorEnabled: false,
        message: '2FA status unavailable (missing user ID)',
      };
    }

    try {
      const user = await this.usersService.findOne(userId);
      return {
        twoFactorEnabled: user?.twoFactorEnabled || false,
        message: user?.twoFactorEnabled ? '2FA is enabled' : '2FA is not enabled',
      };
    } catch (error) {
      console.error('❌ [AuthService] Error checking 2FA status:', error);
      return {
        twoFactorEnabled: false,
        message: '2FA status unavailable',
      };
    }
  }

  /**
   * Verify 2FA token and complete login
   */
  async verifyTwoFactorAndLogin(tempToken: string, totpCode: string) {
    try {
      const decoded = this.jwtService.verify(tempToken);

      // Verify token was temporary
      if (!decoded.temp) {
        throw new UnauthorizedException('Invalid token');
      }

      // Get user from database
      const user = await this.usersService.findByEmail(decoded.email);
      if (!user || !user.twoFactorSecret) {
        throw new UnauthorizedException('User not found or 2FA not setup');
      }

      // Verify TOTP code
      console.log('🔐 [2FA] Verifying token for:', user.email);
      console.log('🔑 [2FA] Secret length:', user.twoFactorSecret.length);
      console.log('🔢 [2FA] Token (received):', totpCode);

      const cleanCode = totpCode.replace(/\s/g, '');
      console.log('🔢 [2FA] Token (cleaned):', cleanCode);

      const isValid = this.twoFactorService.verifyToken(
        user.twoFactorSecret,
        cleanCode,
      );

      console.log('✅ [2FA] Verification result:', isValid);

      if (!isValid) {
        console.warn('❌ [2FA] Verification failed for user:', user.email);
        console.warn('   Server Time:', new Date().toISOString());
        throw new BadRequestException('Invalid 2FA code (Verification failed)');
      }

      // Update user verification status
      await this.prisma.user.update({
        where: { id: user.id },
        data: { twoFactorVerified: true },
      });

      // Return full auth token
      const permissions = await this.rolesService.getPermissionsForRole(
        user.role,
      );
      const payload = {
        email: user.email,
        sub: user.id,
        role: user.role,
        permissions,
      };
      return {
        access_token: this.jwtService.sign(payload),
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          permissions,
        },
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  /**
   * Setup 2FA for a user
   */
  async setup2FA(userId: string, email: string) {
    console.log('🔐 [2FA] Initiating setup for user:', email, 'ID:', userId);
    try {
      const { secret } = await this.twoFactorService.generateSecret(email);
      const qrCode = await this.twoFactorService.generateQRCode(secret, email);
      const backupCodes = this.twoFactorService.generateBackupCodes(10);

      // Save the secret to the user record, but keep 2FA disabled until verified
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          twoFactorSecret: secret,
          twoFactorVerified: false,
          // Don't enable yet, wait for verification
        },
      });

      return {
        secret,
        qrCode,
        backupCodes,
        message:
          'Scan the QR code with your authenticator app and enter the code to complete setup',
      };
    } catch (error) {
      console.error('Error in setup2FA:', error);
      throw new Error('Failed to setup 2FA');
    }
  }

  /**
   * Verify 2FA setup with TOTP code
   */
  async verify2FASetup(
    userId: string,
    totpCode: string,
    backupCodes: string[],
  ) {
    try {
      const user = await this.usersService.findOne(userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Get the secret from the user record
      // It was saved during setup2FA
      const secret = user.twoFactorSecret;
      if (!secret) {
        throw new UnauthorizedException(
          '2FA setup not initiated. Please start setup first.',
        );
      }

      // Verify the TOTP code
      const isValid = this.twoFactorService.verifyToken(secret, totpCode);
      if (!isValid) {
        console.warn('❌ [2FA Setup] Verification failed for user ID:', userId);
        console.warn('   Server Time:', new Date().toISOString());
        throw new BadRequestException('Invalid verification code');
      }

      // Hash backup codes
      let hashedCodes;
      try {
        hashedCodes = this.twoFactorService.hashBackupCodes(backupCodes);
      } catch (e) {
        console.error('Error hashing backup codes', e);
        throw new Error('Failed to setup 2FA');
      }

      // Update user with 2FA details
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          twoFactorEnabled: true,
          twoFactorSecret: secret,
          twoFactorVerified: true,
          backupCodes: hashedCodes,
        },
      });

      return { message: 'Two-factor authentication enabled successfully' };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new Error('Failed to setup 2FA');
    }
  }

  /**
   * Disable 2FA for a user
   */
  async disable2FA(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
        twoFactorVerified: false,
        backupCodes: [],
      },
    });
  }

  /**
   * Regenerate backup codes for a user
   */
  async regenerateBackupCodes(userId: string): Promise<string[]> {
    const newCodes = this.twoFactorService.generateBackupCodes(10);
    const hashedCodes = this.twoFactorService.hashBackupCodes(newCodes);

    await this.prisma.user.update({
      where: { id: userId },
      data: { backupCodes: hashedCodes },
    });

    return newCodes; // Return plain codes once to user
  }

  /**
   * Validate user's password (for sensitive operations like disabling 2FA)
   */
  async validatePassword(email: string, password: string): Promise<boolean> {
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.password) {
      return false;
    }
    return await bcrypt.compare(password, user.password);
  }

  async register(data: any) {
    const existingUser = await this.usersService.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = data.password
      ? await bcrypt.hash(data.password, 10)
      : undefined;

    // Explicitly pick only User model fields to avoid Prisma errors
    const userData = {
      email: data.email,
      name: data.name,
      phone: data.phone,
      role:
        data.role && ['STUDENT', 'INSTITUTION'].includes(data.role)
          ? data.role
          : 'STUDENT',
      password: hashedPassword,
      credits: 20,
    };

    const user = await this.usersService.create(userData);

    if (userData.role === 'INSTITUTION') {
      await this.prisma.institutionProfile.create({
        data: {
          userId: user.id,
          instituteName: user.name || 'New Institution',
        },
      });
    }

    const { password, ...result } = user;
    return result;
  }

  // ==================== Student Phone OTP ====================

  /**
   * Send OTP to a student's phone number.
   * Creates the OTP record in DB and fires SMS (or console log in dev).
   */
  async sendStudentOtp(phone: string): Promise<{ message: string }> {
    // Basic phone validation (10-digit Indian mobile)
    const clean = phone.replace(/\D/g, '');
    if (clean.length < 10) {
      throw new BadRequestException('Invalid phone number');
    }

    await this.otpService.sendOtp(clean);

    return { message: 'OTP sent successfully' };
  }

  /**
   * Verify student OTP and issue JWT.
   * Auto-creates a STUDENT account if first login.
   */
  async verifyStudentOtp(
    phone: string,
    code: string,
  ): Promise<{ access_token: string; user: any }> {
    const clean = phone.replace(/\D/g, '');
    const valid = await this.otpService.verifyOtp(clean, code);

    if (!valid) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    // Upsert student user by phone
    let user = await this.prisma.user.findUnique({ where: { phone: clean } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          phone: clean,
          role: 'STUDENT',
          careerGoal: '',
          budgetRange: '0-5000',
          targetLocation: 'India',
          credits: 20,
        },
      });
    }

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    const permissions = await this.rolesService.getPermissionsForRole(
      user.role,
    );
    const payload = {
      sub: user.id,
      phone: user.phone,
      role: user.role,
      permissions,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        role: user.role,
        permissions,
      },
    };
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.email) {
      throw new NotFoundException('User not found or no email associated');
    }

    const payload = { email: user.email, sub: user.id };
    const token = this.jwtService.sign(payload, { expiresIn: '15m' });

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    await this.mailerService.sendMail({
      to: user.email,
      subject: 'Password Reset',
      html: `
                <h1>Password Reset</h1>
                <p>Click the link below to reset your password.</p>
                <a href="${resetLink}">${resetLink}</a>
            `,
    });

    return { message: 'Password reset link sent to your email.' };
  }

  async resetPassword(token: string, pass: string) {
    try {
      const payload = this.jwtService.verify(token);
      const hashedPassword = await bcrypt.hash(pass, 10);

      await this.usersService.update(payload.sub, {
        password: hashedPassword,
      });

      return { message: 'Password has been reset successfully.' };
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  // ==================== Google OAuth ====================

  /**
   * Handle user login/signup via Google.
   * Auto-assigns STUDENT role.
   */
  async googleLogin(data: {
    email: string;
    name: string;
    image?: string;
    googleId: string;
  }) {
    console.log('🌐 [AUTH] Google Login for:', data.email);

    let user = await this.prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      console.log('🆕 [AUTH] Creating new student from Google:', data.email);
      user = await this.prisma.user.create({
        data: {
          email: data.email,
          name: data.name,
          image: data.image,
          role: 'STUDENT',
          careerGoal: '',
          budgetRange: '0-5000',
          targetLocation: 'India',
          credits: 20,
        },
      });
    } else {
      console.log('🔄 [AUTH] Updating existing user from Google:', data.email);
      // Update image if available and not set
      if (data.image && !user.image) {
        await this.prisma.user.update({
          where: { id: user.id },
          data: { image: data.image },
        });
      }
    }

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    return this.login(user);
  }
}
