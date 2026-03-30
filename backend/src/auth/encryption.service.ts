import { Injectable, OnModuleInit } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class EncryptionService implements OnModuleInit {
  private readonly algorithm = 'aes-256-cbc';
  private key: Buffer;
  private iv: Buffer;

  onModuleInit() {
    const secretKey = process.env.ENCRYPTION_KEY;
    const secretIv = process.env.ENCRYPTION_IV;

    if (
      !secretKey ||
      !secretIv ||
      secretKey.length !== 64 ||
      secretIv.length !== 32
    ) {
      throw new Error(
        'ENCRYPTION_KEY (64 hex chars) and ENCRYPTION_IV (32 hex chars) must be set in environment variables.',
      );
    }

    this.key = Buffer.from(secretKey, 'hex');
    this.iv = Buffer.from(secretIv, 'hex');
  }

  encrypt(text: string): string {
    const cipher = crypto.createCipheriv(this.algorithm, this.key, this.iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
  }

  decrypt(encryptedText: string): string {
    const decipher = crypto.createDecipheriv(this.algorithm, this.key, this.iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted.toString();
  }
}
