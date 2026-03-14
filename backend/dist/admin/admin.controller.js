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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const admin_service_1 = require("./admin.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const permissions_guard_1 = require("../auth/guards/permissions.guard");
const permissions_decorator_1 = require("../auth/decorators/permissions.decorator");
const client_1 = require("@prisma/client");
const audit_log_service_1 = require("../audit/audit-log.service");
let AdminController = class AdminController {
    adminService;
    auditLogService;
    constructor(adminService, auditLogService) {
        this.adminService = adminService;
        this.auditLogService = auditLogService;
    }
    getStats() {
        return this.adminService.getDashboardStats();
    }
    getUsers(page, pageSize) {
        return this.adminService.getAllUsers(page ? parseInt(page) : 1, pageSize ? parseInt(pageSize) : 20);
    }
    getUserById(id) {
        return this.adminService.getUserById(id);
    }
    getDemographics() {
        return this.adminService.getUserDemographics();
    }
    async createUser(body, req) {
        const result = await this.adminService.createUser(body);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.CREATE_USER,
            resource: 'User',
            resourceId: result.id,
            changes: { after: { email: result.email, role: result.role } },
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
    async deleteBulkUsers(body, req) {
        const result = await this.adminService.deleteBulkUsers(body.ids);
        await Promise.all(body.ids.map(id => this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.DELETE_USER,
            resource: 'User',
            resourceId: id,
            status: 'SUCCESS',
            request: req,
        })));
        return result;
    }
    async deleteUser(id, req) {
        const result = await this.adminService.deleteUser(id);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.DELETE_USER,
            resource: 'User',
            resourceId: id,
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
    async updateUserRole(id, body, req) {
        const result = await this.adminService.updateUserRole(id, body.role);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.UPDATE_USER,
            resource: 'User',
            resourceId: id,
            changes: { after: { role: body.role } },
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
    getChurnAnalysis() {
        return this.adminService.getUserChurnAnalysis();
    }
    async createStaff(body, req) {
        const staffRoles = [
            client_1.Role.ADMIN,
            client_1.Role.SUPER_ADMIN,
            client_1.Role.ACADEMIC_ADMIN,
            client_1.Role.MARKETING_MANAGER,
            client_1.Role.SALES_TEAM,
            client_1.Role.SUPPORT_TEAM,
        ];
        if (!staffRoles.includes(body.role)) {
            throw new Error('Role must be a staff role (non-STUDENT)');
        }
        const result = await this.adminService.createUser(body);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.CREATE_USER,
            resource: 'User',
            resourceId: result.id,
            changes: { after: { email: result.email, role: result.role } },
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
    async resetStaffPassword(id, body, req) {
        const result = await this.adminService.resetUserPassword(id, body.newPassword);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.UPDATE_USER,
            resource: 'User',
            resourceId: id,
            changes: { after: { passwordReset: true } },
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('stats'),
    (0, permissions_decorator_1.RequirePermissions)('view:revenue'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('users'),
    (0, permissions_decorator_1.RequirePermissions)('view:users'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getUsers", null);
__decorate([
    (0, common_1.Get)('users/:id'),
    (0, permissions_decorator_1.RequirePermissions)('view:users'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getUserById", null);
__decorate([
    (0, common_1.Get)('demographics'),
    (0, permissions_decorator_1.RequirePermissions)('view:users'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getDemographics", null);
__decorate([
    (0, common_1.Post)('users'),
    (0, permissions_decorator_1.RequirePermissions)('manage:users'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createUser", null);
__decorate([
    (0, common_1.Post)('users/bulk-delete'),
    (0, permissions_decorator_1.RequirePermissions)('manage:users'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteBulkUsers", null);
__decorate([
    (0, common_1.Delete)('users/:id'),
    (0, permissions_decorator_1.RequirePermissions)('manage:users'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteUser", null);
__decorate([
    (0, common_1.Patch)('users/:id/role'),
    (0, permissions_decorator_1.RequirePermissions)('manage:roles'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateUserRole", null);
__decorate([
    (0, common_1.Get)('users/churn/analysis'),
    (0, permissions_decorator_1.RequirePermissions)('view:users'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getChurnAnalysis", null);
__decorate([
    (0, common_1.Post)('staff'),
    (0, permissions_decorator_1.RequirePermissions)('manage:users'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createStaff", null);
__decorate([
    (0, common_1.Patch)('staff/:id/reset-password'),
    (0, permissions_decorator_1.RequirePermissions)('manage:users'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "resetStaffPassword", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, permissions_guard_1.PermissionsGuard),
    __metadata("design:paramtypes", [admin_service_1.AdminService,
        audit_log_service_1.AuditLogService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map