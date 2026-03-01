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
exports.IntegrationsController = void 0;
const common_1 = require("@nestjs/common");
const integrations_service_1 = require("./integrations.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const permissions_guard_1 = require("../auth/guards/permissions.guard");
const permissions_decorator_1 = require("../auth/decorators/permissions.decorator");
const audit_log_service_1 = require("../audit/audit-log.service");
let IntegrationsController = class IntegrationsController {
    integrationsService;
    auditLogService;
    constructor(integrationsService, auditLogService) {
        this.integrationsService = integrationsService;
        this.auditLogService = auditLogService;
    }
    findAll() {
        return this.integrationsService.findAll();
    }
    findOne(id) {
        return this.integrationsService.findOne(id);
    }
    async create(body, req) {
        const result = await this.integrationsService.create(body);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.UPDATE_SETTINGS,
            resource: 'Integration',
            resourceId: result.id,
            changes: { after: body },
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
    async update(id, body, req) {
        const result = await this.integrationsService.update(id, body);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.UPDATE_SETTINGS,
            resource: 'Integration',
            resourceId: id,
            changes: { after: body },
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
    async toggleActive(id, req) {
        const result = await this.integrationsService.toggleActive(id);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.UPDATE_SETTINGS,
            resource: 'Integration',
            resourceId: id,
            details: 'Toggled active status',
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
    async remove(id, req) {
        const result = await this.integrationsService.remove(id);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.UPDATE_SETTINGS,
            resource: 'Integration',
            resourceId: id,
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
};
exports.IntegrationsController = IntegrationsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], IntegrationsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], IntegrationsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "update", null);
__decorate([
    (0, common_1.Patch)(':id/toggle'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "toggleActive", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "remove", null);
exports.IntegrationsController = IntegrationsController = __decorate([
    (0, common_1.Controller)('admin/integrations'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, permissions_guard_1.PermissionsGuard),
    (0, permissions_decorator_1.RequirePermissions)('manage:integrations'),
    __metadata("design:paramtypes", [integrations_service_1.IntegrationsService,
        audit_log_service_1.AuditLogService])
], IntegrationsController);
//# sourceMappingURL=integrations.controller.js.map