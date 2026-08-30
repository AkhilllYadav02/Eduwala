import { Controller, Get, Post, Body, Param, UseGuards, Request, Patch } from '@nestjs/common';
import { ReferralsService } from './referrals.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('influencer')
export class InfluencerController {
  constructor(private readonly referralsService: ReferralsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('profile')
  createProfile(@Request() req, @Body() body: any) {
    return this.referralsService.createInfluencerProfile(req.user.userId || req.user.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return this.referralsService.getInfluencerProfile(req.user.userId || req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('dashboard')
  getDashboardStats(@Request() req) {
    return this.referralsService.getInfluencerStats(req.user.userId || req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('codes')
  generateCode(@Request() req, @Body() body: { code: string; campaign?: string }) {
    return this.referralsService.generateCode(req.user.userId || req.user.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('codes')
  getCodes(@Request() req) {
    return this.referralsService.getInfluencerCodes(req.user.userId || req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('codes/:id/toggle')
  toggleCode(@Request() req, @Param('id') id: string) {
    return this.referralsService.toggleCodeStatus(id, req.user.userId || req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('leads')
  getLeads(@Request() req) {
    return this.referralsService.getInfluencerLeads(req.user.userId || req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('commissions')
  getCommissions(@Request() req) {
    return this.referralsService.getInfluencerCommissions(req.user.userId || req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('payouts')
  requestPayout(@Request() req, @Body() body: { amount: number }) {
    return this.referralsService.requestPayout(req.user.userId || req.user.id, body.amount);
  }

  @UseGuards(JwtAuthGuard)
  @Get('payouts')
  getPayouts(@Request() req) {
    return this.referralsService.getInfluencerPayouts(req.user.userId || req.user.id);
  }
}
