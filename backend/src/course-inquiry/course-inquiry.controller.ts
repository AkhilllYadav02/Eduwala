import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CourseInquiryService } from './course-inquiry.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('course-inquiry')
export class CourseInquiryController {
  constructor(private readonly inquiryService: CourseInquiryService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Request() req, @Body() body: { courseId: string; data: any }) {
    return this.inquiryService.create(req.user.id, body.courseId, body.data);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('course/:courseId')
  async findByCourse(@Param('courseId') courseId: string) {
    return this.inquiryService.findByCourse(courseId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get()
  async findAll() {
    return this.inquiryService.findAll();
  }
}
