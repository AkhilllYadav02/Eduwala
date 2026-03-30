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
import { AnalyticsService } from '../analytics/analytics.service';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly auditLogService: AuditLogService,
    private readonly analyticsService: AnalyticsService,
  ) {}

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

  @Post('users')
  @RequirePermissions('manage:users')
  async createUser(
    @Body()
    body: { email: string; password: string; name?: string; role?: string },
    @Request() req: any,
  ) {
    const result = await this.adminService.createUser(body as any);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.CREATE_USER,
      resource: 'User',
      resourceId: result.id,
      changes: { after: { email: result.email, role: result.role } },
      status: 'SUCCESS',
      request: req,
    });

    return result;
  }

  @Post('users/bulk-delete')
  @RequirePermissions('manage:users')
  async deleteBulkUsers(@Body() body: { ids: string[] }, @Request() req: any) {
    const result = await this.adminService.deleteBulkUsers(body.ids);

    // Log the action for each deleted user
    await Promise.all(
      body.ids.map((id) =>
        this.auditLogService.log({
          adminId: req.user?.sub,
          action: AuditAction.DELETE_USER,
          resource: 'User',
          resourceId: id,
          status: 'SUCCESS',
          request: req,
        }),
      ),
    );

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

  @Patch('users/:id')
  @RequirePermissions('manage:users')
  async updateUser(
    @Param('id') id: string,
    @Body() body: { name?: string; email?: string },
    @Request() req: any,
  ) {
    const result = await this.adminService.updateUser(id, body);

    // Log the action
    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_USER,
      resource: 'User',
      resourceId: id,
      changes: { after: body },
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

  // ==================== Staff Provisioning (Admin) ====================

  /**
   * Create a staff member with email + password.
   * Role must be non-STUDENT. Password is provided by the admin and shared with the staff member.
   */
  @Post('staff')
  @RequirePermissions('manage:users')
  async createStaff(
    @Body()
    body: {
      name: string;
      email: string;
      password: string;
      role: Role;
    },
    @Request() req: any,
  ) {
    const staffRoles: Role[] = [Role.ADMIN, Role.MARKETING_MANAGER];

    if (!staffRoles.includes(body.role)) {
      throw new Error('Role must be a staff role (non-STUDENT)');
    }

    const result = await this.adminService.createUser(body);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.CREATE_USER,
      resource: 'User',
      resourceId: result.id,
      changes: { after: { email: result.email, role: result.role } },
      status: 'SUCCESS',
      request: req,
    });

    return result;
  }

  /**
   * Reset a staff member's password.
   * Restricted to admins only.
   */
  @Patch('staff/:id/reset-password')
  @RequirePermissions('manage:users')
  async resetStaffPassword(
    @Param('id') id: string,
    @Body() body: { newPassword: string },
    @Request() req: any,
  ) {
    const result = await this.adminService.resetUserPassword(
      id,
      body.newPassword,
    );

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_USER,
      resource: 'User',
      resourceId: id,
      changes: { after: { passwordReset: true } },
      status: 'SUCCESS',
      request: req,
    });

    return result;
  }
  @Get('institutions')
  @RequirePermissions('view:users')
  getInstitutions(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.adminService.getAllInstitutions(
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 20,
    );
  }

  @Get('institutions/:id')
  @RequirePermissions('view:users')
  getInstitutionById(@Param('id') id: string) {
    return this.adminService.getInstitutionByUserId(id);
  }

  @Patch('institutions/:id/profile')
  @RequirePermissions('manage:users')
  async updateInstitutionProfile(
    @Param('id') id: string,
    @Body() body: any,
    @Request() req: any,
  ) {
    const result = await this.adminService.updateInstitutionProfile(id, body);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_USER,
      resource: 'InstitutionProfile',
      resourceId: id,
      changes: { after: body },
      status: 'SUCCESS',
      request: req,
    });

    return result;
  }

  @Get('courses/pending-institutional')
  @RequirePermissions('view:courses')
  getPendingInstitutionCourses(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.adminService.getPendingInstitutionCourses(
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 20,
    );
  }

  @Patch('courses/:id/approve')
  @RequirePermissions('manage:courses')
  async approveInstitutionCourse(
    @Param('id') id: string,
    @Body() body: { creditReward?: number; publish?: boolean },
    @Request() req: any,
  ) {
    const result = await this.adminService.approveInstitutionCourse(id, body);

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_COURSE,
      resource: 'Course',
      resourceId: id,
      changes: {
        after: {
          isApproved: true,
          published: body.publish ?? true,
          creditReward: body.creditReward,
        },
      },
      status: 'SUCCESS',
      request: req,
    });

    return result;
  }

  @Get('alerts')
  @Roles(Role.ADMIN)
  getAlerts() {
    return this.analyticsService.getAlerts();
  }
}
