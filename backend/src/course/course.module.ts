import { Module } from '@nestjs/common';
import { CourseService } from './course.service';
import { CourseController } from './course.controller';
import { AuditModule } from '../audit/audit.module';
import { BunnyModule } from '../bunny/bunny.module';

@Module({
  imports: [AuditModule, BunnyModule],
  controllers: [CourseController],
  providers: [CourseService],
})
export class CourseModule {}
