import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { RolesService } from './roles.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { IsArray, IsString } from 'class-validator';
import { Role } from '@prisma/client';
import { AuditLogService, AuditAction } from '../audit/audit-log.service';

class UpdateRolePermissionsDto {
  @IsArray()
  @IsString({ each: true })
  permissions: string[];
}

@Controller('admin/roles')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Roles(
  'ADMIN',
  'SUPER_ADMIN',
  'ACADEMIC_ADMIN',
  'MARKETING_MANAGER',
  'SALES_TEAM',
  'SUPPORT_TEAM',
)
@RequirePermissions('manage:roles')
export class RolesController {
  constructor(
    private readonly rolesService: RolesService,
    private readonly auditLogService: AuditLogService,
  ) {}

  @Get()
  getAllRoles() {
    return this.rolesService.getAllRolesWithPermissions();
  }

  @Get('permissions')
  getAllPermissions() {
    return this.rolesService.getAllPermissions();
  }

  @Patch(':role/permissions')
  async updateRolePermissions(
    @Param('role') role: string,
    @Body() dto: UpdateRolePermissionsDto,
    @Request() req: any,
  ) {
    const result = await this.rolesService.updateRolePermissions(
      role as Role,
      dto.permissions,
    );

    await this.auditLogService.log({
      adminId: req.user?.sub,
      action: AuditAction.UPDATE_SETTINGS,
      resource: 'Role',
      resourceId: role,
      changes: { after: dto.permissions },
      status: 'SUCCESS',
      request: req,
    });

    return result;
  }
}
