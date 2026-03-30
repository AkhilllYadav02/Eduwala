import {
  Controller,
  Post,
  Body,
  UnauthorizedException,
  HttpCode,
  HttpStatus,
  UseGuards,
  Get,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: any) {
    const user = await this.authService.validateUser(body.email, body.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.authService.login(user);
  }

  @Public()
  @Post('register')
  async register(@Body() body: any) {
    return this.authService.register(body);
  }

  @Public()
  @Post('google-callback')
  @HttpCode(HttpStatus.OK)
  async googleCallback(@Body() body: any) {
    return this.authService.googleLogin(body);
  }

  // ==================== Student Phone OTP Endpoints ====================

  @Public()
  @Post('student/send-otp')
  @HttpCode(HttpStatus.OK)
  async studentSendOtp(@Body() body: { phone: string }) {
    return this.authService.sendStudentOtp(body.phone);
  }

  @Public()
  @Post('student/verify-otp')
  @HttpCode(HttpStatus.OK)
  async studentVerifyOtp(@Body() body: { phone: string; code: string }) {
    return this.authService.verifyStudentOtp(body.phone, body.code);
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() body: { email: string }) {
    return this.authService.forgotPassword(body.email);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() body: { token: string; password: string }) {
    return this.authService.resetPassword(body.token, body.password);
  }

  // ==================== 2FA Endpoints ====================

  /**
   * Verify 2FA code during login
   * Requires tempToken from initial login response
   */
  @Public()
  @Post('2fa/verify')
  @HttpCode(HttpStatus.OK)
  async verify2FA(@Body() body: { tempToken: string; code: string }) {
    return this.authService.verifyTwoFactorAndLogin(body.tempToken, body.code);
  }

  /**
   * Initiate 2FA setup for authenticated user
   */
  @UseGuards(JwtAuthGuard)
  @Post('2fa/setup')
  async setup2FA(@Request() req: any) {
    return this.authService.setup2FA(req.user.id, req.user.email);
  }

  /**
   * Verify and enable 2FA with TOTP code
   */
  @UseGuards(JwtAuthGuard)
  @Post('2fa/verify-setup')
  async verify2FASetup(
    @Request() req: any,
    @Body() body: { code: string; backupCodes: string[] },
  ) {
    return this.authService.verify2FASetup(
      req.user.id,
      body.code,
      body.backupCodes,
    );
  }

  /**
   * Get 2FA status for current user
   */
  @UseGuards(JwtAuthGuard)
  @Get('2fa/status')
  async get2FAStatus(@Request() req: any) {
    if (!req.user || !req.user.id) {
      console.warn('❌ [AuthController] get2FAStatus called without valid req.user.id');
      console.log('   Full req.user:', JSON.stringify(req.user));
    }
    return this.authService.check2FAStatus(req.user?.id);
  }

  /**
   * Disable 2FA (requires password confirmation)
   */
  @UseGuards(JwtAuthGuard)
  @Post('2fa/disable')
  async disable2FA(@Request() req: any, @Body() body: { password: string }) {
    // Verify password using the auth service method
    const isPasswordValid = await this.authService.validatePassword(
      req.user.email,
      body.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }

    await this.authService.disable2FA(req.user.id);
    return {
      message: 'Two-factor authentication has been disabled',
    };
  }

  /**
   * Regenerate backup codes
   */
  @UseGuards(JwtAuthGuard)
  @Post('2fa/backup-codes/regenerate')
  async regenerateBackupCodes(@Request() req: any) {
    const newCodes = await this.authService.regenerateBackupCodes(req.user.id);
    return {
      message: 'Backup codes regenerated',
      backupCodes: newCodes,
    };
  }
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(@Request() req: any) {
    return req.user;
  }
}
