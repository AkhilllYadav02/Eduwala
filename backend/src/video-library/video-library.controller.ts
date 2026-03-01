import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Param,
  UseGuards,
} from '@nestjs/common';
import { VideoLibraryService } from './video-library.service';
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
  constructor(private readonly videoLibraryService: VideoLibraryService) {}

  @Post()
  @RequirePermissions('manage:courses')
  create(@Body() createVideoDto: CreateVideoDto) {
    return this.videoLibraryService.create(createVideoDto);
  }

  @Get()
  findAll() {
    return this.videoLibraryService.findAll();
  }

  @Delete(':id')
  @RequirePermissions('manage:courses')
  remove(@Param('id') id: string) {
    return this.videoLibraryService.remove(id);
  }
}
