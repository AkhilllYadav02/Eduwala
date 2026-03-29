import { Controller, Get, Put, Body, UseGuards, Request } from '@nestjs/common';
import { InstitutionService } from './institution.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('institution')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('INSTITUTION')
export class InstitutionController {
  constructor(private readonly institutionService: InstitutionService) {}

  @Get('profile')
  async getProfile(@Request() req) {
    return this.institutionService.getProfile(req.user.id);
  }

  @Put('profile')
  async updateProfile(@Request() req, @Body() body: any) {
    return this.institutionService.updateProfile(req.user.id, body);
  }

  @Get('stats')
  async getStats(@Request() req) {
    return this.institutionService.getStats(req.user.id);
  }

  @Get('my-courses')
  async getMyCourses(@Request() req) {
    return this.institutionService.getMyCourses(req.user.id);
  }
}
