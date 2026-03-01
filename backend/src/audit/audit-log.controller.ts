import { Controller, Get, UseGuards, Request, Query } from '@nestjs/common';
import { AuditLogService } from './audit-log.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';

@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class AuditLogController {
  constructor(private auditLogService: AuditLogService) {}

  /**
   * Get audit logs (admin only)
   */
  @Get('logs')
  @RequirePermissions('view:audit_logs')
  async getLogs(
    @Query('action') action?: string,
    @Query('resource') resource?: string,
    @Query('adminId') adminId?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.auditLogService.getLogs(
      {
        action,
        resource,
        adminId,
      },
      limit ? parseInt(limit) : 100,
      offset ? parseInt(offset) : 0,
    );
  }

  /**
   * Get audit logs for current admin
   */
  @Get('my-logs')
  async getMyLogs(
    @Request() req: any,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.auditLogService.getLogsForAdmin(
      req.user.sub,
      limit ? parseInt(limit) : 50,
      offset ? parseInt(offset) : 0,
    );
  }

  /**
   * Get audit summary statistics
   */
  @Get('summary')
  @RequirePermissions('view:audit_logs')
  async getSummary(@Query('adminId') adminId?: string) {
    return this.auditLogService.getSummary(adminId);
  }

  /**
   * Get summary for current admin
   */
  @Get('my-summary')
  async getMySummary(@Request() req: any) {
    return this.auditLogService.getSummary(req.user.sub);
  }
}
