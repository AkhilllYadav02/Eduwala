import {
  Controller,
  Get,
  Delete,
  Param,
  UseGuards,
  Patch,
  Body,
  Query,
  Request,
  Post,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { Role } from '@prisma/client';
import { AuditLogService, AuditAction } from '../audit/audit-log.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly auditLogService: AuditLogService,
  ) { }

  @Get('stats')
  @RequirePermissions('view:revenue')
  getStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('users')
  @RequirePermissions('view:users')
  getUsers(@Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.adminService.getAllUsers(
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 20,
    );
  }

  @Get('users/:id')
  @RequirePermissions('view:users')
  getUserById(@Param('id') id: string) {
    return this.adminService.getUserById(id);
  }

  @Get('demographics')
  @RequirePermissions('view:users')
  getDemographics() {
    return this.adminService.getUserDemographics();
  }

  @Post('users/bulk-delete')
  @RequirePermissions('manage:users')
  async deleteBulkUsers(@Body() body: { ids: string[] }, @Request() req: any) {
    const result = await this.adminService.deleteBulkUsers(body.ids);

    // Log the action for each deleted user
    await Promise.all(body.ids.map(id =>
      this.auditLogService.log({
        adminId: req.user?.sub,
        action: AuditAction.DELETE_USER,
        resource: 'User',
        resourceId: id,
        status: 'SUCCESS',
        request: req,
      })
    ));

    return result;
  }

  @Delete('users/:id')
  @RequirePermissions('manage:users')
  async deleteUser(@Param('id') id: string, @Request() req: any) {
    const result = await this.adminService.deleteUser(id);

    // Log the action
    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.DELETE_USER,
      resource: 'User',
      resourceId: id,
      status: 'SUCCESS',
      request: req,
    });

    return result;
  }

  @Patch('users/:id/role')
  @RequirePermissions('manage:roles')
  async updateUserRole(
    @Param('id') id: string,
    @Body() body: { role: Role },
    @Request() req: any,
  ) {
    const result = await this.adminService.updateUserRole(id, body.role);

    // Log the action
    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_USER,
      resource: 'User',
      resourceId: id,
      changes: { after: { role: body.role } },
      status: 'SUCCESS',
      request: req,
    });

    return result;
  }

  @Get('users/churn/analysis')
  @RequirePermissions('view:users')
  getChurnAnalysis() {
    return this.adminService.getUserChurnAnalysis();
  }
}
