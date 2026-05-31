import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  Res,
  UseGuards,
  Request,
} from '@nestjs/common';
import { Response } from 'express';
import { LeadService } from './lead.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Public } from '../auth/decorators/public.decorator';

@Controller('lead')
export class LeadController {
  constructor(private readonly leadService: LeadService) {}

  // Anyone can submit an enquiry — no login required
  @Public()
  @Post()
  async create(@Body() body: any) {
    return this.leadService.create(body);
  }

  // Institution routes
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTITUTION')
  @Get('my-leads')
  async getMyLeads(
    @Request() req,
    @Query('status') status?: string,
    @Query('courseId') courseId?: string,
  ) {
    return this.leadService.findByInstitution(req.user.id, { status, courseId });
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

  // Admin routes
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin/all')
  async getAllLeads(
    @Query('status') status?: string,
    @Query('institutionId') institutionId?: string,
    @Query('courseId') courseId?: string,
  ) {
    return this.leadService.findAll({ status, institutionId, courseId });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin/export')
  async exportLeads(
    @Query('institutionId') institutionId: string,
    @Query('status') status: string,
    @Res() res: Response,
  ) {
    const csv = await this.leadService.exportLeads({
      institutionId: institutionId || undefined,
      status: status || undefined,
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
    res.send(csv);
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

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put('admin/:id/eligibility')
  async updateEligibility(
    @Param('id') id: string,
    @Body() body: { eligibilityStatus: string },
  ) {
    return this.leadService.updateEligibility(id, body.eligibilityStatus);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put('admin/:id/remarks')
  async updateRemarks(
    @Param('id') id: string,
    @Body() body: { remarks: string },
  ) {
    return this.leadService.updateRemarks(id, body.remarks);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put('admin/:id/assign')
  async assignCounsellor(
    @Param('id') id: string,
    @Body() body: { assignedTo: string },
  ) {
    return this.leadService.assignCounsellor(id, body.assignedTo);
  }
}
