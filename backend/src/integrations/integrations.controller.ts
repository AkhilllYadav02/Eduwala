import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { IntegrationsService } from './integrations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { AuditLogService, AuditAction } from '../audit/audit-log.service';

@Controller('admin/integrations')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@RequirePermissions('manage:integrations')
export class IntegrationsController {
  constructor(
    private readonly integrationsService: IntegrationsService,
    private readonly auditLogService: AuditLogService,
  ) {}

  @Get()
  findAll() {
    return this.integrationsService.findAll();
  }

  @Get(':slug/config')
  async getSecrets(@Param('slug') slug: string) {
    return this.integrationsService.getSecrets(slug);
  }

  @Patch(':slug/config')
  async updateSecrets(
    @Param('slug') slug: string,
    @Body() body: any,
    @Request() req: any,
  ) {
    const result = await this.integrationsService.updateSecrets(slug, body);
    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_SETTINGS,
      resource: 'IntegrationConfig',
      resourceId: slug,
      changes: { after: 'REDACTED' }, // Don't log actual secrets
      status: 'SUCCESS',
      request: req,
    });
    return result;
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.integrationsService.findOne(id);
  }

  @Post()
  async create(@Body() body: any, @Request() req: any) {
    const result = await this.integrationsService.create(body);
    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_SETTINGS, // Default to generic settings if specific action doesn't exist
      resource: 'Integration',
      resourceId: result.id,
      changes: { after: body },
      status: 'SUCCESS',
      request: req,
    });
    return result;
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() body: any,
    @Request() req: any,
  ) {
    const result = await this.integrationsService.update(id, body);
    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_SETTINGS,
      resource: 'Integration',
      resourceId: id,
      changes: { after: body },
      status: 'SUCCESS',
      request: req,
    });
    return result;
  }

  @Patch(':id/toggle')
  async toggleActive(@Param('id') id: string, @Request() req: any) {
    const result = await this.integrationsService.toggleActive(id);
    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_SETTINGS,
      resource: 'Integration',
      resourceId: id,
      details: 'Toggled active status',
      status: 'SUCCESS',
      request: req,
    });
    return result;
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req: any) {
    const result = await this.integrationsService.remove(id);
    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_SETTINGS,
      resource: 'Integration',
      resourceId: id,
      status: 'SUCCESS',
      request: req,
    });
    return result;
  }
}
