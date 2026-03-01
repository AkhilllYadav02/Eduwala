import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { BlogService } from './blog.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { Role } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';

@Controller('blog')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  // Public endpoints
  @Public()
  @Get()
  findAllPublished() {
    return this.blogService.findAllPublished();
  }

  @Public()
  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.blogService.findBySlug(slug);
  }

  @Public()
  @Get('category/:category')
  findByCategory(@Param('category') category: string) {
    return this.blogService.findByCategory(category);
  }

  // Admin endpoints
  @Get('admin/all')
  @RequirePermissions('manage:blog')
  findAll() {
    return this.blogService.findAll();
  }

  @Get(':id')
  @RequirePermissions('view:courses') // Assuming blog viewing by admin is course-related or general admin
  findOne(@Param('id') id: string) {
    return this.blogService.findOne(id);
  }

  @Post()
  @RequirePermissions('manage:blog')
  create(@Body() createBlogDto: CreateBlogDto) {
    return this.blogService.create(createBlogDto);
  }

  @Patch(':id')
  @RequirePermissions('manage:blog')
  update(@Param('id') id: string, @Body() updateBlogDto: UpdateBlogDto) {
    return this.blogService.update(id, updateBlogDto);
  }

  @Patch(':id/toggle-publish')
  @RequirePermissions('manage:blog')
  togglePublish(@Param('id') id: string) {
    return this.blogService.togglePublish(id);
  }

  @Delete(':id')
  @RequirePermissions('manage:blog')
  remove(@Param('id') id: string) {
    return this.blogService.remove(id);
  }
}
