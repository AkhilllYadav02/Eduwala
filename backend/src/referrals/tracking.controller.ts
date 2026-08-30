import { Controller, Post, Body, Req } from '@nestjs/common';
import { ReferralsService } from './referrals.service';
import { Request } from 'express';

@Controller('referrals')
export class TrackingController {
  constructor(private readonly referralsService: ReferralsService) {}

  @Post('track-click')
  async trackClick(@Body() body: { code: string }, @Req() req: Request) {
    // Get IP address and user agent
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    
    // Convert ip to string if it's an array
    const ipAddress = Array.isArray(ip) ? ip[0] : ip;

    await this.referralsService.trackClick(body.code, ipAddress, userAgent);
    return { success: true };
  }
}
