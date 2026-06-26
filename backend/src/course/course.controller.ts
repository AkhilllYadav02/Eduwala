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
import { JwtService } from '@nestjs/jwt';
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
    private readonly jwtService: JwtService,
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
        videoUrl: createCourseDto.videoUrl ? this.bunnyService.extractBunnyPath(createCourseDto.videoUrl) : createCourseDto.videoUrl,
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
  findAll(
    @Query('publishedOnly') publishedOnly: string,
    @Query('isFeatured') isFeatured: string,
  ) {
    return this.courseService.findAll(
      publishedOnly === 'true',
      isFeatured === 'true',
    );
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
  async findOne(@Param('id') id: string, @Request() req: any) {
    let userId: string | null = null;
    let userRole: string | null = null;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const decoded = this.jwtService.verify(token);
        userId = decoded.sub;
        userRole = decoded.role;
      } catch (error) {
        console.warn('⚠️ [CourseController] Failed to verify JWT token in findOne:', error.message);
      }
    }

    const course = await this.courseService.findOne(id);
    if (!course) return null;

    let canAccessAllVideos = false;
    if (userId) {
      if (userRole === 'ADMIN') {
        canAccessAllVideos = true;
      } else if (userRole === 'INSTITUTION' && course.institutionId === userId) {
        canAccessAllVideos = true;
      } else {
        const enrollment = await this.courseService.checkEnrollment(userId, id);
        if (enrollment) {
          canAccessAllVideos = true;
        }
      }
    }

    return {
      ...course,
      // Course-level preview video: signed for ALL visitors (public autoplay)
      videoUrl: course.videoUrl && this.bunnyService.isBunnyPath(course.videoUrl)
        ? this.bunnyService.generateSignedUrl(course.videoUrl)
        : course.videoUrl,
      modules: course.modules.map((mod: any) => ({
        ...mod,
        videos: mod.videos.map((video: any) => ({
          ...video,
          // Module videos require purchase/enrollment — no free preview of lesson content
          url: canAccessAllVideos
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
    const updateData = { ...updateCourseDto };
    if (updateData.videoUrl) {
      updateData.videoUrl = this.bunnyService.extractBunnyPath(updateData.videoUrl);
    }
    const result = await this.courseService.update(id, updateData);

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
        videoUrl: body.videoUrl ? this.bunnyService.extractBunnyPath(body.videoUrl) : body.videoUrl,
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

      const updateData = { ...body };
      if (updateData.videoUrl) {
        updateData.videoUrl = this.bunnyService.extractBunnyPath(updateData.videoUrl);
      }
      const result = await this.courseService.update(id, updateData);
      console.log('✅ [CourseController] Institution Update Success:', id);
      return result;
    } catch (error) {
      console.error('❌ [CourseController] Institution Update ERROR:', error);
      throw error;
    }
  }
}