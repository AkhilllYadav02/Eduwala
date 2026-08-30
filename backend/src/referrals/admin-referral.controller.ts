import { Controller, Get, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ReferralsService } from './referrals.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
// import { RolesGuard } from '../roles/roles.guard'; // Ideally, add role protection
// import { Roles } from '../roles/roles.decorator';

@Controller('admin/referrals')
export class AdminReferralController {
  constructor(private readonly referralsService: ReferralsService) {}

  @UseGuards(JwtAuthGuard)
  // @Roles('ADMIN')
  @Get('influencers')
  getInfluencers() {
    return this.referralsService.getAllInfluencers();
  }

  @UseGuards(JwtAuthGuard)
  @Patch('influencers/:userId/status')
  updateInfluencerStatus(@Param('userId') userId: string, @Body() body: { status: string }) {
    return this.referralsService.updateInfluencerStatus(userId, body.status);
  }

  @UseGuards(JwtAuthGuard)
  @Get('commissions')
  getCommissions() {
    return this.referralsService.getAllCommissions();
  }

  @UseGuards(JwtAuthGuard)
  @Patch('commissions/:id/status')
  updateCommissionStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.referralsService.updateCommissionStatus(id, body.status);
  }

  @UseGuards(JwtAuthGuard)
  @Get('payouts')
  getPayouts() {
    return this.referralsService.getAllPayouts();
  }

  @UseGuards(JwtAuthGuard)
  @Patch('payouts/:id/status')
  updatePayoutStatus(@Param('id') id: string, @Body() body: { status: string; adminNote?: string; transactionId?: string }) {
    return this.referralsService.updatePayoutStatus(id, body.status, body.adminNote, body.transactionId);
  }
}
