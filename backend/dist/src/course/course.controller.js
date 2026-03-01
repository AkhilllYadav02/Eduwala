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
exports.CourseController = void 0;
const common_1 = require("@nestjs/common");
const course_service_1 = require("./course.service");
const roles_guard_1 = require("../auth/guards/roles.guard");
const permissions_guard_1 = require("../auth/guards/permissions.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const permissions_decorator_1 = require("../auth/decorators/permissions.decorator");
const public_decorator_1 = require("../auth/decorators/public.decorator");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const create_course_dto_1 = require("./dto/create-course.dto");
const audit_log_service_1 = require("../audit/audit-log.service");
let CourseController = class CourseController {
    courseService;
    auditLogService;
    constructor(courseService, auditLogService) {
        this.courseService = courseService;
        this.auditLogService = auditLogService;
    }
    async create(createCourseDto, req) {
        const result = await this.courseService.create(createCourseDto);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.CREATE_COURSE,
            resource: 'Course',
            resourceId: result.id,
            changes: { after: createCourseDto },
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
    findAll(publishedOnly) {
        return this.courseService.findAll(publishedOnly === 'true');
    }
    getAnalytics() {
        return this.courseService.getAnalytics();
    }
    getVideoEngagement() {
        return this.courseService.getVideoEngagement();
    }
    findOne(id) {
        return this.courseService.findOne(id);
    }
    async update(id, updateCourseDto, req) {
        const result = await this.courseService.update(id, updateCourseDto);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.UPDATE_COURSE,
            resource: 'Course',
            resourceId: id,
            changes: { after: updateCourseDto },
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
    async remove(id, req) {
        const result = await this.courseService.remove(id);
        await this.auditLogService.log({
            adminId: req.user?.sub,
            action: audit_log_service_1.AuditAction.DELETE_COURSE,
            resource: 'Course',
            resourceId: id,
            status: 'SUCCESS',
            request: req,
        });
        return result;
    }
};
exports.CourseController = CourseController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_course_dto_1.CreateCourseDto, Object]),
    __metadata("design:returntype", Promise)
], CourseController.prototype, "create", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('publishedOnly')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CourseController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('admin/analytics'),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN', 'MARKETING_MANAGER'),
    (0, permissions_decorator_1.RequirePermissions)('view:courses'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CourseController.prototype, "getAnalytics", null);
__decorate([
    (0, common_1.Get)('admin/video-engagement'),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN'),
    (0, permissions_decorator_1.RequirePermissions)('view:courses'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CourseController.prototype, "getVideoEngagement", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CourseController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], CourseController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CourseController.prototype, "remove", null);
exports.CourseController = CourseController = __decorate([
    (0, common_1.Controller)('course'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, permissions_guard_1.PermissionsGuard),
    __metadata("design:paramtypes", [course_service_1.CourseService,
        audit_log_service_1.AuditLogService])
], CourseController);
//# sourceMappingURL=course.controller.js.map