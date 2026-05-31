import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':id')
  getProfile(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async updateProfile(
    @Param('id') id: string,
    @Body() data: UpdateUserDto,
    @Request() req,
  ) {
    // Ensure user can only update their own profile unless they are admin
    // Note: Ideally, we should use a custom decorator or guard for ownership,
    // but for now, we'll check id against the request user.
    if (req.user.id !== id && req.user.role !== 'ADMIN') {
      throw new UnauthorizedException('You can only update your own profile');
    }
    return this.usersService.update(id, data);
  }

  @Get(':id/stats')
  getStudentStats(@Param('id') id: string) {
    return this.usersService.getStudentStats(id);
  }

  @Get(':id/enrolled-courses')
  getEnrolledCourses(@Param('id') id: string) {
    return this.usersService.getEnrolledCourses(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/course-progress/:courseId')
  async updateCourseProgress(
    @Param('id') id: string,
    @Param('courseId') courseId: string,
    @Body() body: { progressPercent: number },
    @Request() req,
  ) {
    if (req.user.id !== id && req.user.role !== 'ADMIN') {
      throw new UnauthorizedException('You can only update your own progress');
    }
    return this.usersService.upsertCourseProgress(
      id,
      courseId,
      body.progressPercent,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/video-progress/:videoId')
  async updateVideoProgress(
    @Param('id') id: string,
    @Param('videoId') videoId: string,
    @Body() body: { progressPercent: number },
    @Request() req,
  ) {
    if (req.user.id !== id && req.user.role !== 'ADMIN') {
      throw new UnauthorizedException('You can only update your own progress');
    }
    return this.usersService.upsertVideoProgress(
      id,
      videoId,
      body.progressPercent,
    );
  }
  @UseGuards(JwtAuthGuard)
  @Post(':id/enroll/:courseId')
  async enrollCourse(
    @Param('id') id: string,
    @Param('courseId') courseId: string,
    @Request() req,
  ) {
    if (req.user.id !== id && req.user.role !== 'ADMIN') {
      throw new UnauthorizedException('You can only enroll yourself');
    }
    return this.usersService.enrollCourse(id, courseId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/courses/:courseId/module-completions')
  async getModuleCompletions(
    @Param('id') id: string,
    @Param('courseId') courseId: string,
    @Request() req,
  ) {
    if (req.user.id !== id && req.user.role !== 'ADMIN') {
      throw new UnauthorizedException('Access denied');
    }
    const completedModuleIds = await this.usersService.getModuleCompletions(id, courseId);
    return { completedModuleIds };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/modules/:moduleId/complete')
  async markModuleComplete(
    @Param('id') id: string,
    @Param('moduleId') moduleId: string,
    @Request() req,
  ) {
    if (req.user.id !== id && req.user.role !== 'ADMIN') {
      throw new UnauthorizedException('You can only mark your own modules as complete');
    }
    try {
      const result = await this.usersService.markModuleComplete(id, moduleId);
      return result;
    } catch (error: any) {
      if (error.message === 'Module not found') throw new NotFoundException(error.message);
      if (error.message === 'User is not enrolled in this course') throw new BadRequestException(error.message);
      throw error;
    }
  }
}
