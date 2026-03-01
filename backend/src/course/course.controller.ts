import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CourseService } from './course.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { Role } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateCourseDto } from './dto/create-course.dto';
import { AuditLogService, AuditAction } from '../audit/audit-log.service';

@Controller('course')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class CourseController {
  constructor(
    private readonly courseService: CourseService,
    private readonly auditLogService: AuditLogService,
  ) {}

  @Post()
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN')
  @RequirePermissions('manage:courses')
  async create(@Body() createCourseDto: CreateCourseDto, @Request() req: any) {
    const result = await this.courseService.create(createCourseDto);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.CREATE_COURSE,
      resource: 'Course',
      resourceId: result.id,
      changes: { after: createCourseDto },
      status: 'SUCCESS',
      request: req,
    });

    return result;
  }

  @Public()
  @Get()
  findAll(@Query('publishedOnly') publishedOnly: string) {
    return this.courseService.findAll(publishedOnly === 'true');
  }

  @Get('admin/analytics')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN', 'MARKETING_MANAGER')
  @RequirePermissions('view:courses')
  getAnalytics() {
    return this.courseService.getAnalytics();
  }

  @Get('admin/video-engagement')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN')
  @RequirePermissions('view:courses')
  getVideoEngagement() {
    return this.courseService.getVideoEngagement();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.courseService.findOne(id);
  }

  @Patch(':id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN')
  @RequirePermissions('manage:courses')
  async update(
    @Param('id') id: string,
    @Body() updateCourseDto: any,
    @Request() req: any,
  ) {
    const result = await this.courseService.update(id, updateCourseDto);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_COURSE,
      resource: 'Course',
      resourceId: id,
      changes: { after: updateCourseDto },
      status: 'SUCCESS',
      request: req,
    });

    return result;
  }

  @Delete(':id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN')
  @RequirePermissions('manage:courses')
  async remove(@Param('id') id: string, @Request() req: any) {
    const result = await this.courseService.remove(id);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.DELETE_COURSE,
      resource: 'Course',
      resourceId: id,
      status: 'SUCCESS',
      request: req,
    });

    return result;
  }
}
