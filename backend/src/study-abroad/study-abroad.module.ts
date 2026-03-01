import { Module } from '@nestjs/common';
import { StudyAbroadService } from './study-abroad.service';
import { StudyAbroadController } from './study-abroad.controller';
import { PrismaModule } from '../prisma.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [PrismaModule, AuditModule],
  providers: [StudyAbroadService],
  controllers: [StudyAbroadController],
  exports: [StudyAbroadService],
})
export class StudyAbroadModule {}
