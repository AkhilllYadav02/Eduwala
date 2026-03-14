"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RolesController = void 0;
const common_1 = require("@nestjs/common");
const roles_service_1 = require("./roles.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const permissions_guard_1 = require("../auth/guards/permissions.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const permissions_decorator_1 = require("../auth/decorators/permissions.decorator");
const class_validator_1 = require("class-validator");
const audit_log_service_1 = require("../audit/audit-log.service");
class UpdateRolePermissionsDto {
    permissions;
}
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], UpdateRolePermissionsDto.prototype, "permissions", void 0);
let RolesController = class RolesController {
    rolesService;
    auditLogService;
    constructor(rolesService, auditLogService) {
        this.rolesService = rolesService;
        this.auditLogService = auditLogService;
    }
    getAllRoles() {
        return this.rolesService.getAllRolesWithPermissions();
    }
    getAllPermissions() {
        return this.rolesService.getAllPermissions();
    }
    async updateRolePermissions(role, dto, req) {
        const result = await this.rolesService.updateRolePermissions(role, dto.permissions);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.UPDATE_SETTINGS,
            resource: 'Role',
            resourceId: role,
            changes: { after: dto.permissions },
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
};
exports.RolesController = RolesController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "getAllRoles", null);
__decorate([
    (0, common_1.Get)('permissions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "getAllPermissions", null);
__decorate([
    (0, common_1.Patch)(':role/permissions'),
    __param(0, (0, common_1.Param)('role')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateRolePermissionsDto, Object]),
    __metadata("design:returntype", Promise)
], RolesController.prototype, "updateRolePermissions", null);
exports.RolesController = RolesController = __decorate([
    (0, common_1.Controller)('admin/roles'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, permissions_guard_1.PermissionsGuard),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN', 'MARKETING_MANAGER', 'SALES_TEAM', 'SUPPORT_TEAM'),
    (0, permissions_decorator_1.RequirePermissions)('manage:roles'),
    __metadata("design:paramtypes", [roles_service_1.RolesService,
        audit_log_service_1.AuditLogService])
], RolesController);
//# sourceMappingURL=roles.controller.js.map