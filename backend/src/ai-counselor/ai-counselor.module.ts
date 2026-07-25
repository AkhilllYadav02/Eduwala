import { Module } from '@nestjs/common';
import { AiCounselorController } from './ai-counselor.controller';
import { AiCounselorService } from './ai-counselor.service';
import { PrismaModule } from '../prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AiCounselorController],
  providers: [AiCounselorService],
  exports: [AiCounselorService],
})
export class AiCounselorModule {}
