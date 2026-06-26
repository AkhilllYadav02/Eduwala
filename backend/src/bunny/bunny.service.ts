import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import axios from 'axios';

@Injectable()
export class BunnyService {
  private readonly cdnHostname: string;
  private readonly tokenKey: string;
  private readonly storageApiKey: string;
  private readonly storageZone: string;
  private readonly storageHostname: string;

  constructor() {
    this.cdnHostname = process.env.BUNNY_CDN_HOSTNAME!;
    this.tokenKey = process.env.BUNNY_TOKEN_KEY!;
    this.storageApiKey = process.env.BUNNY_STORAGE_API_KEY!;
    this.storageZone = process.env.BUNNY_STORAGE_ZONE!;
    this.storageHostname = process.env.BUNNY_STORAGE_HOSTNAME ?? 'sg.storage.bunnycdn.com';
  }

  isBunnyPath(url: string): boolean {
    return typeof url === 'string' && (url.startsWith('/courses/') || url.includes('/courses/'));
  }

  extractBunnyPath(url: string): string {
    if (!url) return url;
    if (url.startsWith('/courses/')) {
      return url;
    }
    const match = url.match(/\/courses\/[^?#]+/);
    if (match) {
      return match[0];
    }
    return url;
  }

  generateSignedUrl(filePath: string, expiresInSeconds = 15 * 60): string {
    const expires = Math.floor(Date.now() / 1000) + expiresInSeconds;
    const hashString = `${this.tokenKey}${filePath}${expires}`;
    const token = crypto
      .createHash('sha256')
      .update(hashString)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
    return `https://${this.cdnHostname}${filePath}?token=${token}&expires=${expires}`;
  }

  getHostname(): string {
    return this.cdnHostname;
  }

  async uploadFile(
    fileBuffer: Buffer,
    originalName: string,
    mimeType: string,
    folder: string = 'courses',
  ): Promise<string> {
    const safe = originalName.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
    const filePath = `/${folder}/${Date.now()}-${safe}`;

    await axios.put(
      `https://${this.storageHostname}/${this.storageZone}${filePath}`,
      fileBuffer,
      {
        headers: {
          AccessKey: this.storageApiKey,
          'Content-Type': mimeType || 'video/mp4',
        },
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      },
    );

    return filePath;
  }
}
