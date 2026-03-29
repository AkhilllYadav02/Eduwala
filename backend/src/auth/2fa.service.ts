import { Injectable } from '@nestjs/common';
import * as speakeasy from 'speakeasy';
import * as qrcode from 'qrcode';
import * as crypto from 'crypto';

@Injectable()
export class TwoFactorService {
  /**
   * Generate a TOTP secret for a user
   * @param email User email for secret generation
   * @returns Secret object with key and manual entry key
   */
  generateSecret(email: string) {
    const secret = speakeasy.generateSecret({
      name: `EduWala (${email})`,
      issuer: 'EduWala',
    }) as { base32: string; otpauth_url: string };

    return {
      secret: secret.base32,
      otpauth_url: secret.otpauth_url,
    };
  }

  /**
   * Generate QR code from TOTP secret
   * @param secret Base32 encoded secret
   * @param email User email
   * @returns Data URL of QR code
   */
  async generateQRCode(secret: string, email: string): Promise<string> {
    const otpauth = speakeasy.otpauthURL({
      secret: secret,
      encoding: 'base32',
      label: `EduWala (${email})`,
      issuer: 'EduWala',
    }) as string;

    const qrCodeDataUrl = await qrcode.toDataURL(otpauth);
    return qrCodeDataUrl;
  }

  /**
   * Verify TOTP token
   * @param secret Base32 encoded secret
   * @param token 6-digit TOTP token from authenticator app
   * @returns Whether the token is valid
   */
  verifyToken(secret: string, token: string): boolean {
    console.log('🔍 [2FA] Verifying token in service');
    console.log('   Secret:', secret);
    console.log('   Token:', token);

    try {
      const window = 4;
      const verified = speakeasy.totp.verify({
        secret: secret,
        encoding: 'base32',
        token: token,
        window: window, 
      }) as unknown as boolean;
      
      const currentTime = Math.floor(Date.now() / 1000);
      const currentToken = speakeasy.totp({
        secret: secret,
        encoding: 'base32',
      });
      
      console.log('   [TOTP Debug] Current step token:', currentToken);
      console.log('   [TOTP Debug] Current timestamp:', currentTime);
      console.log('   Speakeasy result:', verified);
      return verified;
    } catch (error) {
      console.error('❌ [2FA] Speakeasy error:', error);
      return false;
    }
  }

  /**
   * Generate backup codes for 2FA recovery
   * @param count Number of codes to generate (default: 10)
   * @returns Array of backup codes
   */
  generateBackupCodes(count: number = 10): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      // Generate 8-character backup code
      const code = crypto.randomBytes(4).toString('hex').toUpperCase();
      codes.push(code);
    }
    return codes;
  }

  /**
   * Hash a backup code for secure storage
   * @param code Plain text backup code
   * @returns Hashed code
   */
  hashBackupCode(code: string): string {
    return crypto.createHash('sha256').update(code).digest('hex');
  }

  /**
   * Verify backup code
   * @param plainCode Plain text backup code from user
   * @param hashedCode Hashed backup code from database
   * @returns Whether the code is valid
   */
  verifyBackupCode(plainCode: string, hashedCode: string): boolean {
    const hash = crypto.createHash('sha256').update(plainCode).digest('hex');
    return hash === hashedCode;
  }

  /**
   * Hash array of backup codes
   * @param codes Array of plain text codes
   * @returns Array of hashed codes
   */
  hashBackupCodes(codes: string[]): string[] {
    return codes.map((code) => this.hashBackupCode(code));
  }
}
