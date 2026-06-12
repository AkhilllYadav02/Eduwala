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
import { BunnyService } from '../bunny/bunny.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { Role } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateCourseDto } from './dto/create-course.dto';
import {
  InstitutionCreateCourseDto,
  InstitutionUpdateCourseDto,
} from './dto/institution-course.dto';
import { AuditLogService, AuditAction } from '../audit/audit-log.service';

@Controller('course')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class CourseController {
  constructor(
    private readonly courseService: CourseService,
    private readonly auditLogService: AuditLogService,
    private readonly bunnyService: BunnyService,
  ) {}

  @Post()
  @Roles('ADMIN')
  @RequirePermissions('manage:courses')
  async create(@Body() createCourseDto: CreateCourseDto, @Request() req: any) {
    try {
      console.log('📝 [CourseController] Admin Create Request:', {
        userId: req.user.id,
        payload: createCourseDto,
      });

      const result = await this.courseService.create({
        ...createCourseDto,
        type: createCourseDto.type || 'COURSE',
        isApproved: true,
      });

      await this.auditLogService.log({
        adminId: req.user?.sub,
        action: AuditAction.CREATE_COURSE,
        resource: 'Course',
        resourceId: result.id,
        changes: { after: createCourseDto },
        status: 'SUCCESS',
        request: req,
      });

      console.log('✅ [CourseController] Admin Create Success:', result.id);
      return result;
    } catch (error) {
      console.error('❌ [CourseController] Admin Create ERROR:', error);
      throw error;
    }
  }

  @Public()
  @Get()
  findAll(@Query('publishedOnly') publishedOnly: string) {
    return this.courseService.findAll(publishedOnly === 'true');
  }

  @Public()
  @Get('public/showcase')
  getInstitutionalShowcase() {
    return this.courseService.getInstitutionalShowcase();
  }

  @Get('admin/analytics')
  @Roles('ADMIN', 'MARKETING_MANAGER')
  @RequirePermissions('view:courses')
  getAnalytics() {
    return this.courseService.getAnalytics();
  }

  @Get('admin/video-engagement')
  @Roles('ADMIN')
  @RequirePermissions('view:courses')
  getVideoEngagement() {
    return this.courseService.getVideoEngagement();
  }

  @Get('admin/pending-institutional')
  @Roles('ADMIN')
  @RequirePermissions('view:courses')
  getPendingInstitutional(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.courseService.getPendingInstitutionalCourses(
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 20,
    );
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const course = await this.courseService.findOne(id);
    if (!course) return null;

    // For public view: null out non-preview URLs, sign preview Bunny URLs
    return {
      ...course,
      modules: course.modules.map((mod: any) => ({
        ...mod,
        videos: mod.videos.map((video: any) => ({
          ...video,
          url: video.isPreview
            ? (this.bunnyService.isBunnyPath(video.url)
                ? this.bunnyService.generateSignedUrl(video.url)
                : video.url)
            : null,
        })),
      })),
    };
  }

  @Patch(':id')
  @Roles('ADMIN')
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
  @Roles('ADMIN', 'INSTITUTION')
  @RequirePermissions('manage:courses')
  async remove(@Param('id') id: string, @Request() req: any) {
    if (req.user.role === 'INSTITUTION') {
      const course = await this.courseService.findOne(id);
      if (course?.institutionId !== req.user.id) {
        throw new Error('Unauthorized');
      }
    }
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

  @Get(':courseId/modules')
  @RequirePermissions('manage:courses')
  getModules(@Param('courseId') courseId: string) {
    return this.courseService.getModules(courseId);
  }

  @Post(':courseId/modules')
  @RequirePermissions('manage:courses')
  createModule(
    @Param('courseId') courseId: string,
    @Body() body: { title: string; description?: string },
  ) {
    return this.courseService.createModule(courseId, body.title, body.description);
  }

  @Patch(':courseId/modules/reorder')
  @RequirePermissions('manage:courses')
  reorderModules(
    @Param('courseId') courseId: string,
    @Body() body: { items: { id: string; orderNumber: number }[] },
  ) {
    return this.courseService.reorderModules(courseId, body.items);
  }

  @Patch(':courseId/modules/:moduleId')
  @RequirePermissions('manage:courses')
  updateModule(
    @Param('moduleId') moduleId: string,
    @Body() body: { title?: string; description?: string | null; isLocked?: boolean; orderNumber?: number },
  ) {
    return this.courseService.updateModule(moduleId, body);
  }

  @Delete(':courseId/modules/:moduleId')
  @RequirePermissions('manage:courses')
  deleteModule(@Param('moduleId') moduleId: string) {
    return this.courseService.deleteModule(moduleId);
  }

  @Post('institution')
  @Roles('INSTITUTION')
  async institutionCreate(
    @Body() body: InstitutionCreateCourseDto,
    @Request() req: any,
  ) {
    try {
      console.log('📝 [CourseController] Institution Create Request:', {
        userId: req.user.id,
        payload: body,
      });

      const result = await this.courseService.create({
        ...body,
        institutionId: req.user.id,
        published: false,
        isApproved: false,
        type: body.type || 'PROGRAM',
      });

      console.log(
        '✅ [CourseController] Institution Create Success:',
        result.id,
      );
      return result;
    } catch (error) {
      console.error('❌ [CourseController] Institution Create ERROR:', error);
      throw error;
    }
  }

  @Patch('institution/:id')
  @Roles('INSTITUTION')
  async institutionUpdate(
    @Param('id') id: string,
    @Body() body: InstitutionUpdateCourseDto,
    @Request() req: any,
  ) {
    try {
      console.log('📝 [CourseController] Institution Update Request:', {
        userId: req.user.id,
        courseId: id,
        payload: body,
      });

      const course = await this.courseService.findOne(id);
      if (!course || course.institutionId !== req.user.id) {
        console.error('❌ [CourseController] Update Unauthorized or Not Found');
        throw new Error('Unauthorized');
      }

      const result = await this.courseService.update(id, body);
      console.log('✅ [CourseController] Institution Update Success:', id);
      return result;
    } catch (error) {
      console.error('❌ [CourseController] Institution Update ERROR:', error);
      throw error;
    }
  }
}