import { Module } from '@nestjs/common';
import { ReferralsService } from './referrals.service';
import { InfluencerController } from './influencer.controller';
import { AdminReferralController } from './admin-referral.controller';
import { TrackingController } from './tracking.controller';
import { PrismaModule } from '../prisma.module'; // Or wherever PrismaService is

@Module({
  imports: [PrismaModule],
  controllers: [InfluencerController, AdminReferralController, TrackingController],
  providers: [ReferralsService],
  exports: [ReferralsService],
})
export class ReferralsModule {}
