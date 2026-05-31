import { Controller, Get, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { InstitutionService } from './institution.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Public } from '../auth/decorators/public.decorator';

@Controller('institution')
export class InstitutionController {
  constructor(private readonly institutionService: InstitutionService) {}

  // Public routes — no auth required
  @Public()
  @Get('public')
  async getPublicInstitutions() {
    return this.institutionService.getPublicInstitutions();
  }

  @Public()
  @Get('public/:userId')
  async getPublicInstitutionById(@Param('userId') userId: string) {
    return this.institutionService.getPublicInstitutionById(userId);
  }

  // Authenticated institution routes
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTITUTION')
  @Get('profile')
  async getProfile(@Request() req) {
    return this.institutionService.getProfile(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTITUTION')
  @Put('profile')
  async updateProfile(@Request() req, @Body() body: any) {
    return this.institutionService.updateProfile(req.user.id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTITUTION')
  @Get('stats')
  async getStats(@Request() req) {
    return this.institutionService.getStats(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTITUTION')
  @Get('my-courses')
  async getMyCourses(@Request() req) {
    return this.institutionService.getMyCourses(req.user.id);
  }
}
