import { Module } from '@nestjs/common';
import { CourseInquiryService } from './course-inquiry.service';
import { CourseInquiryController } from './course-inquiry.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [CourseInquiryController],
  providers: [CourseInquiryService, PrismaService],
  exports: [CourseInquiryService],
})
export class CourseInquiryModule {}
