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
exports.StudyAbroadController = void 0;
const common_1 = require("@nestjs/common");
const study_abroad_service_1 = require("./study-abroad.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const permissions_guard_1 = require("../auth/guards/permissions.guard");
const permissions_decorator_1 = require("../auth/decorators/permissions.decorator");
const public_decorator_1 = require("../auth/decorators/public.decorator");
const audit_log_service_1 = require("../audit/audit-log.service");
const dto_1 = require("./dto");
let StudyAbroadController = class StudyAbroadController {
    studyAbroadService;
    auditLogService;
    constructor(studyAbroadService, auditLogService) {
        this.studyAbroadService = studyAbroadService;
        this.auditLogService = auditLogService;
    }
    async createLead(dto) {
        return this.studyAbroadService.createLead(dto);
    }
    async getDestinations() {
        return this.studyAbroadService.getAllDestinations();
    }
    async getDestinationById(id) {
        return this.studyAbroadService.getDestinationById(id);
    }
    async getProgramsByDestination(destinationId) {
        return this.studyAbroadService.getProgramsByDestination(destinationId);
    }
    async getProgramById(id) {
        return this.studyAbroadService.getProgramById(id);
    }
    async getAllLeads(page, pageSize, status) {
        return this.studyAbroadService.getAllLeads(page ? parseInt(page) : 1, pageSize ? parseInt(pageSize) : 20, status);
    }
    async getLeadById(id) {
        return this.studyAbroadService.getLeadById(id);
    }
    async updateLead(id, dto, req) {
        const result = await this.studyAbroadService.updateLead(id, dto);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.UPDATE_STUDY_ABROAD_LEAD,
            resource: 'StudyAbroadLead',
            resourceId: id,
            details: `Updated lead status to ${dto.status}`,
        });
        return result;
    }
    async deleteLead(id, req) {
        const result = await this.studyAbroadService.deleteLead(id);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.DELETE_STUDY_ABROAD_LEAD,
            resource: 'StudyAbroadLead',
            resourceId: id,
            details: 'Deleted study abroad lead',
        });
        return result;
    }
    async getLeadStats() {
        return this.studyAbroadService.getLeadStats();
    }
    async createDestination(dto, req) {
        const result = await this.studyAbroadService.createDestination(dto);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.CREATE_STUDY_ABROAD_DESTINATION,
            resource: 'StudyAbroadDestination',
            resourceId: result.id,
            details: `Created destination: ${dto.country}`,
        });
        return result;
    }
    async getAllDestinationsAdmin(includeInactive) {
        return this.studyAbroadService.getAllDestinations(includeInactive === 'true');
    }
    async updateDestination(id, dto, req) {
        const result = await this.studyAbroadService.updateDestination(id, dto);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.UPDATE_STUDY_ABROAD_DESTINATION,
            resource: 'StudyAbroadDestination',
            resourceId: id,
            details: `Updated destination: ${result.country}`,
        });
        return result;
    }
    async deleteDestination(id, req) {
        const result = await this.studyAbroadService.deleteDestination(id);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.DELETE_STUDY_ABROAD_DESTINATION,
            resource: 'StudyAbroadDestination',
            resourceId: id,
            details: 'Deleted destination',
        });
        return result;
    }
    async getDestinationStats() {
        return this.studyAbroadService.getDestinationStats();
    }
    async getLeadsByDestination(destinationId) {
        return this.studyAbroadService.getLeadsByDestination(destinationId);
    }
    async createProgram(dto, req) {
        const result = await this.studyAbroadService.createProgram(dto);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.CREATE_STUDY_ABROAD_PROGRAM,
            resource: 'StudyAbroadProgram',
            resourceId: result.id,
            details: `Created program: ${dto.programName}`,
        });
        return result;
    }
    async updateProgram(id, dto, req) {
        const result = await this.studyAbroadService.updateProgram(id, dto);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.UPDATE_STUDY_ABROAD_PROGRAM,
            resource: 'StudyAbroadProgram',
            resourceId: id,
            details: `Updated program: ${result.programName}`,
        });
        return result;
    }
    async deleteProgram(id, req) {
        const result = await this.studyAbroadService.deleteProgram(id);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.DELETE_STUDY_ABROAD_PROGRAM,
            resource: 'StudyAbroadProgram',
            resourceId: id,
            details: 'Deleted program',
        });
        return result;
    }
    async createConversion(dto, req) {
        const result = await this.studyAbroadService.createConversion(dto.leadId, dto.destinationId, dto.notes);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.CREATE_STUDY_ABROAD_CONVERSION,
            resource: 'StudyAbroadConversion',
            resourceId: result.id,
            details: `Created conversion for lead: ${dto.leadId}`,
        });
        return result;
    }
    async getConversionsByLead(leadId) {
        return this.studyAbroadService.getConversionsByLead(leadId);
    }
};
exports.StudyAbroadController = StudyAbroadController;
__decorate([
    (0, common_1.Post)('leads'),
    (0, public_decorator_1.Public)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreateStudyAbroadLeadDto]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "createLead", null);
