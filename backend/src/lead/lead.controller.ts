import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { LeadService } from './lead.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('lead')
export class LeadController {
  constructor(private readonly leadService: LeadService) {}

  @Post()
  async create(@Body() body: any) {
    return this.leadService.create(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTITUTION')
  @Get('my-leads')
  async getMyLeads(@Request() req) {
    return this.leadService.findByInstitution(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTITUTION')
  @Put(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Request() req,
    @Body() body: { status: string },
  ) {
    return this.leadService.updateStatus(id, req.user.id, body.status);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin/all')
  async getAllLeads() {
    return this.leadService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put('admin/:id/status')
  async updateLeadStatus(
    @Param('id') id: string,
    @Body() body: { status: string },
  ) {
    return this.leadService.updateStatusByAdmin(id, body.status);
  }
}
