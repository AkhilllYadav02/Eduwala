import { RolesService } from './roles.service';
import { AuditLogService } from '../audit/audit-log.service';
declare class UpdateRolePermissionsDto {
    permissions: string[];
}
export declare class RolesController {
    private readonly rolesService;
    private readonly auditLogService;
    constructor(rolesService: RolesService, auditLogService: AuditLogService);
    getAllRoles(): Promise<{
        roles: {
            role: "STUDENT" | "ADMIN" | "SUPER_ADMIN" | "ACADEMIC_ADMIN" | "MARKETING_MANAGER" | "SALES_TEAM" | "SUPPORT_TEAM";
            permissions: string[];
        }[];
        allPermissions: {
            description: string | null;
            id: string;
            createdAt: Date;
            key: string;
        }[];
    }>;
    getAllPermissions(): Promise<{
        description: string | null;
        id: string;
        createdAt: Date;
        key: string;
    }[]>;
    updateRolePermissions(role: string, dto: UpdateRolePermissionsDto, req: any): Promise<string[]>;
}
export {};
