import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Delete,
  Param,
  UseGuards,
  Request,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { VideoLibraryService } from './video-library.service';
import { BunnyService } from '../bunny/bunny.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { Role } from '@prisma/client';
import { CreateVideoDto } from './dto/create-video.dto';

@Controller('video-library')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class VideoLibraryController {
  constructor(
    private readonly videoLibraryService: VideoLibraryService,
    private readonly bunnyService: BunnyService,
  ) {}

  @Post()
  @RequirePermissions('manage:courses')
  create(@Body() createVideoDto: CreateVideoDto) {
    return this.videoLibraryService.create(createVideoDto);
  }

  @Get()
  findAll() {
    return this.videoLibraryService.findAll();
  }

  @Get('courses')
  @RequirePermissions('manage:courses')
  getCoursesWithModules() {
    return this.videoLibraryService.getCoursesWithModules();
  }

  /**
   * GET /video-library/:id/url
   * Returns the video URL only if the requesting user is enrolled in the course
   * that contains this video (or is an admin).
   */
  @Get(':id/url')
  async getStreamUrl(@Param('id') id: string, @Request() req: any) {
    const video = await this.videoLibraryService.findOneWithCourse(id);
    if (!video) throw new NotFoundException('Video not found');

    const userId = req.user?.id || req.user?.sub;
    const userRole = req.user?.role;

    // Admins can always access
    if (userRole === 'ADMIN') {
      const url = this.bunnyService.isBunnyPath(video.url)
        ? this.bunnyService.generateSignedUrl(video.url)
        : video.url;
      return { url };
    }

    const courseId = video.module?.course?.id;
    if (!courseId) throw new ForbiddenException('Video is not associated with a course');

    const isEnrolled = await this.videoLibraryService.isEnrolled(userId, courseId);
    if (!isEnrolled) throw new ForbiddenException('Purchase this course to watch the video');

    const url = this.bunnyService.isBunnyPath(video.url)
      ? this.bunnyService.generateSignedUrl(video.url)
      : video.url;
    return { url };
  }

  @Patch(':id/preview')
  @RequirePermissions('manage:courses')
  togglePreview(@Param('id') id: string, @Body() body: { isPreview: boolean }) {
    return this.videoLibraryService.togglePreview(id, body.isPreview);
  }

  @Delete(':id')
  @RequirePermissions('manage:courses')
  remove(@Param('id') id: string) {
    return this.videoLibraryService.remove(id);
  }
}
