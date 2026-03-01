import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { StudyAbroadService } from './study-abroad.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { Role } from '@prisma/client';
import { AuditLogService, AuditAction } from '../audit/audit-log.service';
import {
  CreateStudyAbroadLeadDto,
  UpdateStudyAbroadLeadDto,
  CreateDestinationDto,
  UpdateDestinationDto,
  CreateProgramDto,
  UpdateProgramDto,
  CreateConversionDto,
} from './dto';

@Controller('study-abroad')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class StudyAbroadController {
  constructor(
    private readonly studyAbroadService: StudyAbroadService,
    private readonly auditLogService: AuditLogService,
  ) {}

  // ===== PUBLIC ENDPOINTS - LEADS =====

  @Post('leads')
  @Public()
  @HttpCode(HttpStatus.CREATED)
  async createLead(@Body() dto: CreateStudyAbroadLeadDto) {
    return this.studyAbroadService.createLead(dto);
  }

  @Get('destinations')
  @Public()
  async getDestinations() {
    return this.studyAbroadService.getAllDestinations();
  }

  @Get('destinations/:id')
  @Public()
  async getDestinationById(@Param('id') id: string) {
    return this.studyAbroadService.getDestinationById(id);
  }

  @Get('destinations/:id/programs')
  @Public()
  async getProgramsByDestination(@Param('id') destinationId: string) {
    return this.studyAbroadService.getProgramsByDestination(destinationId);
  }

  @Get('programs/:id')
  @Public()
  async getProgramById(@Param('id') id: string) {
    return this.studyAbroadService.getProgramById(id);
  }

  // ===== ADMIN ENDPOINTS - LEADS =====

  @Get('admin/leads')
  @RequirePermissions('view:leads')
  async getAllLeads(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
  ) {
    return this.studyAbroadService.getAllLeads(
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 20,
      status,
    );
  }

  @Get('admin/leads/:id')
  @RequirePermissions('view:leads')
  async getLeadById(@Param('id') id: string) {
    return this.studyAbroadService.getLeadById(id);
  }

  @Patch('admin/leads/:id')
  @RequirePermissions('manage:leads')
  async updateLead(
    @Param('id') id: string,
    @Body() dto: UpdateStudyAbroadLeadDto,
    @Request() req: any,
  ) {
    const result = await this.studyAbroadService.updateLead(id, dto);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_STUDY_ABROAD_LEAD,
      resource: 'StudyAbroadLead',
      resourceId: id,
      details: `Updated lead status to ${dto.status}`,
    });

    return result;
  }

  @Delete('admin/leads/:id')
  @RequirePermissions('manage:leads')
  async deleteLead(@Param('id') id: string, @Request() req: any) {
    const result = await this.studyAbroadService.deleteLead(id);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.DELETE_STUDY_ABROAD_LEAD,
      resource: 'StudyAbroadLead',
      resourceId: id,
      details: 'Deleted study abroad lead',
    });

    return result;
  }

  @Get('admin/leads-stats')
  @RequirePermissions('view:leads')
  async getLeadStats() {
    return this.studyAbroadService.getLeadStats();
  }

  // ===== ADMIN ENDPOINTS - DESTINATIONS =====

  @Post('admin/destinations')
  @RequirePermissions('manage:courses') // Or dedicated destination permission
  @HttpCode(HttpStatus.CREATED)
  async createDestination(
    @Body() dto: CreateDestinationDto,
    @Request() req: any,
  ) {
    const result = await this.studyAbroadService.createDestination(dto);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.CREATE_STUDY_ABROAD_DESTINATION,
      resource: 'StudyAbroadDestination',
      resourceId: result.id,
      details: `Created destination: ${dto.country}`,
    });

    return result;
  }

  @Get('admin/destinations')
  @RequirePermissions('view:courses')
  async getAllDestinationsAdmin(
    @Query('includeInactive') includeInactive?: string,
  ) {
    return this.studyAbroadService.getAllDestinations(
      includeInactive === 'true',
    );
  }

  @Patch('admin/destinations/:id')
  @RequirePermissions('manage:courses')
  async updateDestination(
    @Param('id') id: string,
    @Body() dto: UpdateDestinationDto,
    @Request() req: any,
  ) {
    const result = await this.studyAbroadService.updateDestination(id, dto);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_STUDY_ABROAD_DESTINATION,
      resource: 'StudyAbroadDestination',
      resourceId: id,
      details: `Updated destination: ${result.country}`,
    });

    return result;
  }

  @Delete('admin/destinations/:id')
  @RequirePermissions('manage:courses')
  async deleteDestination(@Param('id') id: string, @Request() req: any) {
    const result = await this.studyAbroadService.deleteDestination(id);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.DELETE_STUDY_ABROAD_DESTINATION,
      resource: 'StudyAbroadDestination',
      resourceId: id,
      details: 'Deleted destination',
    });

    return result;
  }

  @Get('admin/destination-stats')
  @RequirePermissions('view:courses')
  async getDestinationStats() {
    return this.studyAbroadService.getDestinationStats();
  }

  @Get('admin/destinations/:id/leads')
  @RequirePermissions('view:leads')
  async getLeadsByDestination(@Param('id') destinationId: string) {
    return this.studyAbroadService.getLeadsByDestination(destinationId);
  }

  // ===== ADMIN ENDPOINTS - PROGRAMS =====

  @Post('admin/programs')
  @RequirePermissions('manage:courses')
  @HttpCode(HttpStatus.CREATED)
  async createProgram(@Body() dto: CreateProgramDto, @Request() req: any) {
    const result = await this.studyAbroadService.createProgram(dto);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.CREATE_STUDY_ABROAD_PROGRAM,
      resource: 'StudyAbroadProgram',
      resourceId: result.id,
      details: `Created program: ${dto.programName}`,
    });

    return result;
  }

  @Patch('admin/programs/:id')
  @RequirePermissions('manage:courses')
  async updateProgram(
    @Param('id') id: string,
    @Body() dto: UpdateProgramDto,
    @Request() req: any,
  ) {
    const result = await this.studyAbroadService.updateProgram(id, dto);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_STUDY_ABROAD_PROGRAM,
      resource: 'StudyAbroadProgram',
      resourceId: id,
      details: `Updated program: ${result.programName}`,
    });

    return result;
  }

  @Delete('admin/programs/:id')
  @RequirePermissions('manage:courses')
  async deleteProgram(@Param('id') id: string, @Request() req: any) {
    const result = await this.studyAbroadService.deleteProgram(id);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.DELETE_STUDY_ABROAD_PROGRAM,
      resource: 'StudyAbroadProgram',
      resourceId: id,
      details: 'Deleted program',
    });

    return result;
  }

  // ===== ADMIN ENDPOINTS - CONVERSIONS =====

  @Post('admin/conversions')
  @RequirePermissions('manage:leads')
  @HttpCode(HttpStatus.CREATED)
  async createConversion(
    @Body() dto: CreateConversionDto,
    @Request() req: any,
  ) {
    const result = await this.studyAbroadService.createConversion(
      dto.leadId,
      dto.destinationId,
      dto.notes,
    );

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.CREATE_STUDY_ABROAD_CONVERSION,
      resource: 'StudyAbroadConversion',
      resourceId: result.id,
      details: `Created conversion for lead: ${dto.leadId}`,
    });

    return result;
  }

  @Get('admin/conversions/:leadId')
  @RequirePermissions('view:leads')
  async getConversionsByLead(@Param('leadId') leadId: string) {
    return this.studyAbroadService.getConversionsByLead(leadId);
  }
}
