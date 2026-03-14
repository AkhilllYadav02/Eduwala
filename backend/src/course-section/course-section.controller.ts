import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { CourseSectionService } from './course-section.service';
import {
  CreateCourseSectionDto,
  UpdateCourseSectionDto,
  CreateLessonDto,
  UpdateLessonDto,
} from './course-section.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';

@Controller('courses')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Roles('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN')
@RequirePermissions('view:courses')
export class CourseSectionController {
  constructor(private readonly sectionService: CourseSectionService) {}

  @Get(':courseId/sections')
  getSections(@Param('courseId') courseId: string) {
    return this.sectionService.findSectionsByCourse(courseId);
  }

  @Get('sections/:id')
  getSection(@Param('id') id: string) {
    return this.sectionService.findSectionById(id);
  }

  @Post('sections')
  @RequirePermissions('manage:courses')
  createSection(@Body() dto: CreateCourseSectionDto) {
    return this.sectionService.createSection(dto);
  }

  @Patch('sections/:id')
  @RequirePermissions('manage:courses')
  updateSection(@Param('id') id: string, @Body() dto: UpdateCourseSectionDto) {
    return this.sectionService.updateSection(id, dto);
  }

  @Delete('sections/:id')
  @RequirePermissions('manage:courses')
  removeSection(@Param('id') id: string) {
    return this.sectionService.removeSection(id);
  }

  @Get('sections/:sectionId/lessons')
  getLessons(@Param('sectionId') sectionId: string) {
    return this.sectionService.findLessonsBySection(sectionId);
  }

  @Get('lessons/:id')
  getLesson(@Param('id') id: string) {
    return this.sectionService.findLessonById(id);
  }

  @Post('lessons')
  @RequirePermissions('manage:courses')
  createLesson(@Body() dto: CreateLessonDto) {
    return this.sectionService.createLesson(dto);
  }

  @Patch('lessons/:id')
  @RequirePermissions('manage:courses')
  updateLesson(@Param('id') id: string, @Body() dto: UpdateLessonDto) {
    return this.sectionService.updateLesson(id, dto);
  }

  @Delete('lessons/:id')
  @RequirePermissions('manage:courses')
  removeLesson(@Param('id') id: string) {
    return this.sectionService.removeLesson(id);
  }
}
