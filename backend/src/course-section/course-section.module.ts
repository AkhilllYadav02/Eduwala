import { Module } from '@nestjs/common';
import { CourseSectionController } from './course-section.controller';
import { CourseSectionService } from './course-section.service';
import { PrismaModule } from '../prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CourseSectionController],
  providers: [CourseSectionService],
  exports: [CourseSectionService],
})
export class CourseSectionModule {}