__decorate([
    (0, common_1.Get)('destinations'),
    (0, public_decorator_1.Public)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "getDestinations", null);
__decorate([
    (0, common_1.Get)('destinations/:id'),
    (0, public_decorator_1.Public)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "getDestinationById", null);
__decorate([
    (0, common_1.Get)('destinations/:id/programs'),
    (0, public_decorator_1.Public)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "getProgramsByDestination", null);
__decorate([
    (0, common_1.Get)('programs/:id'),
    (0, public_decorator_1.Public)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "getProgramById", null);
__decorate([
    (0, common_1.Get)('admin/leads'),
    (0, permissions_decorator_1.RequirePermissions)('view:leads'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "getAllLeads", null);
__decorate([
    (0, common_1.Get)('admin/leads/:id'),
    (0, permissions_decorator_1.RequirePermissions)('view:leads'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "getLeadById", null);
__decorate([
    (0, common_1.Patch)('admin/leads/:id'),
    (0, permissions_decorator_1.RequirePermissions)('manage:leads'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.UpdateStudyAbroadLeadDto, Object]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "updateLead", null);
__decorate([
    (0, common_1.Delete)('admin/leads/:id'),
    (0, permissions_decorator_1.RequirePermissions)('manage:leads'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "deleteLead", null);
__decorate([
    (0, common_1.Get)('admin/leads-stats'),
    (0, permissions_decorator_1.RequirePermissions)('view:leads'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "getLeadStats", null);
__decorate([
    (0, common_1.Post)('admin/destinations'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreateDestinationDto, Object]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "createDestination", null);
__decorate([
    (0, common_1.Get)('admin/destinations'),
    (0, permissions_decorator_1.RequirePermissions)('view:courses'),
    __param(0, (0, common_1.Query)('includeInactive')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "getAllDestinationsAdmin", null);
__decorate([
    (0, common_1.Patch)('admin/destinations/:id'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.UpdateDestinationDto, Object]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "updateDestination", null);
__decorate([
    (0, common_1.Delete)('admin/destinations/:id'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "deleteDestination", null);
__decorate([
    (0, common_1.Get)('admin/destination-stats'),
    (0, permissions_decorator_1.RequirePermissions)('view:courses'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "getDestinationStats", null);
__decorate([
    (0, common_1.Get)('admin/destinations/:id/leads'),
    (0, permissions_decorator_1.RequirePermissions)('view:leads'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "getLeadsByDestination", null);
__decorate([
    (0, common_1.Post)('admin/programs'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreateProgramDto, Object]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "createProgram", null);
__decorate([
    (0, common_1.Patch)('admin/programs/:id'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.UpdateProgramDto, Object]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "updateProgram", null);
__decorate([
    (0, common_1.Delete)('admin/programs/:id'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "deleteProgram", null);
__decorate([
    (0, common_1.Post)('admin/conversions'),
    (0, permissions_decorator_1.RequirePermissions)('manage:leads'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreateConversionDto, Object]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "createConversion", null);
__decorate([
    (0, common_1.Get)('admin/conversions/:leadId'),
    (0, permissions_decorator_1.RequirePermissions)('view:leads'),
    __param(0, (0, common_1.Param)('leadId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StudyAbroadController.prototype, "getConversionsByLead", null);
exports.StudyAbroadController = StudyAbroadController = __decorate([
    (0, common_1.Controller)('study-abroad'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, permissions_guard_1.PermissionsGuard),
    __metadata("design:paramtypes", [study_abroad_service_1.StudyAbroadService,
        audit_log_service_1.AuditLogService])
], StudyAbroadController);
//# sourceMappingURL=study-abroad.controller.js.map